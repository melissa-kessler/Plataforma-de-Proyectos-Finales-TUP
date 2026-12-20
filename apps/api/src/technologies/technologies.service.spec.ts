import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Technology } from './entities/technology.entity';
import { TechnologiesService } from './technologies.service';

describe('TechnologiesService', () => {
  let service: TechnologiesService;

  const qb = {
    where: jest.fn(),
    andWhere: jest.fn(),
    getExists: jest.fn(),
  };

  const repository = {
    find: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    qb.where.mockReturnValue(qb);
    qb.andWhere.mockReturnValue(qb);
    qb.getExists.mockResolvedValue(false);
    repository.createQueryBuilder.mockReturnValue(qb);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TechnologiesService,
        { provide: getRepositoryToken(Technology), useValue: repository },
      ],
    }).compile();

    service = module.get<TechnologiesService>(TechnologiesService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debería devolver las tecnologías ordenadas por nombre', async () => {
      const technologies = [{ id: 1, name: 'Angular' }];
      repository.find.mockResolvedValue(technologies);

      await expect(service.findAll()).resolves.toEqual(technologies);
      expect(repository.find).toHaveBeenCalledWith({ order: { name: 'ASC' } });
    });
  });

  describe('findOne', () => {
    it('debería devolver la tecnología', async () => {
      const technology = { id: 1, name: 'Angular' };
      repository.findOneBy.mockResolvedValue(technology);

      await expect(service.findOne(1)).resolves.toEqual(technology);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('debería lanzar NotFoundException cuando no existe', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('debería crear la tecnología', async () => {
      const saved = { id: 1, name: 'Angular' };
      repository.create.mockReturnValue({ name: 'Angular' });
      repository.save.mockResolvedValue(saved);

      await expect(service.create({ name: 'Angular' })).resolves.toEqual(saved);
      expect(qb.where).toHaveBeenCalledWith(
        'LOWER(technology.name) = LOWER(:name)',
        { name: 'Angular' },
      );
      expect(qb.andWhere).not.toHaveBeenCalled();
      expect(repository.create).toHaveBeenCalledWith({ name: 'Angular' });
      expect(repository.save).toHaveBeenCalledWith({ name: 'Angular' });
    });

    it('debería lanzar ConflictException cuando el nombre ya está registrado', async () => {
      qb.getExists.mockResolvedValue(true);

      await expect(service.create({ name: 'Angular' })).rejects.toThrow(
        ConflictException,
      );
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    beforeEach(() => {
      repository.findOneBy.mockResolvedValue({ id: 1, name: 'Angular' });
      repository.save.mockImplementation(async (entity) => entity);
    });

    it('debería actualizar el nombre', async () => {
      await expect(service.update(1, { name: 'React' })).resolves.toEqual({
        id: 1,
        name: 'React',
      });
      expect(qb.andWhere).toHaveBeenCalledWith('technology.id != :exceptId', {
        exceptId: 1,
      });
    });

    it('no debería verificar disponibilidad cuando el nombre no cambia', async () => {
      await service.update(1, { name: 'Angular' });

      expect(repository.createQueryBuilder).not.toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalledWith({ id: 1, name: 'Angular' });
    });

    it('debería conservar el nombre cuando no se envía', async () => {
      await service.update(1, {});

      expect(repository.createQueryBuilder).not.toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalledWith({ id: 1, name: 'Angular' });
    });

    it('debería lanzar ConflictException cuando el nombre ya está registrado', async () => {
      qb.getExists.mockResolvedValue(true);

      await expect(service.update(1, { name: 'React' })).rejects.toThrow(
        ConflictException,
      );
      expect(repository.save).not.toHaveBeenCalled();
    });

    it('debería lanzar NotFoundException cuando no existe', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.update(99, { name: 'React' })).rejects.toThrow(
        NotFoundException,
      );
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('debería eliminar la tecnología', async () => {
      repository.findOneBy.mockResolvedValue({ id: 1, name: 'Angular' });

      await service.remove(1);

      expect(repository.delete).toHaveBeenCalledWith(1);
    });

    it('debería lanzar NotFoundException cuando no existe', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
      expect(repository.delete).not.toHaveBeenCalled();
    });
  });
});