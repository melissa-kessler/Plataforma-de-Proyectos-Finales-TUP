import { Injectable, Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import type { SafeUser } from '../users/entities/user.entity';
import { AuditLogsService } from './audit-logs.service';

type AuthenticatedRequest = Request & {
  user?: Pick<SafeUser, 'id' | 'email'>;
};

@Injectable()
export class AuditLogsMiddleware {
  private readonly logger = new Logger(AuditLogsMiddleware.name);

  constructor(private readonly auditLogsService: AuditLogsService) {}

  use(request: Request, response: Response, next: NextFunction): void {
    const path = request.path;
    const startedAt = Date.now();

    response.once('finish', () => {
      const statusCode = response.statusCode;
      if (statusCode < 400) {
        return;
      }

      const authenticatedRequest = request as AuthenticatedRequest;
      const routePath = request.route?.path;
      const normalizedPath =
        typeof routePath === 'string'
          ? `${request.baseUrl}${routePath}`
          : path;
      const error = (response.statusMessage || `HTTP ${statusCode}`).slice(
        0,
        255,
      );

      void this.auditLogsService
        .record({
          action: 'http.error',
          entityType: null,
          entityId: null,
          changes: null,
          actorId: authenticatedRequest.user?.id ?? null,
          actorEmail: authenticatedRequest.user?.email ?? null,
          method: request.method,
          path: normalizedPath.slice(0, 500),
          statusCode,
          durationMs: Math.max(0, Date.now() - startedAt),
          error,
        })
        .catch((auditError: unknown) => {
          this.logger.error(
            'No se pudo persistir el evento de auditoría.',
            auditError instanceof Error ? auditError.stack : String(auditError),
          );
        });
    });

    next();
  }
}
