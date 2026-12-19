import { Logger } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import {
  UserApprovedEvent,
  UserPendingEvent,
} from '../common/events/domain-events';
import { UsersService } from '../users/users.service';
import { NotificationType } from './entities/notification.entity';
import { NotificationsListener } from './notifications.listener';
import { NotificationsService } from './notifications.service';

describe('NotificationsListener', () => {
  let listener: NotificationsListener;

  const notificationsServiceMock = {
    create: jest.fn(),
    createMany: jest.fn(),
  };

  const usersServiceMock = {
    findActiveAdminIds: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsListener,
        {
          provide: NotificationsService,
          useValue: notificationsServiceMock,
        },
        {
          provide: UsersService,
          useValue: usersServiceMock,
        },
      ],
    }).compile();

    listener = module.get<NotificationsListener>(NotificationsListener);
  });

  describe('handleUserPending', () => {
    it('deberia notificar a todos los administradores activos cuando se registra un usuario pendiente', async () => {
      const event = new UserPendingEvent(
        'user-1',
        'Ana',
        'Perez',
        'ana@utn.edu.ar',
      );
      usersServiceMock.findActiveAdminIds.mockResolvedValue([
        'admin-1',
        'admin-2',
      ]);
      notificationsServiceMock.createMany.mockResolvedValue(undefined);

      await listener.handleUserPending(event);

      expect(usersServiceMock.findActiveAdminIds).toHaveBeenCalledTimes(1);
      expect(notificationsServiceMock.createMany).toHaveBeenCalledWith([
        {
          recipientId: 'admin-1',
          type: NotificationType.USER_PENDING,
          title: 'Nuevo usuario pendiente de aprobación',
          message: 'Ana Perez (ana@utn.edu.ar) solicitó acceso a la plataforma.',
          link: '/admin/usuarios',
        },
        {
          recipientId: 'admin-2',
          type: NotificationType.USER_PENDING,
          title: 'Nuevo usuario pendiente de aprobación',
          message: 'Ana Perez (ana@utn.edu.ar) solicitó acceso a la plataforma.',
          link: '/admin/usuarios',
        },
      ]);
    });

    it('deberia no crear notificaciones cuando no existen administradores activos', async () => {
      const event = new UserPendingEvent(
        'user-1',
        'Ana',
        'Perez',
        'ana@utn.edu.ar',
      );
      usersServiceMock.findActiveAdminIds.mockResolvedValue([]);

      await listener.handleUserPending(event);

      expect(notificationsServiceMock.createMany).not.toHaveBeenCalled();
    });

    it('deberia capturar y registrar errores sin rechazar la promesa', async () => {
      const event = new UserPendingEvent(
        'user-1',
        'Ana',
        'Perez',
        'ana@utn.edu.ar',
      );
      const loggerErrorSpy = jest
        .spyOn(Logger.prototype, 'error')
        .mockImplementation(() => undefined);
      usersServiceMock.findActiveAdminIds.mockRejectedValue(
        new Error('DB caida'),
      );

      await expect(listener.handleUserPending(event)).resolves.toBeUndefined();
      expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
      loggerErrorSpy.mockRestore();
    });
  });

  describe('handleUserApproved', () => {
    it('deberia crear la notificacion de aprobacion para el usuario', async () => {
      const event = new UserApprovedEvent('user-1', 'Ana');
      notificationsServiceMock.create.mockResolvedValue(undefined);

      await listener.handleUserApproved(event);

      expect(notificationsServiceMock.create).toHaveBeenCalledWith({
        recipientId: 'user-1',
        type: NotificationType.ACCOUNT_APPROVED,
        title: 'Cuenta aprobada',
        message: '¡Bienvenido, Ana! Tu cuenta ya fue aprobada.',
        link: '/dashboard',
      });
    });

    it('deberia capturar y registrar errores sin rechazar la promesa', async () => {
      const event = new UserApprovedEvent('user-1', 'Ana');
      const loggerErrorSpy = jest
        .spyOn(Logger.prototype, 'error')
        .mockImplementation(() => undefined);
      notificationsServiceMock.create.mockRejectedValue(
        new Error('DB caida'),
      );

      await expect(listener.handleUserApproved(event)).resolves.toBeUndefined();
      expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
      loggerErrorSpy.mockRestore();
    });
  });
});
