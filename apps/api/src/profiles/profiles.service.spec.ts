import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { ProfilesService } from './profiles.service';
import { Profile } from './entities/profile.entity';
import { type User, UserRole, UserStatus } from '../users/entities/user.entity';
import { FindProfilesQueryDto } from './dto/find-profiles-query.dto';
import { ProjectsService } from '../projects/projects.service';
import type { PublicProjectCard } from '../projects/types/public-project-card.type';

const makeProjectCard = (
  overrides: Partial<PublicProjectCard> = {},
): PublicProjectCard => ({
  id: 1,
  title: 'Sistema de turnos',
  description: 'Gestión de turnos médicos.',
  year: 2026,
  category: { id: 1, name: 'Web' },
  technologies: [{ id: 1, name: 'React' }],
  coverUrl: null,
  ...overrides,
});

const makeUser = (overrides: Partial<User> = {}): User =>
  ({
    id: '06604ab8-e06b-4b22-a723-f47e2c67671f',
    firstName: 'Alumno',
    lastName: 'Prueba',
    email: 'alumno@utn.edu.ar',
    roles: [UserRole.STUDENT],
    status: UserStatus.ACTIVE,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  }) as User;

const makeProfile = (overrides: Partial<Profile> = {}): Profile => {
  const user = overrides.user ?? makeUser();

  return {
    userId: user.id,
    isPublic: true,
    avatarUrl: null,
    position: null,
    publicEmail: null,
    bio: null,
    githubUrl: null,
    linkedinUrl: null,
    websiteUrl: null,
    skills: [],
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    user,
    ...overrides,
  } as Profile;
};

const makeQuery = (
  overrides: Partial<
    Pick<FindProfilesQueryDto, 'page' | 'limit' | 'search' | 'role'>
  > = {},
): FindProfilesQueryDto =>
  Object.assign(new FindProfilesQueryDto(), {
    page: 1,
    limit: 10,
    ...overrides,
  });

const makeQueryBuilderMock = () => ({
  insert: jest.fn().mockReturnThis(),
  into: jest.fn().mockReturnThis(),
  values: jest.fn().mockReturnThis(),
  orIgnore: jest.fn().mockReturnThis(),
  execute: jest.fn(),
  innerJoin: jest.fn().mockReturnThis(),
  addSelect: jest.fn().mockReturnThis(),
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  addOrderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getManyAndCount: jest.fn(),
});

type QueryBuilderMock = ReturnType<typeof makeQueryBuilderMock>;

const makeProfileRepoMock = (qb: QueryBuilderMock) => ({
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  createQueryBuilder: jest.fn().mockReturnValue(qb),
  query: jest.fn(),
});

type ProfileRepoMock = ReturnType<typeof makeProfileRepoMock>;

describe('ProfilesService', () => {
  let service: ProfilesService;
  let queryBuilderMock: QueryBuilderMock;
  let profileRepoMock: ProfileRepoMock;
  let projectsServiceMock: { findPublicApprovedByMemberId: jest.Mock };

  beforeEach(async () => {
    queryBuilderMock = makeQueryBuilderMock();
    profileRepoMock = makeProfileRepoMock(queryBuilderMock);
    projectsServiceMock = {
      findPublicApprovedByMemberId: jest.fn().mockResolvedValue([]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfilesService,
        {
          provide: getRepositoryToken(Profile),
          useValue: profileRepoMock,
        },
        {
          provide: ProjectsService,
          useValue: projectsServiceMock,
        },
      ],
    }).compile();

    service = module.get<ProfilesService>(ProfilesService);
  });

  describe('createDefault', () => {
    it('deberia insertar el perfil inicial ignorando duplicados', async () => {
      queryBuilderMock.execute.mockResolvedValue(undefined);

      await service.createDefault('user-1', true);

      expect(profileRepoMock.createQueryBuilder).toHaveBeenCalledTimes(1);
      expect(queryBuilderMock.insert).toHaveBeenCalledTimes(1);
      expect(queryBuilderMock.into).toHaveBeenCalledWith(Profile);
      expect(queryBuilderMock.values).toHaveBeenCalledWith({
        userId: 'user-1',
        isPublic: true,
      });
      expect(queryBuilderMock.orIgnore).toHaveBeenCalledTimes(1);
      expect(queryBuilderMock.execute).toHaveBeenCalledTimes(1);
    });
  });

  describe('findMine', () => {
    it('deberia devolver el perfil propio con isPublic y sin exponer datos privados de la cuenta', async () => {
      const project = makeProjectCard();
      const profile = makeProfile({
        isPublic: false,
        bio: 'Bio privada',
        publicEmail: 'contacto@utn.edu.ar',
        skills: ['React', 'TypeScript'],
      });
      profileRepoMock.findOne.mockResolvedValue(profile);
      projectsServiceMock.findPublicApprovedByMemberId.mockResolvedValue([
        project,
      ]);

      const result = await service.findMine(profile.userId);

      expect(profileRepoMock.findOne).toHaveBeenCalledWith({
        where: { userId: profile.userId },
        relations: { user: true },
      });
      expect(
        projectsServiceMock.findPublicApprovedByMemberId,
      ).toHaveBeenCalledWith(profile.userId);
      expect(result).toEqual({
        userId: profile.userId,
        firstName: profile.user.firstName,
        lastName: profile.user.lastName,
        roles: profile.user.roles,
        avatarUrl: null,
        position: null,
        publicEmail: 'contacto@utn.edu.ar',
        bio: 'Bio privada',
        githubUrl: null,
        linkedinUrl: null,
        websiteUrl: null,
        skills: ['React', 'TypeScript'],
        projects: [project],
        updatedAt: profile.updatedAt,
        isPublic: false,
      });
      expect(result).not.toHaveProperty('email');
      expect(result).not.toHaveProperty('status');
      expect(result).not.toHaveProperty('user');
    });

    it('deberia devolver una lista vacia de proyectos en el perfil propio cuando el usuario no tiene asignados', async () => {
      const profile = makeProfile();
      profileRepoMock.findOne.mockResolvedValue(profile);
      projectsServiceMock.findPublicApprovedByMemberId.mockResolvedValue([]);

      const result = await service.findMine(profile.userId);

      expect(result.projects).toEqual([]);
    });

    it('deberia fallar si el perfil no existe', async () => {
      profileRepoMock.findOne.mockResolvedValue(null);

      await expect(service.findMine('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
      expect(
        projectsServiceMock.findPublicApprovedByMemberId,
      ).not.toHaveBeenCalled();
    });
  });

  describe('updateMine', () => {
    it('deberia actualizar los campos enviados, normalizar publicEmail y devolver el perfil actualizado', async () => {
      const existing = makeProfile({
        linkedinUrl: 'https://linkedin.com/in/alumno',
      });
      profileRepoMock.findOneBy.mockResolvedValue(existing);
      profileRepoMock.save.mockImplementation((p: Profile) =>
        Promise.resolve(p),
      );
      profileRepoMock.findOne.mockResolvedValue(existing);

      const result = await service.updateMine(existing.userId, {
        isPublic: false,
        avatarUrl: 'https://example.com/avatar.png',
        bio: 'Estudiante de programacion',
        position: 'Desarrollador Fullstack',
        publicEmail: '  Contacto@UTN.edu.ar  ',
        githubUrl: 'https://github.com/alumno',
        websiteUrl: 'https://alumno.dev',
      });

      expect(profileRepoMock.findOneBy).toHaveBeenCalledWith({
        userId: existing.userId,
      });
      expect(profileRepoMock.save).toHaveBeenCalledWith(
        expect.objectContaining({
          isPublic: false,
          avatarUrl: 'https://example.com/avatar.png',
          bio: 'Estudiante de programacion',
          position: 'Desarrollador Fullstack',
          publicEmail: 'contacto@utn.edu.ar',
          githubUrl: 'https://github.com/alumno',
          linkedinUrl: 'https://linkedin.com/in/alumno',
          websiteUrl: 'https://alumno.dev',
        }),
      );
      expect(result.isPublic).toBe(false);
      expect(result.avatarUrl).toBe('https://example.com/avatar.png');
      expect(result.bio).toBe('Estudiante de programacion');
      expect(result.position).toBe('Desarrollador Fullstack');
      expect(result.publicEmail).toBe('contacto@utn.edu.ar');
      expect(result.linkedinUrl).toBe('https://linkedin.com/in/alumno');
    });

    it('deberia limpiar los campos opcionales enviados en null sin modificar los omitidos', async () => {
      const existing = makeProfile({
        bio: 'Bio anterior',
        position: 'Desarrollador Fullstack',
        publicEmail: 'contacto@utn.edu.ar',
        githubUrl: 'https://github.com/alumno',
        websiteUrl: 'https://alumno.dev',
      });
      profileRepoMock.findOneBy.mockResolvedValue(existing);
      profileRepoMock.save.mockImplementation((p: Profile) =>
        Promise.resolve(p),
      );
      profileRepoMock.findOne.mockResolvedValue(existing);

      const result = await service.updateMine(existing.userId, {
        bio: null,
        position: null,
        publicEmail: null,
        githubUrl: null,
      });

      expect(profileRepoMock.save).toHaveBeenCalledWith(
        expect.objectContaining({
          bio: null,
          position: null,
          publicEmail: null,
          githubUrl: null,
          websiteUrl: 'https://alumno.dev',
        }),
      );
      expect(result.bio).toBeNull();
      expect(result.position).toBeNull();
      expect(result.publicEmail).toBeNull();
      expect(result.githubUrl).toBeNull();
      expect(result.websiteUrl).toBe('https://alumno.dev');
    });

    it('deberia crear el perfil si el usuario todavia no tiene uno al actualizar', async () => {
      const created = makeProfile({ bio: null });
      profileRepoMock.findOneBy.mockResolvedValue(null);
      profileRepoMock.create.mockReturnValue(created);
      profileRepoMock.save.mockImplementation((p: Profile) =>
        Promise.resolve(p),
      );
      profileRepoMock.findOne.mockResolvedValue(created);

      const result = await service.updateMine(created.userId, {
        bio: 'Primera bio',
      });

      expect(profileRepoMock.create).toHaveBeenCalledWith({
        userId: created.userId,
      });
      expect(profileRepoMock.save).toHaveBeenCalledWith(
        expect.objectContaining({ bio: 'Primera bio' }),
      );
      expect(result.bio).toBe('Primera bio');
    });

    it('deberia limpiar espacios, descartar vacios y deduplicar skills sin distinguir mayusculas', async () => {
      const existing = makeProfile({ skills: ['Java'] });
      profileRepoMock.findOneBy.mockResolvedValue(existing);
      profileRepoMock.save.mockImplementation((p: Profile) =>
        Promise.resolve(p),
      );
      profileRepoMock.findOne.mockResolvedValue(existing);

      const result = await service.updateMine(existing.userId, {
        skills: [
          '  React  ',
          '',
          '   ',
          'react',
          'Node.js',
          'NODE.JS',
          'TypeScript',
        ],
      });

      expect(profileRepoMock.save).toHaveBeenCalledWith(
        expect.objectContaining({
          skills: ['React', 'Node.js', 'TypeScript'],
        }),
      );
      expect(result.skills).toEqual(['React', 'Node.js', 'TypeScript']);
    });

    it('deberia vaciar los skills cuando se envia un arreglo vacio', async () => {
      const existing = makeProfile({ skills: ['React', 'Node.js'] });
      profileRepoMock.findOneBy.mockResolvedValue(existing);
      profileRepoMock.save.mockImplementation((p: Profile) =>
        Promise.resolve(p),
      );
      profileRepoMock.findOne.mockResolvedValue(existing);

      const result = await service.updateMine(existing.userId, {
        skills: [],
      });

      expect(profileRepoMock.save).toHaveBeenCalledWith(
        expect.objectContaining({ skills: [] }),
      );
      expect(result.skills).toEqual([]);
    });

    it('deberia preservar los skills existentes cuando no se envian en la actualizacion', async () => {
      const existing = makeProfile({ skills: ['React', 'PostgreSQL'] });
      profileRepoMock.findOneBy.mockResolvedValue(existing);
      profileRepoMock.save.mockImplementation((p: Profile) =>
        Promise.resolve(p),
      );
      profileRepoMock.findOne.mockResolvedValue(existing);

      const result = await service.updateMine(existing.userId, {
        bio: 'Nueva bio',
      });

      expect(profileRepoMock.save).toHaveBeenCalledWith(
        expect.objectContaining({
          bio: 'Nueva bio',
          skills: ['React', 'PostgreSQL'],
        }),
      );
      expect(result.skills).toEqual(['React', 'PostgreSQL']);
    });

    it('deberia incluir los proyectos asignados vigentes luego de actualizar el perfil propio', async () => {
      const existing = makeProfile();
      const project = makeProjectCard();
      profileRepoMock.findOneBy.mockResolvedValue(existing);
      profileRepoMock.save.mockImplementation((p: Profile) =>
        Promise.resolve(p),
      );
      profileRepoMock.findOne.mockResolvedValue(existing);
      projectsServiceMock.findPublicApprovedByMemberId.mockResolvedValue([
        project,
      ]);

      const result = await service.updateMine(existing.userId, {
        bio: 'Bio actualizada',
      });

      expect(result.projects).toEqual([project]);
    });
  });

  describe('findPublic', () => {
    it('deberia devolver los perfiles publicos de usuarios activos y la metadata de paginacion', async () => {
      const profile = makeProfile({ bio: 'Bio publica' });
      const query = makeQuery({ page: 2, limit: 5 });
      queryBuilderMock.getManyAndCount.mockResolvedValue([[profile], 12]);

      const result = await service.findPublic(query);

      expect(profileRepoMock.createQueryBuilder).toHaveBeenCalledWith(
        'profile',
      );
      expect(queryBuilderMock.innerJoin).toHaveBeenCalledWith(
        'profile.user',
        'user',
      );
      expect(queryBuilderMock.addSelect).toHaveBeenCalledWith([
        'user.id',
        'user.firstName',
        'user.lastName',
        'user.roles',
      ]);
      expect(queryBuilderMock.where).toHaveBeenCalledWith(
        'profile.isPublic = :isPublic',
        { isPublic: true },
      );
      expect(queryBuilderMock.andWhere).toHaveBeenCalledTimes(1);
      expect(queryBuilderMock.andWhere).toHaveBeenCalledWith(
        'user.status = :status',
        { status: UserStatus.ACTIVE },
      );
      expect(queryBuilderMock.orderBy).toHaveBeenCalledWith(
        'user.lastName',
        'ASC',
      );
      expect(queryBuilderMock.addOrderBy).toHaveBeenNthCalledWith(
        1,
        'user.firstName',
        'ASC',
      );
      expect(queryBuilderMock.addOrderBy).toHaveBeenNthCalledWith(
        2,
        'profile.userId',
        'ASC',
      );
      expect(queryBuilderMock.skip).toHaveBeenCalledWith(5);
      expect(queryBuilderMock.take).toHaveBeenCalledWith(5);
      expect(result.data).toEqual([
        {
          userId: profile.userId,
          firstName: profile.user.firstName,
          lastName: profile.user.lastName,
          roles: profile.user.roles,
          avatarUrl: null,
          position: null,
          publicEmail: null,
          bio: 'Bio publica',
          githubUrl: null,
          linkedinUrl: null,
          websiteUrl: null,
          skills: [],
          updatedAt: profile.updatedAt,
        },
      ]);
      expect(result.data[0]).not.toHaveProperty('isPublic');
      expect(result.data[0]).not.toHaveProperty('email');
      expect(result.data[0]).not.toHaveProperty('user');
      expect(result.meta).toEqual({
        total: 12,
        page: 2,
        limit: 5,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      });
      expect(
        projectsServiceMock.findPublicApprovedByMemberId,
      ).not.toHaveBeenCalled();
    });

    it('deberia aplicar el filtro de busqueda normalizado cuando se envia search', async () => {
      const profile = makeProfile();
      const query = makeQuery({ search: '  Alumno Prueba  ' });
      queryBuilderMock.getManyAndCount.mockResolvedValue([[profile], 1]);

      await service.findPublic(query);

      expect(queryBuilderMock.andWhere).toHaveBeenCalledTimes(2);
      expect(queryBuilderMock.andWhere).toHaveBeenNthCalledWith(
        2,
        `(user.firstName ILIKE :search OR user.lastName ILIKE :search OR (user.firstName || ' ' || user.lastName) ILIKE :search OR profile.position ILIKE :search)`,
        { search: '%Alumno Prueba%' },
      );
    });

    it('deberia ignorar el filtro search si solo contiene espacios', async () => {
      const query = makeQuery({ search: '   ' });
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findPublic(query);

      expect(queryBuilderMock.andWhere).toHaveBeenCalledTimes(1);
    });

    it('deberia filtrar por rol cuando se especifica', async () => {
      const query = makeQuery({ role: UserRole.PROFESSOR });
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findPublic(query);

      expect(queryBuilderMock.andWhere).toHaveBeenNthCalledWith(
        2,
        ':role = ANY(user.roles)',
        { role: UserRole.PROFESSOR },
      );
    });

    it('deberia filtrar por habilidades normalizadas cuando se especifican', async () => {
      const query = Object.assign(makeQuery(), {
        skills: ['TypeScript', 'REACT'],
      });
      queryBuilderMock.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findPublic(query);

      expect(queryBuilderMock.andWhere).toHaveBeenNthCalledWith(
        2,
        'ARRAY(SELECT LOWER(s) FROM unnest(profile.skills) AS s) @> :skills::text[]',
        { skills: ['typescript', 'react'] },
      );
    });
  });

  describe('findPublicByUserId', () => {
    it('deberia devolver el perfil publico junto con sus proyectos publicos aprobados', async () => {
      const project = makeProjectCard();
      const profile = makeProfile({
        bio: 'Bio publica',
        skills: ['TypeScript', 'NestJS'],
      });
      profileRepoMock.findOne.mockResolvedValue(profile);
      projectsServiceMock.findPublicApprovedByMemberId.mockResolvedValue([
        project,
      ]);

      const result = await service.findPublicByUserId(profile.userId);

      expect(profileRepoMock.findOne).toHaveBeenCalledWith({
        where: {
          userId: profile.userId,
          isPublic: true,
          user: { status: UserStatus.ACTIVE },
        },
        relations: { user: true },
      });
      expect(
        projectsServiceMock.findPublicApprovedByMemberId,
      ).toHaveBeenCalledWith(profile.userId);
      expect(result).toEqual({
        userId: profile.userId,
        firstName: profile.user.firstName,
        lastName: profile.user.lastName,
        roles: profile.user.roles,
        avatarUrl: null,
        position: null,
        publicEmail: null,
        bio: 'Bio publica',
        githubUrl: null,
        linkedinUrl: null,
        websiteUrl: null,
        skills: ['TypeScript', 'NestJS'],
        projects: [project],
        updatedAt: profile.updatedAt,
      });
      expect(result).not.toHaveProperty('isPublic');
      expect(result).not.toHaveProperty('email');
      expect(result).not.toHaveProperty('user');
    });

    it('deberia devolver proyectos vacios cuando el perfil publico no tiene proyectos aprobados', async () => {
      const profile = makeProfile();
      profileRepoMock.findOne.mockResolvedValue(profile);
      projectsServiceMock.findPublicApprovedByMemberId.mockResolvedValue([]);

      const result = await service.findPublicByUserId(profile.userId);

      expect(result.projects).toEqual([]);
    });

    it('deberia fallar si el perfil no existe o no es publico', async () => {
      profileRepoMock.findOne.mockResolvedValue(null);

      await expect(
        service.findPublicByUserId('id-inexistente'),
      ).rejects.toThrow(NotFoundException);
      expect(
        projectsServiceMock.findPublicApprovedByMemberId,
      ).not.toHaveBeenCalled();
    });
  });

  describe('findPublicSkills', () => {
    it('deberia listar las habilidades públicas de usuarios activos sin filtrar por rol', async () => {
      const skills = [{ name: 'Angular' }, { name: 'React' }];
      profileRepoMock.query.mockResolvedValue(skills);

      await expect(service.findPublicSkills()).resolves.toEqual(skills);
      expect(profileRepoMock.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE p.is_public = true'),
        [UserStatus.ACTIVE],
      );
      expect(profileRepoMock.query.mock.calls[0][0]).not.toContain(
        'AND $2 = ANY(u.roles)',
      );
    });

    it('deberia agregar el filtro de rol cuando se especifica', async () => {
      profileRepoMock.query.mockResolvedValue([{ name: 'React' }]);

      await expect(
        service.findPublicSkills(UserRole.STUDENT),
      ).resolves.toEqual([{ name: 'React' }]);
      expect(profileRepoMock.query).toHaveBeenCalledWith(
        expect.stringContaining('AND $2 = ANY(u.roles)'),
        [UserStatus.ACTIVE, UserRole.STUDENT],
      );
    });
  });
});
