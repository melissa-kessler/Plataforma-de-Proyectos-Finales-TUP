import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import type { PaginationDto } from '../common/dto/pagination.dto';
import { paginate, type PaginatedResult } from '../common/pagination';
import { AuditLog } from './entities/audit-log.entity';

export type CreateAuditLog = Omit<AuditLog, 'id' | 'createdAt'>;

export type CreateDomainAuditEvent = Pick<
  AuditLog,
  'action' | 'entityType' | 'entityId' | 'actorId' | 'actorEmail' | 'changes'
>;

@Injectable()
export class AuditLogsService {
  private readonly logger = new Logger(AuditLogsService.name);

  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogsRepository: Repository<AuditLog>,
  ) {}

  async record(input: CreateAuditLog): Promise<void> {
    await this.auditLogsRepository.save(this.auditLogsRepository.create(input));
  }

  async recordDomainEvent(input: CreateDomainAuditEvent): Promise<void> {
    try {
      const log = this.auditLogsRepository.create({
        ...input,
        method: null,
        path: null,
        statusCode: null,
        durationMs: null,
        error: null,
      });
      await this.auditLogsRepository.save(log);
    } catch (error) {
      this.logger.error(
        'No se pudo persistir un evento de auditoría de negocio.',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async findAll(
    pagination: PaginationDto,
  ): Promise<PaginatedResult<AuditLog>> {
    const [logs, total] = await this.auditLogsRepository.findAndCount({
      where: { action: Not(IsNull()) },
      order: { createdAt: 'DESC', id: 'DESC' },
      skip: pagination.skip,
      take: pagination.take,
    });

    return paginate(logs, total, pagination);
  }
}
