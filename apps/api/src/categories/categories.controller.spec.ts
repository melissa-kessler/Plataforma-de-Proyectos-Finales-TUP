import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';

describe('CategoriesController', () => {
  let controller: CategoriesController;

  const service = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const category = { id: 1, name: 'Web' };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [{ provide: CategoriesService, useValue: service }],
    }).compile();

    controller = module.get<CategoriesController>(CategoriesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('findAll should return the categories', async () => {
    service.findAll.mockResolvedValue([category]);

    await expect(controller.findAll()).resolves.toEqual([category]);
    expect(service.findAll).toHaveBeenCalledTimes(1);
  });

  it('findOne should pass the id to the service', async () => {
    service.findOne.mockResolvedValue(category);

    await expect(controller.findOne(1)).resolves.toEqual(category);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });

  it('findOne should propagate NotFoundException', async () => {
    service.findOne.mockRejectedValue(new NotFoundException());

    await expect(controller.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('create should pass the dto to the service', async () => {
    service.create.mockResolvedValue(category);

    await expect(controller.create({ name: 'Web' })).resolves.toEqual(
      category,
    );
    expect(service.create).toHaveBeenCalledWith({ name: 'Web' });
  });

  it('create should propagate ConflictException', async () => {
    service.create.mockRejectedValue(new ConflictException());

    await expect(controller.create({ name: 'Web' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('update should pass the id and dto to the service', async () => {
    const updated = { id: 1, name: 'Mobile' };
    service.update.mockResolvedValue(updated);

    await expect(controller.update(1, { name: 'Mobile' })).resolves.toEqual(
      updated,
    );
    expect(service.update).toHaveBeenCalledWith(1, { name: 'Mobile' });
  });

  it('remove should call the service and return nothing', async () => {
    service.remove.mockResolvedValue(undefined);

    await expect(controller.remove(1)).resolves.toBeUndefined();
    expect(service.remove).toHaveBeenCalledWith(1);
  });

  it('remove should propagate NotFoundException', async () => {
    service.remove.mockRejectedValue(new NotFoundException());

    await expect(controller.remove(99)).rejects.toThrow(NotFoundException);
  });
});