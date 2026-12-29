import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { Mailer } from '@nestjs/mail';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Brackets } from 'typeorm';
import { UsersService } from './users.service';
import {
  type SafeUser,
  User,
  UserRole,
  UserStatus,
} from './entities/user.entity';
import { SearchUsersDto } from './dto/search-users.dto';
import { ProfilesService } from '../profiles/profiles.service';
import type { Profile } from '../profiles/entities/profile.entity';
import { AccountApprovedMail } from './mails/account-approved.mail';
import { AccountCreatedMail } from './mails/account-created.mail';
import {
  DOMAIN_EVENTS,
  UserApprovedEvent,
  UserPendingEvent,
} from '../common/events/domain-events';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

const makeSafeUser = (overrides: Partial<SafeUser> = {}): SafeUser => ({
  id: '06604ab8-e06b-4b22-a723-f47e2c67671f',
  firstName: 'Alumno',
  lastName: 'Prueba',
  email: 'alumno@utn.edu.ar',
  roles: [UserRole.STUDENT],
  status: UserStatus.ACTIVE,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  ...overrides,
});

const makeUserEntity = (overrides: Partial<User> = {}): User =>
  ({
    ...makeSafeUser(),
    password: 'hashed-password',
    ...overrides,
  }) as User;

const makeSearchQuery = (
  page = 1,
  limit = 10,
  search?: string,
): SearchUsersDto =>
  Object.assign(new SearchUsersDto(), { page, limit, search });

const inspectBrackets = (arg: unknown) => {
  expect(arg).toBeInstanceOf(Brackets);
  const subQb = {
    where: jest.fn().mockReturnThis(),
    orWhere: jest.fn().mockReturnThis(),
  };
  (arg as Brackets).whereFactory(subQb as any);
  return subQb;
};

const makeProfile = (overrides: Partial<Profile> = {}): Profile =>
  ({
    userId: '06604ab8-e06b-4b22-a723-f47e2c67671f',
    isPublic: false,
    avatarUrl: null,
    publicEmail: null,
    bio: null,
    githubUrl: null,
    linkedinUrl: null,
    websiteUrl: null,
    skills: [],
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  }) as Profile;

describe('UsersService', () => {
  let service: UsersService;

  const queryBuilderMock = {
    select: jest.fn(),
    addSelect: jest.fn(),
    where: jest.fn(),
    andWhere: jest.fn(),
    orderBy: jest.fn(),
    addOrderBy: jest.fn(),
    skip: jest.fn(),
    take: jest.fn(),
    getOne: jest.fn(),
    getRawMany: jest.fn(),
    getManyAndCount: jest.fn(),
  };

  const userRepoMock = {
    existsBy: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    findAndCount: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const tokenServiceMock = {
    revokeAll: jest.fn(),
  };

  const passwordHasherMock = {
    hash: jest.fn(),
  };

  const profilesServiceMock = {
    createDefault: jest.fn(),
  };

  const mailerMock = {
    send: jest.fn(),
  };

  const configServiceMock = {
    get: jest.fn(),
  };

  const eventEmitterMock = {
    emit: jest.fn(),
  };
  const auditLogsMock = {
    recordDomainEvent: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    userRepoMock.createQueryBuilder.mockReturnValue(queryBuilderMock);
    queryBuilderMock.select.mockReturnThis();
    queryBuilderMock.addSelect.mockReturnThis();
    queryBuilderMock.where.mockReturnThis();
    queryBuilderMock.andWhere.mockReturnThis();
    queryBuilderMock.orderBy.mockReturnThis();
    queryBuilderMock.addOrderBy.mockReturnThis();
    queryBuilderMock.skip.mockReturnThis();
    queryBuilderMock.take.mockReturnThis();
    configServiceMock.get.mockReturnValue('http://localhost:3000');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: userRepoMock,
        },
        {
          provide: TokenService,
          useValue: tokenServiceMock,
        },
        {
          provide: PasswordHasher,
          useValue: passwordHasherMock,
        },
        {
          provide: ProfilesService,
          useValue: profilesServiceMock,
        },
        {
          provide: Mailer,
          useValue: mailerMock,
        },
        {
          provide: ConfigService,
          useValue: configServiceMock,
        },
        {
          provide: EventEmitter2,
          useValue: eventEmitterMock,
        },
        {
          provide: AuditLogsService,
          useValue: auditLogsMock,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  describe('create', () => {
    it('deberia crear un usuario pendiente con rol estudiante, hashear la contraseña, normalizar el email y sin crear perfil', async () => {
      const dto = {
        firstName: 'Nuevo',
        lastName: 'Usuario',
        email: '  Nuevo@UTN.edu.ar  ',
        password: 'Password123!',
      };
      const createdEntity = makeUserEntity({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: 'nuevo@utn.edu.ar',
        password: 'hashed-password',
        roles: [UserRole.STUDENT],
        status: UserStatus.PENDING,
      });

      userRepoMock.existsBy.mockResolvedValue(false);
      passwordHasherMock.hash.mockResolvedValue('hashed-password');
      userRepoMock.create.mockReturnValue(createdEntity);
      userRepoMock.save.mockResolvedValue(createdEntity);

      const result = await service.create(dto);

      expect(userRepoMock.existsBy).toHaveBeenCalledWith({
        email: 'nuevo@utn.edu.ar',
      });
      expect(passwordHasherMock.hash).toHaveBeenCalledWith(dto.password);
      expect(userRepoMock.create).toHaveBeenCalledWith({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: 'nuevo@utn.edu.ar',
        password: 'hashed-password',
        roles: [UserRole.STUDENT],
        status: UserStatus.PENDING,
      });
      expect(userRepoMock.save).toHaveBeenCalledWith(createdEntity);
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
      expect(mailerMock.send).not.toHaveBeenCalled();
      expect(eventEmitterMock.emit).toHaveBeenCalledWith(
        DOMAIN_EVENTS.USER_PENDING,
        new UserPendingEvent(
          createdEntity.id,
          createdEntity.firstName,
          createdEntity.lastName,
          'nuevo@utn.edu.ar',
        ),
      );
      expect(result).toEqual({
        id: createdEntity.id,
        firstName: createdEntity.firstName,
        lastName: createdEntity.lastName,
        email: 'nuevo@utn.edu.ar',
        roles: [UserRole.STUDENT],
        status: UserStatus.PENDING,
        createdAt: createdEntity.createdAt,
        updatedAt: createdEntity.updatedAt,
      });
      expect(result).not.toHaveProperty('password');
      expect(auditLogsMock.recordDomainEvent).toHaveBeenCalledWith({
        action: 'user.registered',
        entityType: 'user',
        entityId: createdEntity.id,
        actorId: null,
        actorEmail: null,
        changes: {
          roles: [UserRole.STUDENT],
          status: UserStatus.PENDING,
        },
      });
    });

    it('deberia rechazar la creacion si ya existe un usuario con el mismo email', async () => {
      const dto = {
        firstName: 'Nuevo',
        lastName: 'Usuario',
        email: '  Alumno@UTN.edu.ar ',
        password: 'Password123!',
      };
      userRepoMock.existsBy.mockResolvedValue(true);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(passwordHasherMock.hash).not.toHaveBeenCalled();
      expect(userRepoMock.create).not.toHaveBeenCalled();
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
      expect(mailerMock.send).not.toHaveBeenCalled();
      expect(eventEmitterMock.emit).not.toHaveBeenCalled();
    });
  });

  describe('createByAdmin', () => {
    it('deberia crear una cuenta activa de estudiante, generar su perfil publico y enviar el correo de bienvenida', async () => {
      const dto = {
        firstName: 'Alumno',
        lastName: 'Nuevo',
        email: '  Alumno.Nuevo@UTN.edu.ar ',
        roles: [UserRole.STUDENT],
      };
      const createdEntity = makeUserEntity({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: 'alumno.nuevo@utn.edu.ar',
        password: 'hashed-random-password',
        roles: [UserRole.STUDENT],
        status: UserStatus.ACTIVE,
      });

      userRepoMock.existsBy.mockResolvedValue(false);
      passwordHasherMock.hash.mockResolvedValue('hashed-random-password');
      userRepoMock.create.mockReturnValue(createdEntity);
      userRepoMock.save.mockResolvedValue(createdEntity);
      profilesServiceMock.createDefault.mockResolvedValue(undefined);
      mailerMock.send.mockResolvedValue(undefined);
      const actor = makeSafeUser({
        id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        email: 'admin@utn.edu.ar',
        roles: [UserRole.ADMIN],
      });

      const result = await service.createByAdmin(dto, actor);

      expect(userRepoMock.existsBy).toHaveBeenCalledWith({
        email: 'alumno.nuevo@utn.edu.ar',
      });
      expect(passwordHasherMock.hash).toHaveBeenCalledWith(
        expect.stringMatching(/\S+/),
      );
      expect(userRepoMock.create).toHaveBeenCalledWith({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: 'alumno.nuevo@utn.edu.ar',
        password: 'hashed-random-password',
        roles: [UserRole.STUDENT],
        status: UserStatus.ACTIVE,
      });
      expect(profilesServiceMock.createDefault).toHaveBeenCalledWith(
        createdEntity.id,
        true,
      );
      expect(mailerMock.send).toHaveBeenCalledWith(AccountCreatedMail, {
        to: 'alumno.nuevo@utn.edu.ar',
        data: {
          firstName: dto.firstName,
          roles: [UserRole.STUDENT],
          setupPasswordUrl:
            'http://localhost:3000/recuperar-contrasena?email=alumno.nuevo%40utn.edu.ar',
        },
      });
      expect(auditLogsMock.recordDomainEvent).toHaveBeenCalledWith({
        action: 'user.created',
        entityType: 'user',
        entityId: createdEntity.id,
        actorId: actor.id,
        actorEmail: actor.email,
        changes: {
          roles: [UserRole.STUDENT],
          status: UserStatus.ACTIVE,
        },
      });
      expect(eventEmitterMock.emit).not.toHaveBeenCalled();
      expect(result).toEqual({
        id: createdEntity.id,
        firstName: createdEntity.firstName,
        lastName: createdEntity.lastName,
        email: 'alumno.nuevo@utn.edu.ar',
        roles: [UserRole.STUDENT],
        status: UserStatus.ACTIVE,
        createdAt: createdEntity.createdAt,
        updatedAt: createdEntity.updatedAt,
      });
      expect(result).not.toHaveProperty('password');
    });

    it('deberia deduplicar roles, crear un perfil privado si no es estudiante y normalizar la url de configuracion', async () => {
      const dto = {
        firstName: 'Docente',
        lastName: 'Nuevo',
        email: 'docente.nuevo@utn.edu.ar',
        roles: [UserRole.PROFESSOR, UserRole.PROFESSOR],
      };
      const createdEntity = makeUserEntity({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        password: 'hashed-random-password',
        roles: [UserRole.PROFESSOR],
        status: UserStatus.ACTIVE,
      });

      userRepoMock.existsBy.mockResolvedValue(false);
      passwordHasherMock.hash.mockResolvedValue('hashed-random-password');
      userRepoMock.create.mockReturnValue(createdEntity);
      userRepoMock.save.mockResolvedValue(createdEntity);
      profilesServiceMock.createDefault.mockResolvedValue(undefined);
      mailerMock.send.mockResolvedValue(undefined);
      configServiceMock.get.mockReturnValue('https://tup.utn.edu.ar/');

      const result = await service.createByAdmin(dto);

      expect(userRepoMock.create).toHaveBeenCalledWith(
        expect.objectContaining({
          roles: [UserRole.PROFESSOR],
          status: UserStatus.ACTIVE,
        }),
      );
      expect(profilesServiceMock.createDefault).toHaveBeenCalledWith(
        createdEntity.id,
        false,
      );
      expect(mailerMock.send).toHaveBeenCalledWith(AccountCreatedMail, {
        to: 'docente.nuevo@utn.edu.ar',
        data: {
          firstName: dto.firstName,
          roles: [UserRole.PROFESSOR],
          setupPasswordUrl:
            'https://tup.utn.edu.ar/recuperar-contrasena?email=docente.nuevo%40utn.edu.ar',
        },
      });
      expect(result.roles).toEqual([UserRole.PROFESSOR]);
    });

    it('deberia rechazar el alta administrativa si el email ya esta registrado', async () => {
      const dto = {
        firstName: 'Alumno',
        lastName: 'Nuevo',
        email: 'alumno.nuevo@utn.edu.ar',
        roles: [UserRole.ADMIN],
      };
      userRepoMock.existsBy.mockResolvedValue(true);

      await expect(service.createByAdmin(dto)).rejects.toThrow(
        ConflictException,
      );
      expect(passwordHasherMock.hash).not.toHaveBeenCalled();
      expect(userRepoMock.create).not.toHaveBeenCalled();
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
      expect(mailerMock.send).not.toHaveBeenCalled();
    });

    it('deberia completar el alta administrativa aunque falle el envio del correo de bienvenida', async () => {
      const dto = {
        firstName: 'Alumno',
        lastName: 'Nuevo',
        email: 'alumno.nuevo@utn.edu.ar',
        roles: [UserRole.ADMIN],
      };
      const createdEntity = makeUserEntity({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        password: 'hashed-random-password',
        roles: [UserRole.ADMIN],
        status: UserStatus.ACTIVE,
      });
      const loggerErrorSpy = jest
        .spyOn(Logger.prototype, 'error')
        .mockImplementation(() => undefined);

      userRepoMock.existsBy.mockResolvedValue(false);
      passwordHasherMock.hash.mockResolvedValue('hashed-random-password');
      userRepoMock.create.mockReturnValue(createdEntity);
      userRepoMock.save.mockResolvedValue(createdEntity);
      profilesServiceMock.createDefault.mockResolvedValue(undefined);
      mailerMock.send.mockRejectedValue(new Error('SMTP caido'));

      const result = await service.createByAdmin(dto);

      expect(result.status).toBe(UserStatus.ACTIVE);
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
      expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
      loggerErrorSpy.mockRestore();
    });
  });

  describe('findAll', () => {
    it('deberia devolver los usuarios no pendientes y la metadata de paginacion sin incluir contraseña', async () => {
      const user = makeSafeUser();
      const query = makeSearchQuery(2, 5);
      queryBuilderMock.getManyAndCount.mockResolvedValue([[user], 12]);

      const result = await service.findAll(query);

      expect(userRepoMock.createQueryBuilder).toHaveBeenCalledWith('user');
      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'user.status != :status',
        { status: UserStatus.PENDING },
      );
      expect(queryBuilderMock.andWhere).not.toHaveBeenCalled();
      expect(queryBuilderMock.addSelect).not.toHaveBeenCalled();
      expect(queryBuilderMock.orderBy).toHaveBeenCalledWith(
        'user.createdAt',
        'DESC',
      );
      expect(queryBuilderMock.addOrderBy).toHaveBeenCalledWith('user.id', 'ASC');
      expect(queryBuilderMock.skip).toHaveBeenCalledWith(5);
      expect(queryBuilderMock.take).toHaveBeenCalledWith(5);
      expect(result.data).toEqual([user]);
      expect(result.meta).toEqual({
        total: 12,
        page: 2,
        limit: 5,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      });
    });

    it('deberia ignorar una busqueda vacia o con solo espacios', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findAll(makeSearchQuery(1, 10, '   '));

      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'user.status != :status',
        { status: UserStatus.PENDING },
      );
      expect(queryBuilderMock.andWhere).not.toHaveBeenCalled();
    });

    it('deberia dividir la busqueda en hasta 5 palabras agrupadas por nombre, apellido o correo', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findAll(
        makeSearchQuery(1, 10, '  uno dos tres cuatro cinco seis '),
      );

      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'user.status != :status',
        { status: UserStatus.PENDING },
      );
      expect(queryBuilderMock.andWhere).toHaveBeenCalledTimes(5);

      const firstSubQb = inspectBrackets(queryBuilderMock.andWhere.mock.calls[0][0]);
      expect(firstSubQb.where).toHaveBeenCalledWith('user.firstName ILIKE :w0', {
        w0: '%uno%',
      });
      expect(firstSubQb.orWhere).toHaveBeenCalledWith('user.lastName ILIKE :w0', {
        w0: '%uno%',
      });
      expect(firstSubQb.orWhere).toHaveBeenCalledWith('user.email ILIKE :w0', {
        w0: '%uno%',
      });

      const fifthSubQb = inspectBrackets(queryBuilderMock.andWhere.mock.calls[4][0]);
      expect(fifthSubQb.where).toHaveBeenCalledWith('user.firstName ILIKE :w4', {
        w4: '%cinco%',
      });
      expect(fifthSubQb.orWhere).toHaveBeenCalledWith('user.lastName ILIKE :w4', {
        w4: '%cinco%',
      });
      expect(fifthSubQb.orWhere).toHaveBeenCalledWith('user.email ILIKE :w4', {
        w4: '%cinco%',
      });
    });

    it('deberia escapar los comodines de busqueda en la consulta de usuarios', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findAll(makeSearchQuery(1, 10, '50%_a\\b'));

      expect(queryBuilderMock.andWhere).toHaveBeenCalledTimes(1);
      const subQb = inspectBrackets(queryBuilderMock.andWhere.mock.calls[0][0]);
      expect(subQb.where).toHaveBeenCalledWith('user.firstName ILIKE :w0', {
        w0: '%50\\%\\_a\\\\b%',
      });
      expect(subQb.orWhere).toHaveBeenCalledWith('user.lastName ILIKE :w0', {
        w0: '%50\\%\\_a\\\\b%',
      });
      expect(subQb.orWhere).toHaveBeenCalledWith('user.email ILIKE :w0', {
        w0: '%50\\%\\_a\\\\b%',
      });
    });
  });

  describe('findPending', () => {
    it('deberia devolver los usuarios pendientes y la metadata de paginacion sin incluir contraseña', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      const query = makeSearchQuery(1, 10);
      queryBuilderMock.getManyAndCount.mockResolvedValue([[pendingUser], 1]);

      const result = await service.findPending(query);

      expect(userRepoMock.createQueryBuilder).toHaveBeenCalledWith('user');
      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'user.status = :status',
        { status: UserStatus.PENDING },
      );
      expect(queryBuilderMock.andWhere).not.toHaveBeenCalled();
      expect(queryBuilderMock.addSelect).not.toHaveBeenCalled();
      expect(queryBuilderMock.orderBy).toHaveBeenCalledWith(
        'user.createdAt',
        'DESC',
      );
      expect(queryBuilderMock.addOrderBy).toHaveBeenCalledWith('user.id', 'ASC');
      expect(queryBuilderMock.skip).toHaveBeenCalledWith(0);
      expect(queryBuilderMock.take).toHaveBeenCalledWith(10);
      expect(result.data).toEqual([pendingUser]);
      expect(result.meta).toEqual({
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      });
    });

    it('deberia ignorar una busqueda vacia o con solo espacios en pendientes', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findPending(makeSearchQuery(1, 10, '   '));

      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'user.status = :status',
        { status: UserStatus.PENDING },
      );
      expect(queryBuilderMock.andWhere).not.toHaveBeenCalled();
    });

    it('deberia filtrar solicitudes pendientes por multiples palabras manteniendo el estado pendiente', async () => {
      const pendingUser = makeSafeUser({
        firstName: 'Ana',
        lastName: 'Perez',
        status: UserStatus.PENDING,
      });
      const query = makeSearchQuery(1, 5, 'Perez Ana');
      queryBuilderMock.getManyAndCount.mockResolvedValue([[pendingUser], 1]);

      const result = await service.findPending(query);

      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'user.status = :status',
        { status: UserStatus.PENDING },
      );
      expect(queryBuilderMock.andWhere).toHaveBeenCalledTimes(2);

      const firstSubQb = inspectBrackets(queryBuilderMock.andWhere.mock.calls[0][0]);
      expect(firstSubQb.where).toHaveBeenCalledWith('user.firstName ILIKE :w0', {
        w0: '%Perez%',
      });
      expect(firstSubQb.orWhere).toHaveBeenCalledWith('user.lastName ILIKE :w0', {
        w0: '%Perez%',
      });
      expect(firstSubQb.orWhere).toHaveBeenCalledWith('user.email ILIKE :w0', {
        w0: '%Perez%',
      });

      const secondSubQb = inspectBrackets(queryBuilderMock.andWhere.mock.calls[1][0]);
      expect(secondSubQb.where).toHaveBeenCalledWith('user.firstName ILIKE :w1', {
        w1: '%Ana%',
      });
      expect(secondSubQb.orWhere).toHaveBeenCalledWith('user.lastName ILIKE :w1', {
        w1: '%Ana%',
      });
      expect(secondSubQb.orWhere).toHaveBeenCalledWith('user.email ILIKE :w1', {
        w1: '%Ana%',
      });

      expect(result.data).toEqual([pendingUser]);
      expect(result.meta).toEqual({
        total: 1,
        page: 1,
        limit: 5,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      });
    });

    it('deberia escapar los comodines de busqueda en solicitudes pendientes', async () => {
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findPending(makeSearchQuery(1, 10, '100%_test\\x'));

      expect(queryBuilderMock.andWhere).toHaveBeenCalledTimes(1);
      const subQb = inspectBrackets(queryBuilderMock.andWhere.mock.calls[0][0]);
      expect(subQb.where).toHaveBeenCalledWith('user.firstName ILIKE :w0', {
        w0: '%100\\%\\_test\\\\x%',
      });
      expect(subQb.orWhere).toHaveBeenCalledWith('user.lastName ILIKE :w0', {
        w0: '%100\\%\\_test\\\\x%',
      });
      expect(subQb.orWhere).toHaveBeenCalledWith('user.email ILIKE :w0', {
        w0: '%100\\%\\_test\\\\x%',
      });
    });
  });

  describe('findById', () => {
    it('deberia devolver el usuario si existe', async () => {
      const user = makeSafeUser();
      userRepoMock.findOneBy.mockResolvedValue(user);

      const result = await service.findById(user.id);

      expect(userRepoMock.findOneBy).toHaveBeenCalledWith({ id: user.id });
      expect(result).toEqual(user);
    });

    it('deberia devolver vacio si el usuario no existe', async () => {
      userRepoMock.findOneBy.mockResolvedValue(null);

      const result = await service.findById('id-inexistente');

      expect(result).toBeNull();
    });
  });

  describe('findOneOrFail', () => {
    it('deberia devolver el usuario si existe', async () => {
      const user = makeSafeUser();
      userRepoMock.findOneBy.mockResolvedValue(user);

      const result = await service.findOneOrFail(user.id);

      expect(userRepoMock.findOneBy).toHaveBeenCalledWith({ id: user.id });
      expect(result).toEqual(user);
    });

    it('deberia fallar si el usuario no existe', async () => {
      userRepoMock.findOneBy.mockResolvedValue(null);

      await expect(service.findOneOrFail('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findOneWithProfile', () => {
    it('deberia devolver el usuario junto con su perfil si existe', async () => {
      const profile = makeProfile({ isPublic: false, bio: 'Bio privada' });
      const user = makeSafeUser({ profile });
      userRepoMock.findOne.mockResolvedValue(user);

      const result = await service.findOneWithProfile(user.id);

      expect(userRepoMock.findOne).toHaveBeenCalledWith({
        where: { id: user.id },
        relations: { profile: true },
      });
      expect(result).toEqual({ ...user, profile });
    });

    it('deberia devolver el usuario con perfil vacio si todavia no tiene uno creado', async () => {
      const user = makeSafeUser({ status: UserStatus.PENDING, profile: null });
      userRepoMock.findOne.mockResolvedValue(user);

      const result = await service.findOneWithProfile(user.id);

      expect(result.profile).toBeNull();
    });

    it('deberia fallar si el usuario no existe', async () => {
      userRepoMock.findOne.mockResolvedValue(null);

      await expect(
        service.findOneWithProfile('id-inexistente'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findCredentials', () => {
    it('deberia buscar las credenciales incluyendo la contraseña y normalizando el email', async () => {
      const userEntity = makeUserEntity();
      queryBuilderMock.getOne.mockResolvedValue(userEntity);

      const result = await service.findCredentials('  Alumno@UTN.edu.ar  ');

      expect(userRepoMock.createQueryBuilder).toHaveBeenCalledWith('user');
      expect(queryBuilderMock.addSelect).toHaveBeenCalledWith('user.password');
      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'user.email = :email',
        { email: 'alumno@utn.edu.ar' },
      );
      expect(queryBuilderMock.getOne).toHaveBeenCalledTimes(1);
      expect(result).toEqual(userEntity);
    });

    it('deberia no devolver credenciales si el email no existe', async () => {
      queryBuilderMock.getOne.mockResolvedValue(null);

      const result = await service.findCredentials('inexistente@utn.edu.ar');

      expect(result).toBeNull();
    });
  });

  describe('findActiveAdminIds', () => {
    it('deberia devolver los ids de los administradores activos', async () => {
      queryBuilderMock.getRawMany.mockResolvedValue([
        { id: 'admin-1' },
        { id: 'admin-2' },
      ]);

      const result = await service.findActiveAdminIds();

      expect(userRepoMock.createQueryBuilder).toHaveBeenCalledWith('user');
      expect(queryBuilderMock.select).toHaveBeenCalledWith('user.id', 'id');
      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'CAST(:role AS user_role_enum) = ANY(user.roles)',
        { role: UserRole.ADMIN },
      );
      expect(queryBuilderMock.andWhere).toHaveBeenCalledWith(
        'user.status = :status',
        { status: UserStatus.ACTIVE },
      );
      expect(result).toEqual(['admin-1', 'admin-2']);
    });

    it('deberia devolver una lista vacia cuando no hay administradores activos', async () => {
      queryBuilderMock.getRawMany.mockResolvedValue([]);

      const result = await service.findActiveAdminIds();

      expect(result).toEqual([]);
    });
  });

  describe('update', () => {
    it('deberia actualizar los campos permitidos y guardar los cambios', async () => {
      const user = makeSafeUser();
      userRepoMock.findOneBy.mockResolvedValue(user);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));

      const result = await service.update(user.id, {
        firstName: 'Nuevo',
        lastName: 'Nombre',
      });

      expect(result.firstName).toBe('Nuevo');
      expect(result.lastName).toBe('Nombre');
      expect(userRepoMock.existsBy).not.toHaveBeenCalled();
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
    });

    it('deberia normalizar y actualizar el email cuando cambia y esta disponible', async () => {
      const user = makeSafeUser();
      userRepoMock.findOneBy.mockResolvedValue(user);
      userRepoMock.existsBy.mockResolvedValue(false);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));

      const result = await service.update(user.id, {
        email: '  Otro@UTN.edu.ar ',
      });

      expect(userRepoMock.existsBy).toHaveBeenCalledWith({
        email: 'otro@utn.edu.ar',
      });
      expect(result.email).toBe('otro@utn.edu.ar');
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
    });

    it('deberia guardar sin volver a verificar el email si no cambio', async () => {
      const user = makeSafeUser({ email: 'alumno@utn.edu.ar' });
      userRepoMock.findOneBy.mockResolvedValue(user);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));

      const result = await service.update(user.id, {
        email: '  ALUMNO@utn.edu.ar  ',
      });

      expect(userRepoMock.existsBy).not.toHaveBeenCalled();
      expect(result.email).toBe('alumno@utn.edu.ar');
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
    });

    it('deberia rechazar la actualizacion si el nuevo email ya esta en uso', async () => {
      const user = makeSafeUser();
      userRepoMock.findOneBy.mockResolvedValue(user);
      userRepoMock.existsBy.mockResolvedValue(true);

      await expect(
        service.update(user.id, { email: 'duplicado@utn.edu.ar' }),
      ).rejects.toThrow(ConflictException);
      expect(userRepoMock.save).not.toHaveBeenCalled();
    });

    it('deberia fallar al actualizar si el usuario no existe', async () => {
      userRepoMock.findOneBy.mockResolvedValue(null);

      await expect(
        service.update('id-inexistente', { firstName: 'Nuevo' }),
      ).rejects.toThrow(NotFoundException);
      expect(userRepoMock.save).not.toHaveBeenCalled();
    });
  });

  describe('updatePassword', () => {
    it('deberia actualizar el hash de la contraseña del usuario', async () => {
      userRepoMock.update.mockResolvedValue(undefined);

      await service.updatePassword('user-1', 'new-hash');

      expect(userRepoMock.update).toHaveBeenCalledWith('user-1', {
        password: 'new-hash',
      });
    });
  });

  describe('approve', () => {
    it('deberia aprobar un usuario pendiente, crear un perfil publico si es estudiante y enviar correo', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      userRepoMock.findOneBy.mockResolvedValue(pendingUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));
      profilesServiceMock.createDefault.mockResolvedValue(undefined);
      mailerMock.send.mockResolvedValue(undefined);

      const result = await service.approve(pendingUser.id);

      expect(result.status).toBe(UserStatus.ACTIVE);
      expect(result.roles).toEqual([UserRole.STUDENT]);
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
      expect(profilesServiceMock.createDefault).toHaveBeenCalledWith(
        pendingUser.id,
        true,
      );
      expect(eventEmitterMock.emit).toHaveBeenCalledWith(
        DOMAIN_EVENTS.USER_APPROVED,
        new UserApprovedEvent(pendingUser.id, pendingUser.firstName),
      );
      expect(mailerMock.send).toHaveBeenCalledWith(AccountApprovedMail, {
        to: pendingUser.email,
        data: {
          firstName: pendingUser.firstName,
          loginUrl: 'http://localhost:3000/login',
        },
      });
    });

    it('deberia asignar los roles indicados, crear un perfil privado si no es estudiante y normalizar el enlace de acceso', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      userRepoMock.findOneBy.mockResolvedValue(pendingUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));
      profilesServiceMock.createDefault.mockResolvedValue(undefined);
      mailerMock.send.mockResolvedValue(undefined);
      configServiceMock.get.mockReturnValue('https://tup.utn.edu.ar/');

      const result = await service.approve(pendingUser.id, {
        roles: [UserRole.PROFESSOR],
      });

      expect(result.status).toBe(UserStatus.ACTIVE);
      expect(result.roles).toEqual([UserRole.PROFESSOR]);
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
      expect(profilesServiceMock.createDefault).toHaveBeenCalledWith(
        pendingUser.id,
        false,
      );
      expect(mailerMock.send).toHaveBeenCalledWith(AccountApprovedMail, {
        to: pendingUser.email,
        data: {
          firstName: pendingUser.firstName,
          loginUrl: 'https://tup.utn.edu.ar/login',
        },
      });
    });

    it('deberia completar la aprobacion aunque falle el envio del correo de bienvenida', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      const loggerErrorSpy = jest
        .spyOn(Logger.prototype, 'error')
        .mockImplementation(() => undefined);
      userRepoMock.findOneBy.mockResolvedValue(pendingUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));
      profilesServiceMock.createDefault.mockResolvedValue(undefined);
      mailerMock.send.mockRejectedValue(new Error('SMTP caido'));

      const result = await service.approve(pendingUser.id);

      expect(result.status).toBe(UserStatus.ACTIVE);
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
      expect(eventEmitterMock.emit).toHaveBeenCalledWith(
        DOMAIN_EVENTS.USER_APPROVED,
        new UserApprovedEvent(pendingUser.id, pendingUser.firstName),
      );
      expect(loggerErrorSpy).toHaveBeenCalledTimes(1);
      loggerErrorSpy.mockRestore();
    });

    it('deberia rechazar la aprobacion si el usuario ya esta activo', async () => {
      const activeUser = makeSafeUser({ status: UserStatus.ACTIVE });
      userRepoMock.findOneBy.mockResolvedValue(activeUser);

      await expect(service.approve(activeUser.id)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
      expect(eventEmitterMock.emit).not.toHaveBeenCalled();
      expect(mailerMock.send).not.toHaveBeenCalled();
    });

    it('deberia rechazar la aprobacion si el usuario esta suspendido', async () => {
      const suspendedUser = makeSafeUser({ status: UserStatus.SUSPENDED });
      userRepoMock.findOneBy.mockResolvedValue(suspendedUser);

      await expect(service.approve(suspendedUser.id)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
      expect(eventEmitterMock.emit).not.toHaveBeenCalled();
      expect(mailerMock.send).not.toHaveBeenCalled();
    });

    it('deberia fallar al aprobar si el usuario no existe', async () => {
      userRepoMock.findOneBy.mockResolvedValue(null);

      await expect(service.approve('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
      expect(eventEmitterMock.emit).not.toHaveBeenCalled();
      expect(mailerMock.send).not.toHaveBeenCalled();
    });
  });

  describe('reject', () => {
    it('deberia eliminar el registro si el usuario esta pendiente de aprobacion', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      userRepoMock.findOneBy.mockResolvedValue(pendingUser);
      userRepoMock.delete.mockResolvedValue({ affected: 1 });

      await service.reject(pendingUser.id);

      expect(userRepoMock.delete).toHaveBeenCalledWith(pendingUser.id);
    });

    it('deberia rechazar la eliminacion si el usuario ya esta activo', async () => {
      const activeUser = makeSafeUser({ status: UserStatus.ACTIVE });
      userRepoMock.findOneBy.mockResolvedValue(activeUser);

      await expect(service.reject(activeUser.id)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepoMock.delete).not.toHaveBeenCalled();
    });

    it('deberia rechazar la eliminacion si el usuario esta suspendido', async () => {
      const suspendedUser = makeSafeUser({ status: UserStatus.SUSPENDED });
      userRepoMock.findOneBy.mockResolvedValue(suspendedUser);

      await expect(service.reject(suspendedUser.id)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepoMock.delete).not.toHaveBeenCalled();
    });

    it('deberia fallar al rechazar si el usuario no existe', async () => {
      userRepoMock.findOneBy.mockResolvedValue(null);

      await expect(service.reject('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
      expect(userRepoMock.delete).not.toHaveBeenCalled();
    });
  });

  describe('updateRoles', () => {
    it('deberia actualizar los roles de una cuenta activa y revocar sus sesiones', async () => {
      const activeUser = makeSafeUser({
        roles: [UserRole.STUDENT],
        status: UserStatus.ACTIVE,
      });
      userRepoMock.findOneBy.mockResolvedValue(activeUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));
      tokenServiceMock.revokeAll.mockResolvedValue(undefined);

      const result = await service.updateRoles(activeUser.id, {
        roles: [UserRole.PROFESSOR],
      });

      expect(result.roles).toEqual([UserRole.PROFESSOR]);
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
      expect(tokenServiceMock.revokeAll).toHaveBeenCalledWith(activeUser.id);
    });

    it('deberia asegurar el perfil por defecto al asignar el rol estudiante y revocar sesiones', async () => {
      const professorUser = makeSafeUser({
        roles: [UserRole.PROFESSOR],
        status: UserStatus.ACTIVE,
      });
      userRepoMock.findOneBy.mockResolvedValue(professorUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));
      profilesServiceMock.createDefault.mockResolvedValue(undefined);
      tokenServiceMock.revokeAll.mockResolvedValue(undefined);

      const result = await service.updateRoles(professorUser.id, {
        roles: [UserRole.STUDENT],
      });

      expect(result.roles).toEqual([UserRole.STUDENT]);
      expect(profilesServiceMock.createDefault).toHaveBeenCalledWith(
        professorUser.id,
        true,
      );
      expect(tokenServiceMock.revokeAll).toHaveBeenCalledWith(professorUser.id);
    });

    it('deberia permitir cambiar los roles de una cuenta suspendida y revocar sesiones', async () => {
      const suspendedUser = makeSafeUser({
        roles: [UserRole.STUDENT],
        status: UserStatus.SUSPENDED,
      });
      userRepoMock.findOneBy.mockResolvedValue(suspendedUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));
      tokenServiceMock.revokeAll.mockResolvedValue(undefined);

      const result = await service.updateRoles(suspendedUser.id, {
        roles: [UserRole.ADMIN],
      });

      expect(result.roles).toEqual([UserRole.ADMIN]);
      expect(tokenServiceMock.revokeAll).toHaveBeenCalledWith(suspendedUser.id);
    });

    it('deberia rechazar el cambio de roles si el usuario esta pendiente de aprobacion', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      userRepoMock.findOneBy.mockResolvedValue(pendingUser);

      await expect(
        service.updateRoles(pendingUser.id, { roles: [UserRole.PROFESSOR] }),
      ).rejects.toThrow(ConflictException);
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
      expect(tokenServiceMock.revokeAll).not.toHaveBeenCalled();
    });

    it('deberia fallar al cambiar roles si el usuario no existe', async () => {
      userRepoMock.findOneBy.mockResolvedValue(null);

      await expect(
        service.updateRoles('id-inexistente', { roles: [UserRole.PROFESSOR] }),
      ).rejects.toThrow(NotFoundException);
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(tokenServiceMock.revokeAll).not.toHaveBeenCalled();
    });
  });

  describe('reactivate', () => {
    it('deberia reactivar un usuario suspendido y guardar', async () => {
      const suspendedUser = makeSafeUser({ status: UserStatus.SUSPENDED });
      userRepoMock.findOneBy.mockResolvedValue(suspendedUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));

      const result = await service.reactivate(suspendedUser.id);

      expect(result.status).toBe(UserStatus.ACTIVE);
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
    });

    it('deberia rechazar la reactivacion si el usuario ya esta activo', async () => {
      const activeUser = makeSafeUser({ status: UserStatus.ACTIVE });
      userRepoMock.findOneBy.mockResolvedValue(activeUser);

      await expect(service.reactivate(activeUser.id)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
    });

    it('deberia rechazar la reactivacion si el usuario esta pendiente de aprobacion', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      userRepoMock.findOneBy.mockResolvedValue(pendingUser);

      await expect(service.reactivate(pendingUser.id)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
    });

    it('deberia fallar al reactivar si el usuario no existe', async () => {
      userRepoMock.findOneBy.mockResolvedValue(null);

      await expect(service.reactivate('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
    });
  });

  describe('suspend', () => {
    it('deberia suspender un usuario activo, guardar y revocar sus sesiones', async () => {
      const activeUser = makeSafeUser({ status: UserStatus.ACTIVE });
      userRepoMock.findOneBy.mockResolvedValue(activeUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));
      tokenServiceMock.revokeAll.mockResolvedValue(undefined);

      const result = await service.suspend(activeUser.id);

      expect(result.status).toBe(UserStatus.SUSPENDED);
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
      expect(tokenServiceMock.revokeAll).toHaveBeenCalledWith(activeUser.id);
    });

    it('deberia suspender un usuario pendiente de aprobacion, guardar y revocar sus sesiones', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      userRepoMock.findOneBy.mockResolvedValue(pendingUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));
      tokenServiceMock.revokeAll.mockResolvedValue(undefined);

      const result = await service.suspend(pendingUser.id);

      expect(result.status).toBe(UserStatus.SUSPENDED);
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
      expect(tokenServiceMock.revokeAll).toHaveBeenCalledWith(pendingUser.id);
    });

    it('deberia rechazar la suspension si el usuario ya esta suspendido', async () => {
      const suspendedUser = makeSafeUser({ status: UserStatus.SUSPENDED });
      userRepoMock.findOneBy.mockResolvedValue(suspendedUser);

      await expect(service.suspend(suspendedUser.id)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(tokenServiceMock.revokeAll).not.toHaveBeenCalled();
    });

    it('deberia fallar al suspender si el usuario no existe', async () => {
      userRepoMock.findOneBy.mockResolvedValue(null);

      await expect(service.suspend('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(tokenServiceMock.revokeAll).not.toHaveBeenCalled();
    });
  });
});
