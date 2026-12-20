import { Logger } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import {
  ProjectApprovedEvent,
  ProjectObservedEvent,
  ProjectRejectedEvent,
  ProjectSubmittedEvent,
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

  describe('handleProjectSubmitted', () => {
    it('deberia notificar al docente revisor cuando se envia un proyecto a revision', async () => {
      const event = new ProjectSubmittedEvent(
        42,
        'Sistema de turnos',
        'Ana Perez',
        'reviewer-1',
      );
      notificationsServiceMock.create.mockResolvedValue(undefined);

      await listener.handleProjectSubmitted(event);

      expect(notificationsServiceMock.create).toHaveBeenCalledWith({
        recipientId: 'reviewer-1',
        type: NotificationType.PROJECT_SUBMITTED,
        title: 'Nuevo proyecto enviado a revisión',
        message: 'Ana Perez envió el proyecto "Sistema de turnos" a revisión.',
        link: '/proyectos/42',
      });
    });

    it('deberia capturar y registrar errores sin rechazar la promesa', async () => {
      const event = new ProjectSubmittedEvent(
        42,
        'Sistema de turnos',
        'Ana Perez',
        'reviewer-1',
      );
      const loggerErrorSpy = jest
        .spyOn(Logger.prototype, 'error')
        .mockImplementation(() => undefined);
      notificationsServiceMock.create.mockRejectedValue(
        new Error('DB caida'),
      );

      await expect(
        listener.handleProjectSubmitted(event),
      ).resolves.toBeUndefined();
      expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
      loggerErrorSpy.mockRestore();
    });
  });

  describe('handleProjectApproved', () => {
    it('deberia deduplicar los estudiantes y notificar la aprobacion del proyecto', async () => {
      const event = new ProjectApprovedEvent(42, 'Sistema de turnos', [
        'student-1',
        'student-2',
        'student-1',
      ]);
      notificationsServiceMock.createMany.mockResolvedValue(undefined);

      await listener.handleProjectApproved(event);

      expect(notificationsServiceMock.createMany).toHaveBeenCalledWith([
        {
          recipientId: 'student-1',
          type: NotificationType.PROJECT_APPROVED,
          title: 'Proyecto aprobado',
          message: 'Tu proyecto "Sistema de turnos" fue aprobado.',
          link: '/proyectos/42',
        },
        {
          recipientId: 'student-2',
          type: NotificationType.PROJECT_APPROVED,
          title: 'Proyecto aprobado',
          message: 'Tu proyecto "Sistema de turnos" fue aprobado.',
          link: '/proyectos/42',
        },
      ]);
    });

    it('deberia no crear notificaciones cuando la lista de estudiantes esta vacia', async () => {
      const event = new ProjectApprovedEvent(42, 'Sistema de turnos', []);

      await listener.handleProjectApproved(event);

      expect(notificationsServiceMock.createMany).not.toHaveBeenCalled();
    });

    it('deberia capturar y registrar errores sin rechazar la promesa', async () => {
      const event = new ProjectApprovedEvent(42, 'Sistema de turnos', [
        'student-1',
      ]);
      const loggerErrorSpy = jest
        .spyOn(Logger.prototype, 'error')
        .mockImplementation(() => undefined);
      notificationsServiceMock.createMany.mockRejectedValue(
        new Error('DB caida'),
      );

      await expect(
        listener.handleProjectApproved(event),
      ).resolves.toBeUndefined();
      expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
      loggerErrorSpy.mockRestore();
    });
  });

  describe('handleProjectRejected', () => {
    it('deberia deduplicar los estudiantes e incluir los comentarios recortados cuando existen', async () => {
      const event = new ProjectRejectedEvent(
        42,
        'Sistema de turnos',
        ['student-1', 'student-2', 'student-1'],
        '  Faltan pruebas de integracion.  ',
      );
      notificationsServiceMock.createMany.mockResolvedValue(undefined);

      await listener.handleProjectRejected(event);

      expect(notificationsServiceMock.createMany).toHaveBeenCalledWith([
        {
          recipientId: 'student-1',
          type: NotificationType.PROJECT_REJECTED,
          title: 'Proyecto rechazado',
          message:
            'Tu proyecto "Sistema de turnos" fue rechazado. Comentarios: Faltan pruebas de integracion.',
          link: '/proyectos/42',
        },
        {
          recipientId: 'student-2',
          type: NotificationType.PROJECT_REJECTED,
          title: 'Proyecto rechazado',
          message:
            'Tu proyecto "Sistema de turnos" fue rechazado. Comentarios: Faltan pruebas de integracion.',
          link: '/proyectos/42',
        },
      ]);
    });

    it('deberia omitir los comentarios cuando llegan nulos', async () => {
      const event = new ProjectRejectedEvent(
        42,
        'Sistema de turnos',
        ['student-1'],
        null,
      );
      notificationsServiceMock.createMany.mockResolvedValue(undefined);

      await listener.handleProjectRejected(event);

      expect(notificationsServiceMock.createMany).toHaveBeenCalledWith([
        {
          recipientId: 'student-1',
          type: NotificationType.PROJECT_REJECTED,
          title: 'Proyecto rechazado',
          message: 'Tu proyecto "Sistema de turnos" fue rechazado.',
          link: '/proyectos/42',
        },
      ]);
    });

    it('deberia omitir los comentarios cuando solo contienen espacios', async () => {
      const event = new ProjectRejectedEvent(
        42,
        'Sistema de turnos',
        ['student-1'],
        '   ',
      );
      notificationsServiceMock.createMany.mockResolvedValue(undefined);

      await listener.handleProjectRejected(event);

      expect(notificationsServiceMock.createMany).toHaveBeenCalledWith([
        {
          recipientId: 'student-1',
          type: NotificationType.PROJECT_REJECTED,
          title: 'Proyecto rechazado',
          message: 'Tu proyecto "Sistema de turnos" fue rechazado.',
          link: '/proyectos/42',
        },
      ]);
    });

    it('deberia no crear notificaciones cuando la lista de estudiantes esta vacia', async () => {
      const event = new ProjectRejectedEvent(
        42,
        'Sistema de turnos',
        [],
        'Motivo',
      );

      await listener.handleProjectRejected(event);

      expect(notificationsServiceMock.createMany).not.toHaveBeenCalled();
    });

    it('deberia capturar y registrar errores sin rechazar la promesa', async () => {
      const event = new ProjectRejectedEvent(42, 'Sistema de turnos', [
        'student-1',
      ]);
      const loggerErrorSpy = jest
        .spyOn(Logger.prototype, 'error')
        .mockImplementation(() => undefined);
      notificationsServiceMock.createMany.mockRejectedValue(
        new Error('DB caida'),
      );

      await expect(
        listener.handleProjectRejected(event),
      ).resolves.toBeUndefined();
      expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
      loggerErrorSpy.mockRestore();
    });
  });

  describe('handleProjectObserved', () => {
    it('deberia deduplicar los estudiantes e incluir la observacion recortada cuando existe', async () => {
      const event = new ProjectObservedEvent(
        42,
        'Sistema de turnos',
        ['student-1', 'student-2', 'student-1'],
        '  Revisar el diagrama de clases.  ',
      );
      notificationsServiceMock.createMany.mockResolvedValue(undefined);

      await listener.handleProjectObserved(event);

      expect(notificationsServiceMock.createMany).toHaveBeenCalledWith([
        {
          recipientId: 'student-1',
          type: NotificationType.PROJECT_OBSERVED,
          title: 'Nueva observación en tu proyecto',
          message:
            'Tu proyecto "Sistema de turnos" recibió una nueva observación: Revisar el diagrama de clases.',
          link: '/proyectos/42',
        },
        {
          recipientId: 'student-2',
          type: NotificationType.PROJECT_OBSERVED,
          title: 'Nueva observación en tu proyecto',
          message:
            'Tu proyecto "Sistema de turnos" recibió una nueva observación: Revisar el diagrama de clases.',
          link: '/proyectos/42',
        },
      ]);
    });

    it('deberia omitir la observacion cuando llega nula', async () => {
      const event = new ProjectObservedEvent(
        42,
        'Sistema de turnos',
        ['student-1'],
        null,
      );
      notificationsServiceMock.createMany.mockResolvedValue(undefined);

      await listener.handleProjectObserved(event);

      expect(notificationsServiceMock.createMany).toHaveBeenCalledWith([
        {
          recipientId: 'student-1',
          type: NotificationType.PROJECT_OBSERVED,
          title: 'Nueva observación en tu proyecto',
          message:
            'Tu proyecto "Sistema de turnos" recibió una nueva observación.',
          link: '/proyectos/42',
        },
      ]);
    });

    it('deberia omitir la observacion cuando solo contiene espacios', async () => {
      const event = new ProjectObservedEvent(
        42,
        'Sistema de turnos',
        ['student-1'],
        '   ',
      );
      notificationsServiceMock.createMany.mockResolvedValue(undefined);

      await listener.handleProjectObserved(event);

      expect(notificationsServiceMock.createMany).toHaveBeenCalledWith([
        {
          recipientId: 'student-1',
          type: NotificationType.PROJECT_OBSERVED,
          title: 'Nueva observación en tu proyecto',
          message:
            'Tu proyecto "Sistema de turnos" recibió una nueva observación.',
          link: '/proyectos/42',
        },
      ]);
    });

    it('deberia no crear notificaciones cuando la lista de estudiantes esta vacia', async () => {
      const event = new ProjectObservedEvent(
        42,
        'Sistema de turnos',
        [],
        'Detalle',
      );

      await listener.handleProjectObserved(event);

      expect(notificationsServiceMock.createMany).not.toHaveBeenCalled();
    });

    it('deberia capturar y registrar errores sin rechazar la promesa', async () => {
      const event = new ProjectObservedEvent(42, 'Sistema de turnos', [
        'student-1',
      ]);
      const loggerErrorSpy = jest
        .spyOn(Logger.prototype, 'error')
        .mockImplementation(() => undefined);
      notificationsServiceMock.createMany.mockRejectedValue(
        new Error('DB caida'),
      );

      await expect(
        listener.handleProjectObserved(event),
      ).resolves.toBeUndefined();
      expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
      loggerErrorSpy.mockRestore();
    });
  });
});
