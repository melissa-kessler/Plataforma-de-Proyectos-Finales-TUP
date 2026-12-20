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

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('findAll debería devolver las categorías', async () => {
    service.findAll.mockResolvedValue([category]);

    await expect(controller.findAll()).resolves.toEqual([category]);
    expect(service.findAll).toHaveBeenCalledTimes(1);
  });

  it('findOne debería pasar el id al servicio', async () => {
    service.findOne.mockResolvedValue(category);

    await expect(controller.findOne(1)).resolves.toEqual(category);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });

  it('findOne debería propagar NotFoundException', async () => {
    service.findOne.mockRejectedValue(new NotFoundException());

    await expect(controller.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('create debería pasar el dto al servicio', async () => {
    service.create.mockResolvedValue(category);

    await expect(controller.create({ name: 'Web' })).resolves.toEqual(
      category,
    );
    expect(service.create).toHaveBeenCalledWith({ name: 'Web' });
  });

  it('create debería propagar ConflictException', async () => {
    service.create.mockRejectedValue(new ConflictException());

    await expect(controller.create({ name: 'Web' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('update debería pasar el id y el dto al servicio', async () => {
    const updated = { id: 1, name: 'Mobile' };
    service.update.mockResolvedValue(updated);

    await expect(controller.update(1, { name: 'Mobile' })).resolves.toEqual(
      updated,
    );
    expect(service.update).toHaveBeenCalledWith(1, { name: 'Mobile' });
  });

  it('remove debería llamar al servicio y no devolver nada', async () => {
    service.remove.mockResolvedValue(undefined);

    await expect(controller.remove(1)).resolves.toBeUndefined();
    expect(service.remove).toHaveBeenCalledWith(1);
  });

  it('remove debería propagar NotFoundException', async () => {
    service.remove.mockRejectedValue(new NotFoundException());

    await expect(controller.remove(99)).rejects.toThrow(NotFoundException);
  });
});