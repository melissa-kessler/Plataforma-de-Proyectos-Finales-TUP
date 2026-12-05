import { ConflictException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { PasswordHasher } from '@nestjs/authentication';
import { CredentialsService } from './credentials.service';
import { UsersService } from '../users/users.service';
import {
  type SafeUser,
  User,
  UserRole,
  UserStatus,
} from '../users/entities/user.entity';
import type { SignUpDto } from './dto/sign-up.dto';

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

describe('CredentialsService', () => {
  let service: CredentialsService;

  const usersServiceMock = {
    create: jest.fn(),
    findCredentials: jest.fn(),
    updatePassword: jest.fn(),
  };

  const passwordHasherMock = {
    hash: jest.fn(),
    verify: jest.fn(),
    needsRehash: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CredentialsService,
        {
          provide: UsersService,
          useValue: usersServiceMock,
        },
        {
          provide: PasswordHasher,
          useValue: passwordHasherMock,
        },
      ],
    }).compile();

    service = module.get<CredentialsService>(CredentialsService);
  });

  describe('register', () => {
    it('deberia hashear la contraseña y crear el usuario con el hash', async () => {
      const dto: SignUpDto = {
        firstName: 'Nuevo',
        lastName: 'Alumno',
        email: 'nuevo@utn.edu.ar',
        password: 'Password123!',
      };
      const createdUser = makeSafeUser({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        status: UserStatus.PENDING,
      });

      passwordHasherMock.hash.mockResolvedValue('hashed-password');
      usersServiceMock.create.mockResolvedValue(createdUser);

      const result = await service.register(dto);

      expect(passwordHasherMock.hash).toHaveBeenCalledWith(dto.password);
      expect(usersServiceMock.create).toHaveBeenCalledWith({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        password: 'hashed-password',
      });
      expect(result).toEqual(createdUser);
    });

    it('deberia propagar el error si falla la creacion del usuario', async () => {
      const dto: SignUpDto = {
        firstName: 'Nuevo',
        lastName: 'Alumno',
        email: 'duplicado@utn.edu.ar',
        password: 'Password123!',
      };

      passwordHasherMock.hash.mockResolvedValue('hashed-password');
      usersServiceMock.create.mockRejectedValue(
        new ConflictException('Email duplicado'),
      );

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
      expect(passwordHasherMock.hash).toHaveBeenCalledWith(dto.password);
      expect(usersServiceMock.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('verify', () => {
    it('deberia devolver el usuario sin contraseña y sin rehashear si las credenciales son validas y el hash esta vigente', async () => {
      const user = makeUserEntity({ status: UserStatus.ACTIVE });
      usersServiceMock.findCredentials.mockResolvedValue(user);
      passwordHasherMock.verify.mockResolvedValue(true);
      passwordHasherMock.needsRehash.mockReturnValue(false);

      const result = await service.verify(user.email, 'Password123!');

      expect(usersServiceMock.findCredentials).toHaveBeenCalledWith(user.email);
      expect(passwordHasherMock.verify).toHaveBeenCalledWith(
        'Password123!',
        user.password,
      );
      expect(passwordHasherMock.needsRehash).toHaveBeenCalledWith(
        user.password,
      );
      expect(passwordHasherMock.hash).not.toHaveBeenCalled();
      expect(usersServiceMock.updatePassword).not.toHaveBeenCalled();
      expect(result).toEqual(makeSafeUser());
      expect(result).not.toHaveProperty('password');
    });

    it('deberia rehashear y actualizar la contraseña si el usuario esta activo y el hash quedo desactualizado', async () => {
      const user = makeUserEntity({ status: UserStatus.ACTIVE });
      usersServiceMock.findCredentials.mockResolvedValue(user);
      passwordHasherMock.verify.mockResolvedValue(true);
      passwordHasherMock.needsRehash.mockReturnValue(true);
      passwordHasherMock.hash.mockResolvedValue('new-hashed-password');
      usersServiceMock.updatePassword.mockResolvedValue(undefined);

      const result = await service.verify(user.email, 'Password123!');

      expect(passwordHasherMock.needsRehash).toHaveBeenCalledWith(
        user.password,
      );
      expect(passwordHasherMock.hash).toHaveBeenCalledWith('Password123!');
      expect(usersServiceMock.updatePassword).toHaveBeenCalledWith(
        user.id,
        'new-hashed-password',
      );
      expect(result).toEqual(makeSafeUser());
      expect(result).not.toHaveProperty('password');
    });

    it('deberia devolver el usuario sin contraseña y sin rehashear si la cuenta esta pendiente de aprobacion', async () => {
      const user = makeUserEntity({ status: UserStatus.PENDING });
      usersServiceMock.findCredentials.mockResolvedValue(user);
      passwordHasherMock.verify.mockResolvedValue(true);
      passwordHasherMock.needsRehash.mockReturnValue(true);

      const result = await service.verify(user.email, 'Password123!');

      expect(passwordHasherMock.needsRehash).not.toHaveBeenCalled();
      expect(passwordHasherMock.hash).not.toHaveBeenCalled();
      expect(usersServiceMock.updatePassword).not.toHaveBeenCalled();
      expect(result).toEqual(makeSafeUser({ status: UserStatus.PENDING }));
      expect(result).not.toHaveProperty('password');
    });

    it('deberia devolver el usuario sin contraseña y sin rehashear si la cuenta esta suspendida', async () => {
      const user = makeUserEntity({ status: UserStatus.SUSPENDED });
      usersServiceMock.findCredentials.mockResolvedValue(user);
      passwordHasherMock.verify.mockResolvedValue(true);
      passwordHasherMock.needsRehash.mockReturnValue(true);

      const result = await service.verify(user.email, 'Password123!');

      expect(passwordHasherMock.needsRehash).not.toHaveBeenCalled();
      expect(passwordHasherMock.hash).not.toHaveBeenCalled();
      expect(usersServiceMock.updatePassword).not.toHaveBeenCalled();
      expect(result).toEqual(makeSafeUser({ status: UserStatus.SUSPENDED }));
      expect(result).not.toHaveProperty('password');
    });

    it('deberia ejecutar la verificacion y rechazar el acceso si el usuario no existe', async () => {
      usersServiceMock.findCredentials.mockResolvedValue(null);
      passwordHasherMock.verify.mockResolvedValue(false);

      const result = await service.verify(
        'inexistente@utn.edu.ar',
        'Password123!',
      );

      expect(passwordHasherMock.verify).toHaveBeenCalledWith(
        'Password123!',
        undefined,
      );
      expect(passwordHasherMock.needsRehash).not.toHaveBeenCalled();
      expect(usersServiceMock.updatePassword).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('deberia rechazar el acceso si la contraseña no coincide', async () => {
      const user = makeUserEntity({ status: UserStatus.ACTIVE });
      usersServiceMock.findCredentials.mockResolvedValue(user);
      passwordHasherMock.verify.mockResolvedValue(false);

      const result = await service.verify(user.email, 'WrongPassword!');

      expect(passwordHasherMock.verify).toHaveBeenCalledWith(
        'WrongPassword!',
        user.password,
      );
      expect(passwordHasherMock.needsRehash).not.toHaveBeenCalled();
      expect(passwordHasherMock.hash).not.toHaveBeenCalled();
      expect(usersServiceMock.updatePassword).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('deberia rechazar el acceso si el usuario no tiene contraseña registrada', async () => {
      const user = makeUserEntity({ password: '' });
      usersServiceMock.findCredentials.mockResolvedValue(user);
      passwordHasherMock.verify.mockResolvedValue(true);

      const result = await service.verify(user.email, 'Password123!');

      expect(passwordHasherMock.needsRehash).not.toHaveBeenCalled();
      expect(passwordHasherMock.hash).not.toHaveBeenCalled();
      expect(usersServiceMock.updatePassword).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });
});
