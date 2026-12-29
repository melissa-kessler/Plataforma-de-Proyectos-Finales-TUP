import { Test, type TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { SearchUsersDto } from './dto/search-users.dto';
import { UserRole, UserStatus, type SafeUser } from './entities/user.entity';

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

describe('UsersController', () => {
  let controller: UsersController;

  const usersServiceMock = {
    createByAdmin: jest.fn(),
    findPublicStudents: jest.fn(),
    findPublicStudentById: jest.fn(),
    findAll: jest.fn(),
    findPending: jest.fn(),
    findOneWithProfile: jest.fn(),
    update: jest.fn(),
    updateRoles: jest.fn(),
    approve: jest.fn(),
    reject: jest.fn(),
    reactivate: jest.fn(),
    suspend: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersServiceMock,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('deberia delegar el alta administrativa de una cuenta al servicio', async () => {
    const dto = {
      firstName: 'Nuevo',
      lastName: 'Docente',
      email: 'docente@utn.edu.ar',
      roles: [UserRole.PROFESSOR],
    };
    const created = makeSafeUser({
      ...dto,
      status: UserStatus.ACTIVE,
    });
    const actor = makeSafeUser({ roles: [UserRole.ADMIN] });
    usersServiceMock.createByAdmin.mockResolvedValue(created);

    const result = await controller.create(dto, actor);

    expect(usersServiceMock.createByAdmin).toHaveBeenCalledWith(dto, actor);
    expect(result).toEqual(created);
  });

  it('deberia delegar el listado de usuarios con paginacion y busqueda', async () => {
    const query = Object.assign(new SearchUsersDto(), {
      page: 1,
      limit: 10,
      search: 'Perez Ana',
    });
    const expected = { data: [makeSafeUser()], meta: { total: 1 } };
    usersServiceMock.findAll.mockResolvedValue(expected);

    const result = await controller.findAll(query);

    expect(usersServiceMock.findAll).toHaveBeenCalledWith(query);
    expect(result).toEqual(expected);
  });

  it('deberia delegar el listado de solicitudes pendientes con paginacion y busqueda', async () => {
    const query = Object.assign(new SearchUsersDto(), {
      page: 1,
      limit: 10,
      search: 'alumno@utn',
    });
    const expected = {
      data: [makeSafeUser({ status: UserStatus.PENDING })],
      meta: { total: 1 },
    };
    usersServiceMock.findPending.mockResolvedValue(expected);

    const result = await controller.findPending(query);

    expect(usersServiceMock.findPending).toHaveBeenCalledWith(query);
    expect(result).toEqual(expected);
  });

  it('deberia delegar la actualizacion de roles al servicio', async () => {
    const dto = { roles: [UserRole.PROFESSOR] };
    const updated = makeSafeUser({ roles: [UserRole.PROFESSOR] });
    const actor = makeSafeUser({ roles: [UserRole.ADMIN] });
    usersServiceMock.updateRoles.mockResolvedValue(updated);

    const result = await controller.updateRoles(updated.id, dto, actor);

    expect(usersServiceMock.updateRoles).toHaveBeenCalledWith(
      updated.id,
      dto,
      actor,
    );
    expect(result).toEqual(updated);
  });

  it('deberia delegar la aprobacion de un usuario al servicio', async () => {
    const dto = { roles: [UserRole.STUDENT] };
    const approved = makeSafeUser({ status: UserStatus.ACTIVE });
    const actor = makeSafeUser({ roles: [UserRole.ADMIN] });
    usersServiceMock.approve.mockResolvedValue(approved);

    const result = await controller.approve(approved.id, dto, actor);

    expect(usersServiceMock.approve).toHaveBeenCalledWith(
      approved.id,
      dto,
      actor,
    );
    expect(result).toEqual(approved);
  });

  it('deberia delegar el rechazo de una solicitud pendiente al servicio', async () => {
    const actor = makeSafeUser({ roles: [UserRole.ADMIN] });
    usersServiceMock.reject.mockResolvedValue(undefined);

    await controller.reject('06604ab8-e06b-4b22-a723-f47e2c67671f', actor);

    expect(usersServiceMock.reject).toHaveBeenCalledWith(
      '06604ab8-e06b-4b22-a723-f47e2c67671f',
      actor,
    );
  });

  it('deberia delegar la reactivacion de una cuenta al servicio', async () => {
    const reactivated = makeSafeUser({ status: UserStatus.ACTIVE });
    const actor = makeSafeUser({ roles: [UserRole.ADMIN] });
    usersServiceMock.reactivate.mockResolvedValue(reactivated);

    const result = await controller.reactivate(reactivated.id, actor);

    expect(usersServiceMock.reactivate).toHaveBeenCalledWith(
      reactivated.id,
      actor,
    );
    expect(result).toEqual(reactivated);
  });

  it('deberia delegar la suspension de una cuenta al servicio', async () => {
    const suspended = makeSafeUser({ status: UserStatus.SUSPENDED });
    const actor = makeSafeUser({ roles: [UserRole.ADMIN] });
    usersServiceMock.suspend.mockResolvedValue(suspended);

    const result = await controller.suspend(suspended.id, actor);

    expect(usersServiceMock.suspend).toHaveBeenCalledWith(suspended.id, actor);
    expect(result).toEqual(suspended);
  });
});
