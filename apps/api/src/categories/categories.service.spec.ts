import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { CategoriesService } from './categories.service';

describe('CategoriesService', () => {
  let service: CategoriesService;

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
        CategoriesService,
        { provide: getRepositoryToken(Category), useValue: repository },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('debería devolver las categorías ordenadas por nombre', async () => {
      const categories = [{ id: 1, name: 'Web' }];
      repository.find.mockResolvedValue(categories);

      await expect(service.findAll()).resolves.toEqual(categories);
      expect(repository.find).toHaveBeenCalledWith({ order: { name: 'ASC' } });
    });
  });

  describe('findOne', () => {
    it('debería devolver la categoría', async () => {
      const category = { id: 1, name: 'Web' };
      repository.findOneBy.mockResolvedValue(category);

      await expect(service.findOne(1)).resolves.toEqual(category);
      expect(repository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('debería lanzar NotFoundException cuando no existe', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('debería crear la categoría', async () => {
      const saved = { id: 1, name: 'Web' };
      repository.create.mockReturnValue({ name: 'Web' });
      repository.save.mockResolvedValue(saved);

      await expect(service.create({ name: 'Web' })).resolves.toEqual(saved);
      expect(qb.where).toHaveBeenCalledWith(
        'LOWER(category.name) = LOWER(:name)',
        { name: 'Web' },
      );
      expect(qb.andWhere).not.toHaveBeenCalled();
      expect(repository.create).toHaveBeenCalledWith({ name: 'Web' });
      expect(repository.save).toHaveBeenCalledWith({ name: 'Web' });
    });

    it('debería lanzar ConflictException cuando el nombre ya está registrado', async () => {
      qb.getExists.mockResolvedValue(true);

      await expect(service.create({ name: 'Web' })).rejects.toThrow(
        ConflictException,
      );
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    beforeEach(() => {
      repository.findOneBy.mockResolvedValue({ id: 1, name: 'Web' });
      repository.save.mockImplementation(async (entity) => entity);
    });

    it('debería actualizar el nombre', async () => {
      await expect(service.update(1, { name: 'Mobile' })).resolves.toEqual({
        id: 1,
        name: 'Mobile',
      });
      expect(qb.andWhere).toHaveBeenCalledWith('category.id != :exceptId', {
        exceptId: 1,
      });
    });

    it('no debería verificar disponibilidad cuando el nombre no cambia', async () => {
      await service.update(1, { name: 'Web' });

      expect(repository.createQueryBuilder).not.toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalledWith({ id: 1, name: 'Web' });
    });

    it('debería conservar el nombre cuando no se envía', async () => {
      await service.update(1, {});

      expect(repository.createQueryBuilder).not.toHaveBeenCalled();
      expect(repository.save).toHaveBeenCalledWith({ id: 1, name: 'Web' });
    });

    it('debería lanzar ConflictException cuando el nombre ya está registrado', async () => {
      qb.getExists.mockResolvedValue(true);

      await expect(service.update(1, { name: 'Mobile' })).rejects.toThrow(
        ConflictException,
      );
      expect(repository.save).not.toHaveBeenCalled();
    });

    it('debería lanzar NotFoundException cuando no existe', async () => {
      repository.findOneBy.mockResolvedValue(null);

      await expect(service.update(99, { name: 'Mobile' })).rejects.toThrow(
        NotFoundException,
      );
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('debería eliminar la categoría', async () => {
      repository.findOneBy.mockResolvedValue({ id: 1, name: 'Web' });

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