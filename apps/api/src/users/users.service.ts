import { randomBytes } from 'crypto';
import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { Mailer } from '@nestjs/mail';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  type SafeUser,
  type SafeUserWithProfile,
  User,
  UserRole,
  UserStatus,
} from './entities/user.entity';
import type { SignUpDto } from '../auth/dto/sign-up.dto';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';
import type { UpdateUserRolesDto } from './dto/update-user-roles.dto';
import type { SearchUsersDto } from './dto/search-users.dto';
import type { ApproveUserDto } from './dto/approve-user.dto';
import { paginate, type PaginatedResult } from '../common/pagination';
import { ProfilesService } from '../profiles/profiles.service';
import { AccountApprovedMail } from './mails/account-approved.mail';
import { AccountCreatedMail } from './mails/account-created.mail';
import {
  DOMAIN_EVENTS,
  UserApprovedEvent,
  UserPendingEvent,
} from '../common/events/domain-events';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

const escapeLike = (value: string): string => value.replace(/[\\%_]/g, '\\$&');

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly tokenService: TokenService,
    private readonly passwordHasher: PasswordHasher,
    private readonly profilesService: ProfilesService,
    private readonly mailer: Mailer,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  private getFrontendUrl(): string {
    return this.configService
      .get<string>('FRONTEND_URL', 'http://localhost:3000')
      .replace(/\/+$/, '');
  }

  private async createAccount(params: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    roles: UserRole[];
    status: UserStatus;
    createProfile: boolean;
  }): Promise<SafeUser> {
    const email = params.email.trim().toLowerCase();

    const exists = await this.usersRepository.existsBy({ email });

    if (exists) {
      throw new ConflictException(`El usuario con email ${email} ya existe`);
    }

    const passwordHash = await this.passwordHasher.hash(params.password);
    const roles = Array.from(new Set(params.roles));

    const user = this.usersRepository.create({
      firstName: params.firstName,
      lastName: params.lastName,
      email,
      password: passwordHash,
      roles,
      status: params.status,
    });

    const saved = await this.usersRepository.save(user);

    if (params.createProfile) {
      const isPublic = saved.roles.includes(UserRole.STUDENT);
      await this.profilesService.createDefault(saved.id, isPublic);
    }

    const { password: _, ...safeUser } = saved;

    return safeUser;
  }

  async create(signUpDto: SignUpDto): Promise<SafeUser> {
    const safeUser = await this.createAccount({
      firstName: signUpDto.firstName,
      lastName: signUpDto.lastName,
      email: signUpDto.email,
      password: signUpDto.password,
      roles: [UserRole.STUDENT],
      status: UserStatus.PENDING,
      createProfile: false,
    });

    await this.auditLogsService.recordDomainEvent({
      action: 'user.registered',
      entityType: 'user',
      entityId: safeUser.id,
      actorId: null,
      actorEmail: null,
      changes: { roles: safeUser.roles, status: safeUser.status },
    });

    this.eventEmitter.emit(
      DOMAIN_EVENTS.USER_PENDING,
      new UserPendingEvent(
        safeUser.id,
        safeUser.firstName,
        safeUser.lastName,
        safeUser.email,
      ),
    );

    return safeUser;
  }

  async createByAdmin(
    createUserDto: CreateUserDto,
    actor?: SafeUser,
  ): Promise<SafeUser> {
    const temporaryPassword = randomBytes(32).toString('base64url');
    const safeUser = await this.createAccount({
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      email: createUserDto.email,
      password: temporaryPassword,
      roles: createUserDto.roles,
      status: UserStatus.ACTIVE,
      createProfile: true,
    });

    await this.auditLogsService.recordDomainEvent({
      action: 'user.created',
      entityType: 'user',
      entityId: safeUser.id,
      actorId: actor?.id ?? null,
      actorEmail: actor?.email ?? null,
      changes: { roles: safeUser.roles, status: safeUser.status },
    });

    const setupPasswordUrl = `${this.getFrontendUrl()}/recuperar-contrasena?email=${encodeURIComponent(safeUser.email)}`;

    try {
      await this.mailer.send(AccountCreatedMail, {
        to: safeUser.email,
        data: {
          firstName: safeUser.firstName,
          roles: safeUser.roles,
          setupPasswordUrl,
        },
      });
    } catch (error) {
      this.logger.error(
        `No se pudo enviar el correo de bienvenida a ${safeUser.email}`,
        error instanceof Error ? error.stack : String(error),
      );
    }

    return safeUser;
  }

  private async findPaginatedByStatus(
    whereSql: string,
    status: UserStatus,
    query: SearchUsersDto,
  ): Promise<PaginatedResult<SafeUser>> {
    const qb = this.usersRepository
      .createQueryBuilder('user')
      .where(whereSql, { status });

    const words = (query.search ?? '').split(/\s+/).filter(Boolean).slice(0, 5);
    words.forEach((word, i) => {
      const paramName = `w${i}`;
      const pattern = `%${escapeLike(word)}%`;

      qb.andWhere(
        new Brackets((subQb) => {
          subQb
            .where(`user.firstName ILIKE :${paramName}`, {
              [paramName]: pattern,
            })
            .orWhere(`user.lastName ILIKE :${paramName}`, {
              [paramName]: pattern,
            })
            .orWhere(`user.email ILIKE :${paramName}`, {
              [paramName]: pattern,
            });
        }),
      );
    });

    const [data, total] = await qb
      .orderBy('user.createdAt', 'DESC')
      .addOrderBy('user.id', 'ASC')
      .skip(query.skip)
      .take(query.take)
      .getManyAndCount();

    return paginate(data, total, query);
  }

  findAll(query: SearchUsersDto): Promise<PaginatedResult<SafeUser>> {
    return this.findPaginatedByStatus(
      'user.status != :status',
      UserStatus.PENDING,
      query,
    );
  }

  findPending(query: SearchUsersDto): Promise<PaginatedResult<SafeUser>> {
    return this.findPaginatedByStatus(
      'user.status = :status',
      UserStatus.PENDING,
      query,
    );
  }

  findById(id: string): Promise<SafeUser | null> {
    return this.usersRepository.findOneBy({ id });
  }

  async findOneOrFail(id: string): Promise<SafeUser> {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }

    return user;
  }

  async findOneWithProfile(id: string): Promise<SafeUserWithProfile> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: { profile: true },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }

    return {
      ...user,
      profile: user.profile ?? null,
    };
  }

  findCredentials(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
  }

  async findActiveAdminIds(): Promise<string[]> {
    const admins = await this.usersRepository
      .createQueryBuilder('user')
      .select('user.id', 'id')
      .where('CAST(:role AS user_role_enum) = ANY(user.roles)', {
        role: UserRole.ADMIN,
      })
      .andWhere('user.status = :status', { status: UserStatus.ACTIVE })
      .getRawMany<{ id: string }>();

    return admins.map((a) => a.id);
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    actor?: SafeUser,
  ): Promise<SafeUser> {
    const user = await this.findOneOrFail(id);
    const changedFields: string[] = [];

    if (updateUserDto.firstName != null) {
      if (updateUserDto.firstName !== user.firstName) changedFields.push('firstName');
      user.firstName = updateUserDto.firstName;
    }

    if (updateUserDto.lastName != null) {
      if (updateUserDto.lastName !== user.lastName) changedFields.push('lastName');
      user.lastName = updateUserDto.lastName;
    }

    if (updateUserDto.email != null) {
      const email = updateUserDto.email.trim().toLowerCase();

      if (email !== user.email) {
        const emailExists = await this.usersRepository.existsBy({ email });

        if (emailExists) {
          throw new ConflictException(
            `El usuario con email ${email} ya existe`,
          );
        }

        user.email = email;
        changedFields.push('email');
      }
    }

    const saved = await this.usersRepository.save(user);
    if (changedFields.length > 0) {
      await this.auditLogsService.recordDomainEvent({
        action: 'user.profile_updated',
        entityType: 'user',
        entityId: saved.id,
        actorId: actor?.id ?? null,
        actorEmail: actor?.email ?? null,
        changes: { fields: changedFields },
      });
    }
    return saved;
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.usersRepository.update(id, { password: passwordHash });
  }

  async approve(
    id: string,
    approveUserDto?: ApproveUserDto,
    actor?: SafeUser,
  ): Promise<SafeUser> {
    const user = await this.findOneOrFail(id);

    if (user.status !== UserStatus.PENDING) {
      throw new ConflictException(
        `El usuario con id ${id} no está pendiente de aprobación`,
      );
    }

    const previousRoles = user.roles;
    user.status = UserStatus.ACTIVE;

    if (approveUserDto?.roles) {
      user.roles = approveUserDto.roles;
    }

    const saved = await this.usersRepository.save(user);
    await this.auditLogsService.recordDomainEvent({
      action: 'user.approved',
      entityType: 'user',
      entityId: saved.id,
      actorId: actor?.id ?? null,
      actorEmail: actor?.email ?? null,
      changes: {
        status: { from: UserStatus.PENDING, to: saved.status },
        roles: { from: previousRoles, to: saved.roles },
      },
    });
    const isPublic = saved.roles.includes(UserRole.STUDENT);

    await this.profilesService.createDefault(saved.id, isPublic);

    this.eventEmitter.emit(
      DOMAIN_EVENTS.USER_APPROVED,
      new UserApprovedEvent(saved.id, saved.firstName),
    );

    const loginUrl = `${this.getFrontendUrl()}/login`;

    try {
      await this.mailer.send(AccountApprovedMail, {
        to: saved.email,
        data: {
          firstName: saved.firstName,
          loginUrl,
        },
      });
    } catch (error) {
      this.logger.error(
        `No se pudo enviar el correo de aprobación a ${saved.email}`,
        error instanceof Error ? error.stack : String(error),
      );
    }

    return saved;
  }

  async reject(id: string, actor?: SafeUser): Promise<void> {
    const user = await this.findOneOrFail(id);

    if (user.status !== UserStatus.PENDING) {
      throw new ConflictException(
        `El usuario con id ${id} no está pendiente de aprobación`,
      );
    }

    await this.usersRepository.delete(user.id);
    await this.auditLogsService.recordDomainEvent({
      action: 'user.rejected',
      entityType: 'user',
      entityId: user.id,
      actorId: actor?.id ?? null,
      actorEmail: actor?.email ?? null,
      changes: { status: { from: user.status, to: 'rejected' } },
    });
  }

  async updateRoles(
    id: string,
    updateUserRolesDto: UpdateUserRolesDto,
    actor?: SafeUser,
  ): Promise<SafeUser> {
    const user = await this.findOneOrFail(id);

    if (user.status === UserStatus.PENDING) {
      throw new ConflictException(
        `No se pueden cambiar los roles de un usuario pendiente de aprobación`,
      );
    }

    const previousRoles = user.roles;
    user.roles = updateUserRolesDto.roles;
    const saved = await this.usersRepository.save(user);
    if (
      JSON.stringify([...previousRoles].sort()) !==
      JSON.stringify([...saved.roles].sort())
    ) {
      await this.auditLogsService.recordDomainEvent({
        action: 'user.roles_updated',
        entityType: 'user',
        entityId: saved.id,
        actorId: actor?.id ?? null,
        actorEmail: actor?.email ?? null,
        changes: { roles: { from: previousRoles, to: saved.roles } },
      });
    }

    if (saved.roles.includes(UserRole.STUDENT)) {
      await this.profilesService.createDefault(saved.id, true);
    }

    await this.tokenService.revokeAll(saved.id);

    return saved;
  }

  async reactivate(id: string, actor?: SafeUser): Promise<SafeUser> {
    const user = await this.findOneOrFail(id);

    if (user.status !== UserStatus.SUSPENDED) {
      throw new ConflictException(`El usuario con id ${id} no está suspendido`);
    }

    user.status = UserStatus.ACTIVE;

    const saved = await this.usersRepository.save(user);
    await this.auditLogsService.recordDomainEvent({
      action: 'user.reactivated',
      entityType: 'user',
      entityId: saved.id,
      actorId: actor?.id ?? null,
      actorEmail: actor?.email ?? null,
      changes: {
        status: { from: UserStatus.SUSPENDED, to: saved.status },
      },
    });
    return saved;
  }

  async suspend(id: string, actor?: SafeUser): Promise<SafeUser> {
    const user = await this.findOneOrFail(id);

    if (user.status === UserStatus.SUSPENDED) {
      throw new ConflictException(`El usuario con id ${id} ya está suspendido`);
    }

    const previousStatus = user.status;
    user.status = UserStatus.SUSPENDED;
    const saved = await this.usersRepository.save(user);
    await this.auditLogsService.recordDomainEvent({
      action: 'user.suspended',
      entityType: 'user',
      entityId: saved.id,
      actorId: actor?.id ?? null,
      actorEmail: actor?.email ?? null,
      changes: { status: { from: previousStatus, to: saved.status } },
    });

    await this.tokenService.revokeAll(saved.id);

    return saved;
  }
}
