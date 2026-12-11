import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TechnologiesController } from './technologies.controller';
import { TechnologiesService } from './technologies.service';

describe('TechnologiesController', () => {
  let controller: TechnologiesController;

  const service = {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  const technology = { id: 1, name: 'Angular' };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TechnologiesController],
      providers: [{ provide: TechnologiesService, useValue: service }],
    }).compile();

    controller = module.get<TechnologiesController>(TechnologiesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('findAll should return the technologies', async () => {
    service.findAll.mockResolvedValue([technology]);

    await expect(controller.findAll()).resolves.toEqual([technology]);
    expect(service.findAll).toHaveBeenCalledTimes(1);
  });

  it('findOne should pass the id to the service', async () => {
    service.findOne.mockResolvedValue(technology);

    await expect(controller.findOne(1)).resolves.toEqual(technology);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });

  it('findOne should propagate NotFoundException', async () => {
    service.findOne.mockRejectedValue(new NotFoundException());

    await expect(controller.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('create should pass the dto to the service', async () => {
    service.create.mockResolvedValue(technology);

    await expect(controller.create({ name: 'Angular' })).resolves.toEqual(
      technology,
    );
    expect(service.create).toHaveBeenCalledWith({ name: 'Angular' });
  });

  it('create should propagate ConflictException', async () => {
    service.create.mockRejectedValue(new ConflictException());

    await expect(controller.create({ name: 'Angular' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('update should pass the id and dto to the service', async () => {
    const updated = { id: 1, name: 'React' };
    service.update.mockResolvedValue(updated);

    await expect(controller.update(1, { name: 'React' })).resolves.toEqual(
      updated,
    );
    expect(service.update).toHaveBeenCalledWith(1, { name: 'React' });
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