import { Controller, Get, Query } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AuditLogsPolicy } from './audit-logs.policy';
import { AuditLogsService } from './audit-logs.service';

@Controller('audit-logs')
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Get()
  @Can(AuditLogsPolicy, 'viewAll')
  findAll(@Query() pagination: PaginationDto) {
    return this.auditLogsService.findAll(pagination);
  }
}
