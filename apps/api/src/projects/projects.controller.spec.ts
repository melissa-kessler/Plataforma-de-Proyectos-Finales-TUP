import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';

describe('ProjectsController', () => {
  let controller: ProjectsController;

  const service = {
    findPublicApproved: jest.fn(),
    findLatestPublicApproved: jest.fn(),
    findPublicYears: jest.fn(),
    findPublicCategories: jest.fn(),
    findPublicTechnologies: jest.fn(),
    findPublicById: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [{ provide: ProjectsService, useValue: service }],
    }).compile();

    controller = module.get<ProjectsController>(ProjectsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('findPublicApproved should pass the query to the service', async () => {
    const query = { page: 1, limit: 10, search: 'web' } as any;
    const expected = { data: [], meta: {} };
    service.findPublicApproved.mockResolvedValue(expected);

    await expect(controller.findPublicApproved(query)).resolves.toEqual(
      expected,
    );
    expect(service.findPublicApproved).toHaveBeenCalledWith(query);
  });

  it('findLatestPublic should ask for 3 projects', async () => {
    const expected = [{ id: 1 }];
    service.findLatestPublicApproved.mockResolvedValue(expected);

    await expect(controller.findLatestPublic()).resolves.toEqual(expected);
    expect(service.findLatestPublicApproved).toHaveBeenCalledWith(3);
  });

  it('findPublicYears should return the years', async () => {
    service.findPublicYears.mockResolvedValue([2025, 2024]);

    await expect(controller.findPublicYears()).resolves.toEqual([2025, 2024]);
    expect(service.findPublicYears).toHaveBeenCalledTimes(1);
  });

  it('findPublicCategories should return the categories', async () => {
    const expected = [{ id: 1, name: 'Web' }];
    service.findPublicCategories.mockResolvedValue(expected);

    await expect(controller.findPublicCategories()).resolves.toEqual(expected);
    expect(service.findPublicCategories).toHaveBeenCalledTimes(1);
  });

  it('findPublicTechnologies should return the technologies', async () => {
    const expected = [{ id: 1, name: 'Angular' }];
    service.findPublicTechnologies.mockResolvedValue(expected);

    await expect(controller.findPublicTechnologies()).resolves.toEqual(
      expected,
    );
    expect(service.findPublicTechnologies).toHaveBeenCalledTimes(1);
  });

  it('findPublicById should pass the id to the service', async () => {
    const expected = { id: 7 };
    service.findPublicById.mockResolvedValue(expected);

    await expect(controller.findPublicById(7)).resolves.toEqual(expected);
    expect(service.findPublicById).toHaveBeenCalledWith(7);
  });

  it('findPublicById should propagate NotFoundException', async () => {
    service.findPublicById.mockRejectedValue(new NotFoundException());

    await expect(controller.findPublicById(99)).rejects.toThrow(
      NotFoundException,
    );
  });
});