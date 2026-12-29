import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { AuditLogsMiddleware } from './audit-logs.middleware';
import type { AuditLogsService } from './audit-logs.service';

describe('AuditLogsMiddleware', () => {
  const record = jest.fn();
  const auditLogsService = { record } as unknown as AuditLogsService;
  let middleware: AuditLogsMiddleware;
  let finish: (() => void) | undefined;
  let responseOnce: jest.Mock;
  let request: Request;
  let response: Response;
  let next: NextFunction;

  beforeEach(() => {
    jest.resetAllMocks();
    record.mockResolvedValue(undefined);
    finish = undefined;
    middleware = new AuditLogsMiddleware(auditLogsService);
    request = {
      path: '/api/users/123',
      method: 'PATCH',
      baseUrl: '/api/users',
      route: { path: '/:id' },
      user: {
        id: '11111111-1111-4111-8111-111111111111',
        email: 'admin@example.com',
      },
    } as unknown as Request;
    responseOnce = jest.fn((_event: string, listener: () => void) => {
      finish = listener;
      return response;
    });
    response = {
      statusCode: 500,
      statusMessage: 'Internal Server Error',
      once: responseOnce,
    } as unknown as Response;
    next = jest.fn();
  });

  it('records route, actor and failures without including query strings', async () => {
    middleware.use(request, response, next);
    finish?.();
    await new Promise((resolve) => setImmediate(resolve));

    expect(next).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith({
      actorId: '11111111-1111-4111-8111-111111111111',
      actorEmail: 'admin@example.com',
      method: 'PATCH',
      path: '/api/users/:id',
      statusCode: 500,
      durationMs: expect.any(Number),
      error: 'Internal Server Error',
    });
  });

  it('also records access to the audit log endpoint', async () => {
    request.path = '/api/audit-logs';
    request.method = 'GET';
    request.route = undefined;
    response.statusCode = 200;
    response.statusMessage = 'OK';

    middleware.use(request, response, next);
    finish?.();
    await new Promise((resolve) => setImmediate(resolve));

    expect(next).toHaveBeenCalledTimes(1);
    expect(responseOnce).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        path: '/api/audit-logs',
        statusCode: 200,
        error: null,
      }),
    );
  });

  it('reports persistence failures through the application logger', async () => {
    const loggerError = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation();
    record.mockRejectedValue(new Error('database unavailable'));

    middleware.use(request, response, next);
    finish?.();
    await new Promise((resolve) => setImmediate(resolve));

    expect(loggerError).toHaveBeenCalledWith(
      'No se pudo persistir el evento de auditoría.',
      expect.any(String),
    );
  });
});
