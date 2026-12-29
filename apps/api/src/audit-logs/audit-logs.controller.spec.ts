import 'reflect-metadata';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AuditLogsController } from './audit-logs.controller';
import type { AuditLogsService } from './audit-logs.service';

describe('AuditLogsController', () => {
  it('passes validated pagination through to the audit log service', async () => {
    const result = { data: [], meta: { total: 0 } };
    const findAll = jest.fn().mockResolvedValue(result);
    const auditLogsService = {
      findAll,
    } as unknown as AuditLogsService;
    const controller = new AuditLogsController(auditLogsService);
    const pagination = Object.assign(new PaginationDto(), {
      page: 2,
      limit: 5,
    });

    await expect(controller.findAll(pagination)).resolves.toBe(result);
    expect(findAll).toHaveBeenCalledWith(pagination);
  });
});
