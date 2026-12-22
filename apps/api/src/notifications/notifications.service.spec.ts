import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Notification, NotificationType } from './entities/notification.entity';
import { NotificationsService } from './notifications.service';

const makeNotification = (
  overrides: Partial<Notification> = {},
): Notification =>
  ({
    id: '11111111-1111-4111-8111-111111111111',
    recipientId: '22222222-2222-4222-8222-222222222222',
    type: NotificationType.ACCOUNT_APPROVED,
    title: 'Cuenta aprobada',
    message: 'Tu cuenta ya fue aprobada.',
    link: '/dashboard',
    readAt: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  }) as Notification;

const makePagination = (page = 1, limit = 10): PaginationDto =>
  Object.assign(new PaginationDto(), { page, limit });

describe('NotificationsService', () => {
  let service: NotificationsService;

  const notificationRepoMock = {
    create: jest.fn(),
    save: jest.fn(),
    insert: jest.fn(),
    findAndCount: jest.fn(),
    count: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        {
          provide: getRepositoryToken(Notification),
          useValue: notificationRepoMock,
        },
      ],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
  });

  describe('create', () => {
    it('deberia crear y guardar una notificacion conservando el enlace indicado', async () => {
      const input = {
        recipientId: '22222222-2222-4222-8222-222222222222',
        type: NotificationType.ACCOUNT_APPROVED,
        title: 'Cuenta aprobada',
        message: 'Bienvenido.',
        link: '/dashboard',
      };
      const entity = makeNotification(input);
      notificationRepoMock.create.mockReturnValue(entity);
      notificationRepoMock.save.mockResolvedValue(entity);

      const result = await service.create(input);

      expect(notificationRepoMock.create).toHaveBeenCalledWith({
        ...input,
        link: '/dashboard',
      });
      expect(notificationRepoMock.save).toHaveBeenCalledWith(entity);
      expect(result).toEqual(entity);
    });

    it('deberia normalizar el enlace a nulo cuando no se especifica', async () => {
      const input = {
        recipientId: '22222222-2222-4222-8222-222222222222',
        type: NotificationType.ACCOUNT_APPROVED,
        title: 'Cuenta aprobada',
        message: 'Bienvenido.',
      };
      const entity = makeNotification({ ...input, link: null });
      notificationRepoMock.create.mockReturnValue(entity);
      notificationRepoMock.save.mockResolvedValue(entity);

      await service.create(input);

      expect(notificationRepoMock.create).toHaveBeenCalledWith({
        ...input,
        link: null,
      });
    });
  });

  describe('createMany', () => {
    it('deberia insertar en bloque varias notificaciones normalizando enlaces opcionales', async () => {
      const items = [
        {
          recipientId: 'admin-1',
          type: NotificationType.USER_PENDING,
          title: 'Nuevo usuario pendiente',
          message: 'Juan solicitó acceso.',
          link: '/admin/usuarios',
        },
        {
          recipientId: 'admin-2',
          type: NotificationType.USER_PENDING,
          title: 'Nuevo usuario pendiente',
          message: 'Juan solicitó acceso.',
        },
      ];
      notificationRepoMock.insert.mockResolvedValue(undefined);

      await service.createMany(items);

      expect(notificationRepoMock.insert).toHaveBeenCalledWith([
        { ...items[0], link: '/admin/usuarios' },
        { ...items[1], link: null },
      ]);
    });

    it('deberia no consultar la base de datos si la lista esta vacia', async () => {
      await service.createMany([]);

      expect(notificationRepoMock.insert).not.toHaveBeenCalled();
    });
  });

  describe('findForUser', () => {
    it('deberia devolver las notificaciones paginadas del usuario ordenadas de mas reciente a mas antigua', async () => {
      const item = makeNotification();
      const pagination = makePagination(2, 5);
      notificationRepoMock.findAndCount.mockResolvedValue([[item], 12]);

      const result = await service.findForUser(item.recipientId, pagination);

      expect(notificationRepoMock.findAndCount).toHaveBeenCalledWith({
        where: { recipientId: item.recipientId },
        order: { createdAt: 'DESC', id: 'ASC' },
        skip: 5,
        take: 5,
      });
      expect(result.data).toEqual([item]);
      expect(result.meta).toEqual({
        total: 12,
        page: 2,
        limit: 5,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      });
    });
  });

  describe('countUnread', () => {
    it('deberia contar las notificaciones sin leer del usuario', async () => {
      notificationRepoMock.count.mockResolvedValue(4);

      const result = await service.countUnread('user-1');

      expect(notificationRepoMock.count).toHaveBeenCalledWith({
        where: { recipientId: 'user-1', readAt: IsNull() },
      });
      expect(result).toEqual({ count: 4 });
    });
  });

  describe('markAsRead', () => {
    it('deberia marcar una notificacion propia no leida y guardarla', async () => {
      const notification = makeNotification({ readAt: null });
      notificationRepoMock.findOne.mockResolvedValue(notification);
      notificationRepoMock.save.mockImplementation((n: Notification) =>
        Promise.resolve(n),
      );

      const result = await service.markAsRead(
        notification.id,
        notification.recipientId,
      );

      expect(notificationRepoMock.findOne).toHaveBeenCalledWith({
        where: { id: notification.id, recipientId: notification.recipientId },
      });
      expect(result.readAt).toBeInstanceOf(Date);
      expect(notificationRepoMock.save).toHaveBeenCalledWith(notification);
    });

    it('deberia devolver la notificacion sin volver a guardarla si ya estaba leida', async () => {
      const readAt = new Date('2026-01-02T00:00:00.000Z');
      const notification = makeNotification({ readAt });
      notificationRepoMock.findOne.mockResolvedValue(notification);

      const result = await service.markAsRead(
        notification.id,
        notification.recipientId,
      );

      expect(result.readAt).toBe(readAt);
      expect(notificationRepoMock.save).not.toHaveBeenCalled();
    });

    it('deberia rechazar la operacion si la notificacion no existe o pertenece a otro usuario', async () => {
      notificationRepoMock.findOne.mockResolvedValue(null);

      await expect(
        service.markAsRead('noti-ajena', 'user-1'),
      ).rejects.toThrow(NotFoundException);
      expect(notificationRepoMock.findOne).toHaveBeenCalledWith({
        where: { id: 'noti-ajena', recipientId: 'user-1' },
      });
      expect(notificationRepoMock.save).not.toHaveBeenCalled();
    });
  });

  describe('markAllAsRead', () => {
    it('deberia actualizar todas las notificaciones no leidas del usuario', async () => {
      notificationRepoMock.update.mockResolvedValue({ affected: 3 });

      await service.markAllAsRead('user-1');

      expect(notificationRepoMock.update).toHaveBeenCalledWith(
        { recipientId: 'user-1', readAt: IsNull() },
        { readAt: expect.any(Date) },
      );
    });
  });
});
