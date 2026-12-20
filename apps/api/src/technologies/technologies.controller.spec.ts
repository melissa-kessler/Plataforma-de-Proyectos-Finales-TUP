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

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('findAll debería devolver las tecnologías', async () => {
    service.findAll.mockResolvedValue([technology]);

    await expect(controller.findAll()).resolves.toEqual([technology]);
    expect(service.findAll).toHaveBeenCalledTimes(1);
  });

  it('findOne debería pasar el id al servicio', async () => {
    service.findOne.mockResolvedValue(technology);

    await expect(controller.findOne(1)).resolves.toEqual(technology);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });

  it('findOne debería propagar NotFoundException', async () => {
    service.findOne.mockRejectedValue(new NotFoundException());

    await expect(controller.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('create debería pasar el dto al servicio', async () => {
    service.create.mockResolvedValue(technology);

    await expect(controller.create({ name: 'Angular' })).resolves.toEqual(
      technology,
    );
    expect(service.create).toHaveBeenCalledWith({ name: 'Angular' });
  });

  it('create debería propagar ConflictException', async () => {
    service.create.mockRejectedValue(new ConflictException());

    await expect(controller.create({ name: 'Angular' })).rejects.toThrow(
      ConflictException,
    );
  });

  it('update debería pasar el id y el dto al servicio', async () => {
    const updated = { id: 1, name: 'React' };
    service.update.mockResolvedValue(updated);

    await expect(controller.update(1, { name: 'React' })).resolves.toEqual(
      updated,
    );
    expect(service.update).toHaveBeenCalledWith(1, { name: 'React' });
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