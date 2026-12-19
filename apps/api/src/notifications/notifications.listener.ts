import { Injectable, Logger } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { UsersService } from '../users/users.service';
import { OnEvent } from '@nestjs/event-emitter';
import {
  DOMAIN_EVENTS,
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
}
