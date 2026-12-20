import { Test, type TestingModule } from '@nestjs/testing';
import {
  AuthenticationRegistry,
  type PasswordResetLink,
} from '@nestjs/authentication';
import { Mailer } from '@nestjs/mail';
import { PasswordResetMailer } from './password-reset.mailer';
import { PasswordResetMail } from './mails/password-reset.mail';
import { UsersService } from '../users/users.service';
import { User, UserRole, UserStatus } from '../users/entities/user.entity';

const makeUserEntity = (overrides: Partial<User> = {}): User =>
  ({
    id: '06604ab8-e06b-4b22-a723-f47e2c67671f',
    firstName: 'Alumno',
    lastName: 'Prueba',
    email: 'alumno@utn.edu.ar',
    password: 'hashed-password',
    roles: [UserRole.STUDENT],
    status: UserStatus.ACTIVE,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  }) as User;

describe('PasswordResetMailer', () => {
  let handler: PasswordResetMailer;

  const usersServiceMock = {
    findCredentials: jest.fn(),
    updatePassword: jest.fn(),
  };

  const mailerMock = {
    send: jest.fn(),
  };

  const registryMock = {
    registerHandler: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PasswordResetMailer,
        { provide: UsersService, useValue: usersServiceMock },
        { provide: Mailer, useValue: mailerMock },
        { provide: AuthenticationRegistry, useValue: registryMock },
      ],
    }).compile();

    handler = module.get<PasswordResetMailer>(PasswordResetMailer);
  });

  it('deberia registrarse como manejador de recuperacion de contraseña al inicializarse', () => {
    expect(registryMock.registerHandler).toHaveBeenCalledWith(
      'passwordReset',
      handler,
    );
  });

  describe('findUser', () => {
    it('deberia devolver las credenciales de la cuenta si el usuario existe y esta activo', async () => {
      const user = makeUserEntity({ status: UserStatus.ACTIVE });
      usersServiceMock.findCredentials.mockResolvedValue(user);

      const result = await handler.findUser(user.email);

      expect(usersServiceMock.findCredentials).toHaveBeenCalledWith(user.email);
      expect(result).toEqual({
        id: user.id,
        email: user.email,
        passwordHash: user.password,
      });
    });

    it('deberia no devolver la cuenta si el usuario no existe', async () => {
      usersServiceMock.findCredentials.mockResolvedValue(null);

      const result = await handler.findUser('inexistente@utn.edu.ar');

      expect(result).toBeNull();
    });

    it('deberia no devolver la cuenta si esta pendiente de aprobacion', async () => {
      const user = makeUserEntity({ status: UserStatus.PENDING });
      usersServiceMock.findCredentials.mockResolvedValue(user);

      const result = await handler.findUser(user.email);

      expect(result).toBeNull();
    });

    it('deberia no devolver la cuenta si esta suspendida', async () => {
      const user = makeUserEntity({ status: UserStatus.SUSPENDED });
      usersServiceMock.findCredentials.mockResolvedValue(user);

      const result = await handler.findUser(user.email);

      expect(result).toBeNull();
    });
  });

  describe('send', () => {
    it('deberia enviar el correo de recuperacion con el enlace generado', async () => {
      const link: PasswordResetLink = {
        userId: '06604ab8-e06b-4b22-a723-f47e2c67671f',
        email: 'alumno@utn.edu.ar',
        url: 'http://localhost:3000/restablecer-contrasena?token=abc123',
        expiresAt: new Date('2026-01-01T01:00:00.000Z'),
      };
      mailerMock.send.mockResolvedValue(undefined);

      await handler.send(link);

      expect(mailerMock.send).toHaveBeenCalledWith(PasswordResetMail, {
        to: link.email,
        data: link,
      });
    });
  });

  describe('updatePassword', () => {
    it('deberia actualizar la contraseña del usuario', async () => {
      usersServiceMock.updatePassword.mockResolvedValue(undefined);

      await handler.updatePassword('user-1', 'new-hashed-password');

      expect(usersServiceMock.updatePassword).toHaveBeenCalledWith(
        'user-1',
        'new-hashed-password',
      );
    });
  });
});
