import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { FindAdminProjectsQueryDto } from './dto/find-admin-projects-query.dto';

describe('ProjectsController', () => {
  let controller: ProjectsController;

  const service = {
    findPublicApproved: jest.fn(),
    findLatestPublicApproved: jest.fn(),
    findPublicYears: jest.fn(),
    findPublicCategories: jest.fn(),
    findPublicTechnologies: jest.fn(),
    findPublicById: jest.fn(),
    findAllForAdmin: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [{ provide: ProjectsService, useValue: service }],
    }).compile();

    controller = module.get<ProjectsController>(ProjectsController);
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('findPublicApproved debería pasar la consulta al servicio', async () => {
    const query = { page: 1, limit: 10, search: 'web' } as any;
    const expected = { data: [], meta: {} };
    service.findPublicApproved.mockResolvedValue(expected);

    await expect(controller.findPublicApproved(query)).resolves.toEqual(
      expected,
    );
    expect(service.findPublicApproved).toHaveBeenCalledWith(query);
  });

  it('findLatestPublic debería solicitar 3 proyectos', async () => {
    const expected = [{ id: 1 }];
    service.findLatestPublicApproved.mockResolvedValue(expected);

    await expect(controller.findLatestPublic()).resolves.toEqual(expected);
    expect(service.findLatestPublicApproved).toHaveBeenCalledWith(3);
  });

  it('findPublicYears debería devolver los años', async () => {
    service.findPublicYears.mockResolvedValue([2025, 2024]);

    await expect(controller.findPublicYears()).resolves.toEqual([2025, 2024]);
    expect(service.findPublicYears).toHaveBeenCalledTimes(1);
  });

  it('findPublicCategories debería devolver las categorías', async () => {
    const expected = [{ id: 1, name: 'Web' }];
    service.findPublicCategories.mockResolvedValue(expected);

    await expect(controller.findPublicCategories()).resolves.toEqual(expected);
    expect(service.findPublicCategories).toHaveBeenCalledTimes(1);
  });

  it('findPublicTechnologies debería devolver las tecnologías', async () => {
    const expected = [{ id: 1, name: 'Angular' }];
    service.findPublicTechnologies.mockResolvedValue(expected);

    await expect(controller.findPublicTechnologies()).resolves.toEqual(
      expected,
    );
    expect(service.findPublicTechnologies).toHaveBeenCalledTimes(1);
  });

  it('findPublicById debería pasar el id al servicio', async () => {
    const expected = { id: 7 };
    service.findPublicById.mockResolvedValue(expected);

    await expect(controller.findPublicById(7)).resolves.toEqual(expected);
    expect(service.findPublicById).toHaveBeenCalledWith(7);
  });

  it('findPublicById debería propagar NotFoundException', async () => {
    service.findPublicById.mockRejectedValue(new NotFoundException());

    await expect(controller.findPublicById(99)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('findAllForAdmin debería pasar los filtros al servicio', async () => {
    const query = Object.assign(new FindAdminProjectsQueryDto(), {
      page: 2,
      limit: 5,
      search: 'turnos',
      status: 'approved',
      visibility: 'public',
      order: 'asc',
    });
    const expected = { data: [{ id: 1 }], meta: { total: 1 } };
    service.findAllForAdmin.mockResolvedValue(expected);

    await expect(controller.findAllForAdmin(query)).resolves.toEqual(expected);
    expect(service.findAllForAdmin).toHaveBeenCalledWith(query);
  });
});
