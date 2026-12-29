import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { PaginationDto } from '../common/dto/pagination.dto';
import { paginate, type PaginatedResult } from '../common/pagination';
import { AuditLog } from './entities/audit-log.entity';

export type CreateAuditLog = Pick<
  AuditLog,
  | 'actorId'
  | 'actorEmail'
  | 'method'
  | 'path'
  | 'statusCode'
  | 'durationMs'
  | 'error'
>;

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogsRepository: Repository<AuditLog>,
  ) {}

  async record(input: CreateAuditLog): Promise<void> {
    await this.auditLogsRepository.save(this.auditLogsRepository.create(input));
  }

  async findAll(
    pagination: PaginationDto,
  ): Promise<PaginatedResult<AuditLog>> {
    const [logs, total] = await this.auditLogsRepository.findAndCount({
      order: { createdAt: 'DESC', id: 'DESC' },
      skip: pagination.skip,
      take: pagination.take,
    });

    return paginate(logs, total, pagination);
  }
}
