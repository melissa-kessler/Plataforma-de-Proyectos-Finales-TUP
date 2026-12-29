import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogsController } from './audit-logs.controller';
import { AuditLogsMiddleware } from './audit-logs.middleware';
import { AuditLog } from './entities/audit-log.entity';
import { AuditLogsPolicy } from './audit-logs.policy';
import { AuditLogsService } from './audit-logs.service';

@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  controllers: [AuditLogsController],
  providers: [AuditLogsMiddleware, AuditLogsPolicy, AuditLogsService],
  exports: [AuditLogsMiddleware, AuditLogsService],
})
export class AuditLogsModule {}
