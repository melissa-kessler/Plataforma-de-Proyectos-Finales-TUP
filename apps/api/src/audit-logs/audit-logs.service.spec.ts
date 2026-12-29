import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AuditLog } from './entities/audit-log.entity';
import { AuditLogsService } from './audit-logs.service';

describe('AuditLogsService', () => {
  let service: AuditLogsService;

  const repository = {
    create: jest.fn(),
    save: jest.fn(),
    findAndCount: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLogsService,
        { provide: getRepositoryToken(AuditLog), useValue: repository },
      ],
    }).compile();
    service = module.get(AuditLogsService);
  });

  it('persists audit events without altering their fields', async () => {
    const input = {
      actorId: '11111111-1111-4111-8111-111111111111',
      actorEmail: 'admin@example.com',
      method: 'PATCH',
      path: '/api/users/:id',
      statusCode: 500,
      durationMs: 35,
      error: 'Internal Server Error',
    };
    const entity = { ...input };
    repository.create.mockReturnValue(entity);
    repository.save.mockResolvedValue(entity);

    await service.record(input);

    expect(repository.create).toHaveBeenCalledWith(input);
    expect(repository.save).toHaveBeenCalledWith(entity);
  });

  it('returns newest audit events with the shared pagination metadata', async () => {
    const log = { id: 'log-1', createdAt: new Date() };
    const pagination = Object.assign(new PaginationDto(), {
      page: 2,
      limit: 5,
    });
    repository.findAndCount.mockResolvedValue([[log], 12]);

    await expect(service.findAll(pagination)).resolves.toEqual({
      data: [log],
      meta: {
        total: 12,
        page: 2,
        limit: 5,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      },
    });
    expect(repository.findAndCount).toHaveBeenCalledWith({
      order: { createdAt: 'DESC', id: 'DESC' },
      skip: 5,
      take: 5,
    });
  });
});
