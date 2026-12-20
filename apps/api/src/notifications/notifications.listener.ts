import { Injectable, Logger } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { UsersService } from '../users/users.service';
import { OnEvent } from '@nestjs/event-emitter';
import {
  DOMAIN_EVENTS,
  ProjectApprovedEvent,
  ProjectObservedEvent,
  ProjectRejectedEvent,
  ProjectSubmittedEvent,
  UserApprovedEvent,
  UserPendingEvent,
} from '../common/events/domain-events';
import { NotificationType } from './entities/notification.entity';

@Injectable()
export class NotificationsListener {
  private readonly logger = new Logger(NotificationsListener.name);

  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly userService: UsersService,
  ) {}

  @OnEvent(DOMAIN_EVENTS.USER_PENDING)
  async handleUserPending(event: UserPendingEvent) {
    try {
      const adminIds = await this.userService.findActiveAdminIds();

      if (adminIds.length === 0) return;

      const fullName = `${event.firstName} ${event.lastName}`.trim();

      await this.notificationsService.createMany(
        adminIds.map((adminId) => ({
          recipientId: adminId,
          type: NotificationType.USER_PENDING,
          title: 'Nuevo usuario pendiente de aprobación',
          message: `${fullName} (${event.email}) solicitó acceso a la plataforma.`,
          link: '/admin/usuarios',
        })),
      );
    } catch (error) {
      this.logger.error(
        `Error creando notificación user.pending para ${event.userId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  @OnEvent(DOMAIN_EVENTS.USER_APPROVED)
  async handleUserApproved(event: UserApprovedEvent) {
    try {
      await this.notificationsService.create({
        recipientId: event.userId,
        type: NotificationType.ACCOUNT_APPROVED,
        title: 'Cuenta aprobada',
        message: `¡Bienvenido, ${event.firstName}! Tu cuenta ya fue aprobada.`,
        link: '/dashboard',
      });
    } catch (error) {
      this.logger.error(
        `Error creando notificación user.approved para ${event.userId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  @OnEvent(DOMAIN_EVENTS.PROJECT_SUBMITTED)
  async handleProjectSubmitted(event: ProjectSubmittedEvent) {
    try {
      await this.notificationsService.create({
        recipientId: event.reviewerId,
        type: NotificationType.PROJECT_SUBMITTED,
        title: 'Nuevo proyecto enviado a revisión',
        message: `${event.creatorName} envió el proyecto "${event.projectTitle}" a revisión.`,
        link: `/proyectos/${event.projectId}`,
      });
    } catch (error) {
      this.logger.error(
        `Error creando notificación project.submitted para el proyecto ${event.projectId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  @OnEvent(DOMAIN_EVENTS.PROJECT_APPROVED)
  async handleProjectApproved(event: ProjectApprovedEvent) {
    try {
      const uniqueStudentIds = [...new Set(event.studentIds)];

      if (uniqueStudentIds.length === 0) return;

      await this.notificationsService.createMany(
        uniqueStudentIds.map((studentId) => ({
          recipientId: studentId,
          type: NotificationType.PROJECT_APPROVED,
          title: 'Proyecto aprobado',
          message: `Tu proyecto "${event.projectTitle}" fue aprobado.`,
          link: `/proyectos/${event.projectId}`,
        })),
      );
    } catch (error) {
      this.logger.error(
        `Error creando notificación project.approved para el proyecto ${event.projectId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  @OnEvent(DOMAIN_EVENTS.PROJECT_REJECTED)
  async handleProjectRejected(event: ProjectRejectedEvent) {
    try {
      const uniqueStudentIds = [...new Set(event.studentIds)];

      if (uniqueStudentIds.length === 0) return;

      const comments = event.reviewComments?.trim();
      const message = comments
        ? `Tu proyecto "${event.projectTitle}" fue rechazado. Comentarios: ${comments}`
        : `Tu proyecto "${event.projectTitle}" fue rechazado.`;

      await this.notificationsService.createMany(
        uniqueStudentIds.map((studentId) => ({
          recipientId: studentId,
          type: NotificationType.PROJECT_REJECTED,
          title: 'Proyecto rechazado',
          message,
          link: `/proyectos/${event.projectId}`,
        })),
      );
    } catch (error) {
      this.logger.error(
        `Error creando notificación project.rejected para el proyecto ${event.projectId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  @OnEvent(DOMAIN_EVENTS.PROJECT_OBSERVED)
  async handleProjectObserved(event: ProjectObservedEvent) {
    try {
      const uniqueStudentIds = [...new Set(event.studentIds)];

      if (uniqueStudentIds.length === 0) return;

      const comments = event.reviewComments?.trim();
      const message = comments
        ? `Tu proyecto "${event.projectTitle}" recibió una nueva observación: ${comments}`
        : `Tu proyecto "${event.projectTitle}" recibió una nueva observación.`;

      await this.notificationsService.createMany(
        uniqueStudentIds.map((studentId) => ({
          recipientId: studentId,
          type: NotificationType.PROJECT_OBSERVED,
          title: 'Nueva observación en tu proyecto',
          message,
          link: `/proyectos/${event.projectId}`,
        })),
      );
    } catch (error) {
      this.logger.error(
        `Error creando notificación project.observed para el proyecto ${event.projectId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
