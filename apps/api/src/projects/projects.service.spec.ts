import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { In } from 'typeorm';
import { paginate } from '../common/pagination';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';
import { Project } from './entities/project.entity';
import { ProjectsService } from './projects.service';

jest.mock('../common/pagination', () => ({
  paginate: jest.fn((data, total) => ({ data, total })),
}));

const RELATIONS = { category: true, technologies: true, multimedia: true };

const buildProject = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  title: 'Proyecto',
  description: 'Descripción',
  year: 2025,
  demoUrl: 'https://demo.test',
  repositoryUrl: 'https://repo.test',
  category: { id: 10, name: 'Web', extra: 'x' },
  technologies: [
    { id: 2, name: 'TypeScript' },
    { id: 1, name: 'Angular' },
  ],
  multimedia: [
    { url: 'segunda.png', displayOrder: 2 },
    { url: 'portada.png', displayOrder: 1 },
  ],
  ...overrides,
});

const expectedCard = {
  id: 1,
  title: 'Proyecto',
  description: 'Descripción',
  year: 2025,
  category: { id: 10, name: 'Web' },
  technologies: [
    { id: 1, name: 'Angular' },
    { id: 2, name: 'TypeScript' },
  ],
  coverUrl: 'portada.png',
};

const createQueryBuilderMock = () => {
  const qb: Record<string, jest.Mock> = {};
  [
    'innerJoin',
    'innerJoinAndSelect',
    'leftJoinAndSelect',
    'select',
    'where',
    'andWhere',
    'groupBy',
    'addGroupBy',
    'orderBy',
    'addOrderBy',
    'skip',
    'take',
  ].forEach((method) => {
    qb[method] = jest.fn(() => qb);
  });
  qb.getMany = jest.fn().mockResolvedValue([]);
  qb.getManyAndCount = jest.fn().mockResolvedValue([[], 0]);
  qb.getRawMany = jest.fn().mockResolvedValue([]);
  return qb;
};

describe('ProjectsService', () => {
  let service: ProjectsService;
  let qb: ReturnType<typeof createQueryBuilderMock>;
  let repository: {
    createQueryBuilder: jest.Mock;
    find: jest.Mock;
    findOne: jest.Mock;
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    qb = createQueryBuilderMock();
    repository = {
      createQueryBuilder: jest.fn(() => qb),
      find: jest.fn(),
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: getRepositoryToken(Project), useValue: repository },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findPublicApproved', () => {
    const query = (extra: Record<string, unknown> = {}) =>
      ({ skip: 0, take: 10, ...extra }) as any;

    it('debería filtrar solo proyectos públicos y aprobados', async () => {
      await service.findPublicApproved(query());

      expect(qb.where).toHaveBeenCalledWith('status.name = :approved', {
        approved: PublicationStatusName.APPROVED,
      });
      expect(qb.andWhere).toHaveBeenCalledWith('project.isPublic = true');
      expect(qb.andWhere).toHaveBeenCalledTimes(1);
    });

    it('debería aplicar paginación y ordenamiento', async () => {
      await service.findPublicApproved(query({ skip: 20, take: 5 }));

      expect(qb.orderBy).toHaveBeenCalledWith('project.year', 'DESC');
      expect(qb.addOrderBy).toHaveBeenCalledWith('project.id', 'DESC');
      expect(qb.skip).toHaveBeenCalledWith(20);
      expect(qb.take).toHaveBeenCalledWith(5);
    });

    it('no debería consultar relaciones cuando no hay coincidencias', async () => {
      const dto = query();

      const result = await service.findPublicApproved(dto);

      expect(repository.find).not.toHaveBeenCalled();
      expect(paginate).toHaveBeenCalledWith([], 0, dto);
      expect(result).toEqual({ data: [], total: 0 });
    });

    it('debería devolver tarjetas conservando el orden de las coincidencias', async () => {
      qb.getManyAndCount.mockResolvedValue([[{ id: 2 }, { id: 1 }], 2]);
      repository.find.mockResolvedValue([
        buildProject({ id: 1 }),
        buildProject({ id: 2 }),
      ]);

      const result = await service.findPublicApproved(query());

      expect(repository.find).toHaveBeenCalledWith({
        where: { id: In([2, 1]) },
        relations: RELATIONS,
      });
      expect(result).toEqual({
        data: [
          { ...expectedCard, id: 2 },
          { ...expectedCard, id: 1 },
        ],
        total: 2,
      });
    });

    it('debería omitir coincidencias que ya no existen', async () => {
      qb.getManyAndCount.mockResolvedValue([[{ id: 1 }, { id: 99 }], 2]);
      repository.find.mockResolvedValue([buildProject()]);

      const dto = query();
      await service.findPublicApproved(dto);

      expect(paginate).toHaveBeenCalledWith([expectedCard], 2, dto);
    });

    it('debería filtrar por años, tecnologías y categorías', async () => {
      await service.findPublicApproved(
        query({ years: [2024], technologyIds: [1, 2], categoryIds: [3] }),
      );

      expect(qb.andWhere).toHaveBeenCalledWith('project.year IN (:...years)', {
        years: [2024],
      });
      expect(qb.andWhere).toHaveBeenCalledWith(
        expect.stringContaining('project_technologies'),
        { technologyIds: [1, 2] },
      );
      expect(qb.andWhere).toHaveBeenCalledWith(
        'project.category IN (:...categoryIds)',
        { categoryIds: [3] },
      );
    });

    it('debería ignorar filtros vacíos', async () => {
      await service.findPublicApproved(
        query({ years: [], technologyIds: [], categoryIds: [], search: '   ' }),
      );

      expect(qb.andWhere).toHaveBeenCalledTimes(1);
    });

    it('debería agregar una condición por palabra, hasta 5', async () => {
      await service.findPublicApproved(
        query({ search: '  uno dos tres cuatro cinco seis ' }),
      );

      // 1 de isPublic + 5 palabras
      expect(qb.andWhere).toHaveBeenCalledTimes(6);
      expect(qb.andWhere).toHaveBeenCalledWith(
        '(project.title ILIKE :w0 OR project.description ILIKE :w0)',
        { w0: '%uno%' },
      );
      expect(qb.andWhere).toHaveBeenLastCalledWith(
        '(project.title ILIKE :w4 OR project.description ILIKE :w4)',
        { w4: '%cinco%' },
      );
    });

    it('debería escapar comodines de LIKE', async () => {
      await service.findPublicApproved(query({ search: '50%_a\\b' }));

      expect(qb.andWhere).toHaveBeenLastCalledWith(expect.any(String), {
        w0: '%50\\%\\_a\\\\b%',
      });
    });
  });

  describe('findPublicById', () => {
    it('debería devolver el detalle del proyecto con medios ordenados', async () => {
      repository.findOne.mockResolvedValue(
        buildProject({
          members: [
            {
              id: 'user-1',
              firstName: 'Ana',
              lastName: 'Pérez',
              profile: { isPublic: true },
            },
            {
              id: 'user-2',
              firstName: 'Luis',
              lastName: 'Gómez',
              profile: null,
            },
          ],
          reviewer: { firstName: 'María', lastName: 'López' },
        }),
      );

      const result = await service.findPublicById(1);

      expect(repository.findOne).toHaveBeenCalledWith({
        where: {
          id: 1,
          isPublic: true,
          publicationStatus: { name: PublicationStatusName.APPROVED },
        },
        relations: {
          ...RELATIONS,
          reviewer: true,
          members: { profile: true },
        },
      });
      expect(result).toEqual({
        ...expectedCard,
        demoUrl: 'https://demo.test',
        repositoryUrl: 'https://repo.test',
        media: [{ url: 'portada.png' }, { url: 'segunda.png' }],
        members: [
          {
            userId: 'user-1',
            firstName: 'Ana',
            lastName: 'Pérez',
            profileIsPublic: true,
          },
          {
            userId: 'user-2',
            firstName: 'Luis',
            lastName: 'Gómez',
            profileIsPublic: false,
          },
        ],
        reviewer: { firstName: 'María', lastName: 'López' },
      });
    });

    it('debería lanzar NotFoundException cuando el proyecto no existe', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findPublicById(99)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findLatestPublicApproved', () => {
    it('debería devolver 3 tarjetas por defecto, las más nuevas primero', async () => {
      qb.getMany.mockResolvedValue([buildProject()]);

      const result = await service.findLatestPublicApproved();

      expect(qb.orderBy).toHaveBeenCalledWith('project.createdAt', 'DESC');
      expect(qb.take).toHaveBeenCalledWith(3);
      expect(result).toEqual([expectedCard]);
    });

    it('debería respetar un límite personalizado', async () => {
      await service.findLatestPublicApproved(6);

      expect(qb.take).toHaveBeenCalledWith(6);
    });

    it('debería usar null cuando no hay categoría ni multimedia', async () => {
      qb.getMany.mockResolvedValue([
        buildProject({ category: null, multimedia: [] }),
      ]);

      const [card] = await service.findLatestPublicApproved();

      expect(card.category).toBeNull();
      expect(card.coverUrl).toBeNull();
    });
  });

  describe('findPublicApprovedByMemberId', () => {
    it('debería filtrar proyectos públicos aprobados donde el usuario es miembro sin seleccionar otros integrantes', async () => {
      qb.getMany.mockResolvedValue([buildProject()]);

      const result = await service.findPublicApprovedByMemberId('user-1');

      expect(qb.innerJoin).toHaveBeenCalledWith(
        'project.members',
        'member',
        'member.id = :userId',
        { userId: 'user-1' },
      );
      expect(qb.innerJoin).toHaveBeenCalledWith(
        'project.publicationStatus',
        'status',
      );
      expect(qb.innerJoinAndSelect).not.toHaveBeenCalled();
      expect(qb.where).toHaveBeenCalledWith('status.name = :approved', {
        approved: PublicationStatusName.APPROVED,
      });
      expect(qb.andWhere).toHaveBeenCalledWith('project.isPublic = true');
      expect(qb.orderBy).toHaveBeenCalledWith('project.year', 'DESC');
      expect(qb.addOrderBy).toHaveBeenCalledWith('project.id', 'DESC');
      expect(result).toEqual([expectedCard]);
    });

    it('debería devolver un arreglo vacío cuando el usuario no tiene proyectos públicos aprobados', async () => {
      qb.getMany.mockResolvedValue([]);

      const result = await service.findPublicApprovedByMemberId('user-sin-proyectos');

      expect(result).toEqual([]);
    });
  });

  describe('findPublicYears', () => {
    it('debería devolver la lista de años', async () => {
      qb.getRawMany.mockResolvedValue([{ year: 2025 }, { year: 2024 }]);

      await expect(service.findPublicYears()).resolves.toEqual([2025, 2024]);
      expect(qb.andWhere).toHaveBeenCalledWith('project.isPublic = true');
    });
  });

  describe('findPublicCategories', () => {
    it('debería devolver categorías con ids numéricos', async () => {
      qb.getRawMany.mockResolvedValue([{ id: '1', name: 'Web' }]);

      await expect(service.findPublicCategories()).resolves.toEqual([
        { id: 1, name: 'Web' },
      ]);
      expect(qb.andWhere).toHaveBeenCalledWith('project.isPublic = true');
    });
  });

  describe('findPublicTechnologies', () => {
    it('debería devolver tecnologías con ids numéricos', async () => {
      qb.getRawMany.mockResolvedValue([{ id: '2', name: 'Angular' }]);

      await expect(service.findPublicTechnologies()).resolves.toEqual([
        { id: 2, name: 'Angular' },
      ]);
      expect(qb.andWhere).toHaveBeenCalledWith('project.isPublic = true');
    });
  });
});
