import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { TokenService } from '@nestjs/authentication';
import { ArrayContains } from 'typeorm';
import { UsersService } from './users.service';
import {
  type PublicStudent,
  type SafeUser,
  User,
  UserRole,
  UserStatus,
} from './entities/user.entity';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ProfilesService } from '../profiles/profiles.service';
import type { Profile } from '../profiles/entities/profile.entity';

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

const makePagination = (page = 1, limit = 10): PaginationDto =>
  Object.assign(new PaginationDto(), { page, limit });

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
    addSelect: jest.fn(),
    where: jest.fn(),
    getOne: jest.fn(),
  };

  const userRepoMock = {
    existsBy: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    findAndCount: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const tokenServiceMock = {
    revokeAll: jest.fn(),
  };

  const profilesServiceMock = {
    createDefault: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    userRepoMock.createQueryBuilder.mockReturnValue(queryBuilderMock);
    queryBuilderMock.addSelect.mockReturnThis();
    queryBuilderMock.where.mockReturnThis();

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
          provide: ProfilesService,
          useValue: profilesServiceMock,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  describe('create', () => {
    it('deberia crear un usuario normalizando el email y sin exponer la contraseña', async () => {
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
        password: dto.password,
        status: UserStatus.PENDING,
      });

      userRepoMock.existsBy.mockResolvedValue(false);
      userRepoMock.create.mockReturnValue(createdEntity);
      userRepoMock.save.mockResolvedValue(createdEntity);

      const result = await service.create(dto);

      expect(userRepoMock.existsBy).toHaveBeenCalledWith({
        email: 'nuevo@utn.edu.ar',
      });
      expect(userRepoMock.create).toHaveBeenCalledWith({
        ...dto,
        email: 'nuevo@utn.edu.ar',
      });
      expect(userRepoMock.save).toHaveBeenCalledWith(createdEntity);
      expect(result).toEqual({
        id: createdEntity.id,
        firstName: createdEntity.firstName,
        lastName: createdEntity.lastName,
        email: 'nuevo@utn.edu.ar',
        roles: createdEntity.roles,
        status: createdEntity.status,
        createdAt: createdEntity.createdAt,
        updatedAt: createdEntity.updatedAt,
      });
      expect(result).not.toHaveProperty('password');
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
      expect(userRepoMock.create).not.toHaveBeenCalled();
      expect(userRepoMock.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('deberia devolver los usuarios y la metadata de paginacion', async () => {
      const user = makeSafeUser();
      const pagination = makePagination(2, 5);
      userRepoMock.findAndCount.mockResolvedValue([[user], 12]);

      const result = await service.findAll(pagination);

      expect(userRepoMock.findAndCount).toHaveBeenCalledWith({
        skip: 5,
        take: 5,
        order: { createdAt: 'DESC', id: 'ASC' },
      });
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
  });

  describe('findPending', () => {
    it('deberia devolver los usuarios pendientes y la metadata de paginacion', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      const pagination = makePagination(1, 10);
      userRepoMock.findAndCount.mockResolvedValue([[pendingUser], 1]);

      const result = await service.findPending(pagination);

      expect(userRepoMock.findAndCount).toHaveBeenCalledWith({
        where: { status: UserStatus.PENDING },
        skip: 0,
        take: 10,
        order: { createdAt: 'DESC', id: 'ASC' },
      });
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
  });

  describe('findPublicStudents', () => {
    it('deberia devolver los estudiantes activos con datos publicos y paginacion', async () => {
      const publicStudent: PublicStudent = {
        id: '06604ab8-e06b-4b22-a723-f47e2c67671f',
        firstName: 'Alumno',
        lastName: 'Prueba',
      };
      const pagination = makePagination(1, 10);
      userRepoMock.findAndCount.mockResolvedValue([[publicStudent], 1]);

      const result = await service.findPublicStudents(pagination);

      expect(userRepoMock.findAndCount).toHaveBeenCalledWith({
        where: {
          roles: ArrayContains([UserRole.STUDENT]),
          status: UserStatus.ACTIVE,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
        skip: 0,
        take: 10,
        order: { createdAt: 'DESC', id: 'ASC' },
      });
      expect(result.data).toEqual([publicStudent]);
      expect(result.meta).toEqual({
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      });
    });
  });

  describe('findPublicStudentById', () => {
    it('deberia devolver el estudiante publico si existe y esta activo', async () => {
      const publicStudent: PublicStudent = {
        id: '06604ab8-e06b-4b22-a723-f47e2c67671f',
        firstName: 'Alumno',
        lastName: 'Prueba',
      };
      userRepoMock.findOne.mockResolvedValue(publicStudent);

      const result = await service.findPublicStudentById(publicStudent.id);

      expect(userRepoMock.findOne).toHaveBeenCalledWith({
        where: {
          id: publicStudent.id,
          roles: ArrayContains([UserRole.STUDENT]),
          status: UserStatus.ACTIVE,
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      });
      expect(result).toEqual(publicStudent);
    });

    it('deberia fallar si el estudiante publico no existe', async () => {
      userRepoMock.findOne.mockResolvedValue(null);

      await expect(
        service.findPublicStudentById('id-inexistente'),
      ).rejects.toThrow(NotFoundException);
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
    it('deberia aprobar un usuario pendiente, activar su cuenta y crear un perfil publico si es estudiante', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      userRepoMock.findOneBy.mockResolvedValue(pendingUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));
      profilesServiceMock.createDefault.mockResolvedValue(undefined);

      const result = await service.approve(pendingUser.id);

      expect(result.status).toBe(UserStatus.ACTIVE);
      expect(result.roles).toEqual([UserRole.STUDENT]);
      expect(userRepoMock.save).toHaveBeenCalledTimes(1);
      expect(profilesServiceMock.createDefault).toHaveBeenCalledWith(
        pendingUser.id,
        true,
      );
    });

    it('deberia asignar los roles indicados y crear un perfil privado si no es estudiante', async () => {
      const pendingUser = makeSafeUser({ status: UserStatus.PENDING });
      userRepoMock.findOneBy.mockResolvedValue(pendingUser);
      userRepoMock.save.mockImplementation((u: SafeUser) => Promise.resolve(u));
      profilesServiceMock.createDefault.mockResolvedValue(undefined);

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
    });

    it('deberia rechazar la aprobacion si el usuario ya esta activo', async () => {
      const activeUser = makeSafeUser({ status: UserStatus.ACTIVE });
      userRepoMock.findOneBy.mockResolvedValue(activeUser);

      await expect(service.approve(activeUser.id)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
    });

    it('deberia rechazar la aprobacion si el usuario esta suspendido', async () => {
      const suspendedUser = makeSafeUser({ status: UserStatus.SUSPENDED });
      userRepoMock.findOneBy.mockResolvedValue(suspendedUser);

      await expect(service.approve(suspendedUser.id)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
    });

    it('deberia fallar al aprobar si el usuario no existe', async () => {
      userRepoMock.findOneBy.mockResolvedValue(null);

      await expect(service.approve('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
      expect(userRepoMock.save).not.toHaveBeenCalled();
      expect(profilesServiceMock.createDefault).not.toHaveBeenCalled();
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
