import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  SessionRecord,
  type EmailTokenPurpose,
  type EmailTokenRecord,
  type EmailTokenStore,
  type RefreshTokenRecord,
  type RefreshTokenStore,
} from '@nestjs/authentication';
import {
  DataSource,
  IsNull,
  LessThan,
  LessThanOrEqual,
  type EntityTarget,
  type FindOptionsWhere,
  type ObjectLiteral,
} from 'typeorm';
import {
  EmailTokenEntity,
  RefreshTokenEntity,
  SessionEntity,
  type Json,
} from './entities/auth-tokens.entities';

@Injectable()
export class TypeOrmAuthenticationStore
  implements RefreshTokenStore, EmailTokenStore
{
  protected readonly maxPending = 100_000;

  constructor(
    private readonly dataSource: DataSource,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({
      sessions: this,
      refreshTokens: this,
      emailTokens: this,
    });
  }

  private get manager() {
    return this.dataSource.manager;
  }

  // --- Sessions ---

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row = await this.manager.findOneBy(SessionEntity, { id });
    return row ? withoutNulls(row) : undefined;
  }

  async createSession(record: SessionRecord): Promise<void> {
    const metadata = (record.metadata ?? null) as Record<string, Json> | null;
    await this.manager.insert(SessionEntity, {
      ...record,
      mfa: record.mfa ?? null,
      metadata,
    });
    await this.manager.delete(SessionEntity, {
      expiresAt: LessThanOrEqual(record.createdAt),
    });
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.manager.update(
      SessionEntity,
      { id, lastActiveAt: LessThan(lastActiveAt) },
      { lastActiveAt },
    );
  }

  async deleteSession(id: string): Promise<boolean> {
    const { affected } = await this.manager.delete(SessionEntity, { id });
    return (affected ?? 0) > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.manager.findBy(SessionEntity, { userId });
    return rows.map(withoutNulls);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.manager.delete(SessionEntity, { userId });
  }

  // --- Refresh tokens ---

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const row = await this.manager.findOneBy(RefreshTokenEntity, { id });
    if (!row) return undefined;
    const { revoked: _, ...token } = row;
    return withoutNulls(token);
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    const claims = (record.claims ?? null) as Record<string, Json> | null;
    await this.manager.insert(RefreshTokenEntity, {
      ...record,
      usedAt: record.usedAt ?? null,
      claims,
    });

    const expired = this.manager
      .createQueryBuilder(RefreshTokenEntity, 'expired')
      .select('expired.id')
      .where('expired.familyExpiresAt <= :at', { at: record.createdAt })
      .orderBy('expired.id')
      .setLock('pessimistic_write');

    await this.manager
      .createQueryBuilder()
      .delete()
      .from(RefreshTokenEntity)
      .where(`id IN (${expired.getQuery()})`, expired.getParameters())
      .execute();
  }

  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const { affected } = await this.manager.update(
      RefreshTokenEntity,
      { id, usedAt: IsNull() },
      { usedAt: at },
    );
    return affected === 1;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    await this.revokeRefreshTokens('familyId', familyId);
  }

  isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    return this.manager.existsBy(RefreshTokenEntity, {
      familyId,
      revoked: true,
    });
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    await this.revokeRefreshTokens('userId', userId);
  }

  private async revokeRefreshTokens(
    column: 'familyId' | 'userId',
    value: string,
  ): Promise<void> {
    const locked = this.manager
      .createQueryBuilder(RefreshTokenEntity, 'locked')
      .select('locked.id')
      .where(`locked.${column} = :value`, { value })
      .orderBy('locked.id')
      .setLock('pessimistic_write');

    await this.manager
      .createQueryBuilder()
      .update(RefreshTokenEntity)
      .set({ revoked: true })
      .where(`id IN (${locked.getQuery()})`, locked.getParameters())
      .execute();
  }

  // --- Email tokens (password reset) ---

  async saveEmailToken(record: EmailTokenRecord): Promise<void> {
    await this.manager.insert(EmailTokenEntity, {
      ...record,
      fingerprint: record.fingerprint ?? null,
    });
    await this.trim(EmailTokenEntity, record.createdAt);
  }

  async consumeEmailToken(
    id: string,
    purpose: EmailTokenPurpose,
  ): Promise<EmailTokenRecord | undefined> {
    const [row] = await this.deleteReturning(EmailTokenEntity, { id, purpose });
    return row && withoutNulls(row);
  }

  async deleteUserEmailTokens(
    userId: string,
    purpose: EmailTokenPurpose,
  ): Promise<void> {
    await this.manager.delete(EmailTokenEntity, { userId, purpose });
  }

  // --- Helpers ---

  private async deleteReturning<T extends ObjectLiteral>(
    entity: EntityTarget<T>,
    where: FindOptionsWhere<T>,
  ): Promise<T[]> {
    const { raw } = await this.manager
      .createQueryBuilder()
      .delete()
      .from(entity)
      .where(where)
      .returning('*')
      .execute();

    const columns = this.dataSource.getMetadata(entity).columns;
    return (raw as Record<string, unknown>[]).map(
      (row) =>
        Object.fromEntries(
          columns.map((col) => [col.propertyName, row[col.databaseName]]),
        ) as T,
    );
  }

  private async trim<T extends { expiresAt: Date }>(
    entity: EntityTarget<T>,
    now: Date,
  ) {
    await this.manager.delete(entity, {
      expiresAt: LessThanOrEqual(now),
    } as FindOptionsWhere<T>);

    const [cutoff] = await this.manager.find(entity, {
      select: { expiresAt: true } as never,
      order: { expiresAt: 'DESC' } as never,
      skip: this.maxPending,
      take: 1,
    });

    if (cutoff) {
      await this.manager.delete(entity, {
        expiresAt: LessThanOrEqual(cutoff.expiresAt),
      } as FindOptionsWhere<T>);
    }
  }
}

type WithoutNulls<T> = {
  [K in keyof T as null extends T[K] ? never : K]: T[K];
} & {
  [K in keyof T as null extends T[K] ? K : never]?: Exclude<T[K], null>;
};

function withoutNulls<T extends object>(row: T): WithoutNulls<T> {
  return Object.fromEntries(
    Object.entries(row).filter(([, value]) => value !== null),
  ) as WithoutNulls<T>;
}
