import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { StudentProjectsService } from './student-projects.service';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';
import { UserRole, UserStatus, type SafeUser } from '../users/entities/user.entity';
import type { SaveProjectDto } from './dto/save-project.dto';

const student: SafeUser = {
  id: 'alumno-1',
  firstName: 'Alumno',
  lastName: 'Prueba',
  email: 'alumno@utn.edu.ar',
  roles: [UserRole.STUDENT],
  status: UserStatus.ACTIVE,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const professor = { id: 'docente-1', firstName: 'Docente', lastName: 'Prueba' };

const dto: SaveProjectDto = {
  title: 'Gestión de inventario',
  description: 'Control de stock',
  year: 2026,
  repositoryUrl: 'https://github.com/alumno/inventario',
};

/** Un proyecto "de mentira" del alumno, en el estado que le pasemos. */
const makeProject = (status: PublicationStatusName) => ({
  id: 7,
  title: 'Viejo título',
  isPublic: status === PublicationStatusName.APPROVED,
  submittedAt: null as Date | null,
  authorshipAcceptedAt: null as Date | null,
  publicationStatus: { name: status },
});

describe('StudentProjectsService (carga y edición del alumno)', () => {
  let service: StudentProjectsService;

  const projectsRepo = { create: jest.fn(), save: jest.fn(), findOne: jest.fn() };
  const statusRepo = { findOneByOrFail: jest.fn() };
  const categoriesRepo = { existsBy: jest.fn() };
  const technologiesRepo = { findBy: jest.fn() };
  const usersRepo = { findOne: jest.fn() };
  const auditLogsMock = { recordDomainEvent: jest.fn() };

  beforeEach(() => {
    jest.resetAllMocks();
    service = new StudentProjectsService(
      projectsRepo as never,
      statusRepo as never,
      categoriesRepo as never,
      technologiesRepo as never,
      usersRepo as never,
      auditLogsMock as never,
    );
    // Por defecto: el estado pedido existe, "create" devuelve lo que recibe y "save" lo guarda con id
    statusRepo.findOneByOrFail.mockImplementation(({ name }) => Promise.resolve({ name }));
    projectsRepo.create.mockImplementation((data) => data);
    projectsRepo.save.mockImplementation((p) => Promise.resolve({ id: 7, ...p }));
    usersRepo.findOne.mockResolvedValue(professor);
  });

  describe('create', () => {
    it('deberia crear el proyecto como borrador, no publico y con el alumno como creador', async () => {
      const result = await service.create(dto, student);

      expect(result).toEqual({ id: 7, status: PublicationStatusName.DRAFT });
      expect(projectsRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          creator: { id: 'alumno-1' },
          reviewer: professor,
          publicationStatus: { name: PublicationStatusName.DRAFT },
          isPublic: false,
        }),
      );
      expect(auditLogsMock.recordDomainEvent).toHaveBeenCalledWith({
        action: 'project.created',
        entityType: 'project',
        entityId: '7',
        actorId: student.id,
        actorEmail: student.email,
        changes: expect.objectContaining({
          fields: expect.arrayContaining(['title', 'description']),
          status: { from: null, to: PublicationStatusName.DRAFT },
        }),
      });
    });

    it('deberia dar 409 si no hay docentes para asignar', async () => {
      usersRepo.findOne.mockResolvedValue(null);

      await expect(service.create(dto, student)).rejects.toBeInstanceOf(ConflictException);
      expect(projectsRepo.save).not.toHaveBeenCalled();
    });

    it('deberia dar 400 si la categoria no existe', async () => {
      categoriesRepo.existsBy.mockResolvedValue(false);

      await expect(service.create({ ...dto, categoryId: 99 }, student)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('deberia dar 400 si alguna tecnologia no existe', async () => {
      technologiesRepo.findBy.mockResolvedValue([{ id: 1 }]); // pidió 2, existe 1

      await expect(
        service.create({ ...dto, technologyIds: [1, 2] }, student),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('update', () => {
    it('deberia dar 404 si el proyecto no es del alumno', async () => {
      projectsRepo.findOne.mockResolvedValue(null);

      await expect(service.update(7, dto, student)).rejects.toBeInstanceOf(NotFoundException);
      expect(projectsRepo.findOne).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 7, creator: { id: 'alumno-1' } } }),
      );
    });

    it.each([PublicationStatusName.PENDING, PublicationStatusName.REJECTED])(
      'deberia dar 409 si el proyecto esta en estado %s',
      async (status) => {
        projectsRepo.findOne.mockResolvedValue(makeProject(status));

        await expect(service.update(7, dto, student)).rejects.toBeInstanceOf(ConflictException);
        expect(projectsRepo.save).not.toHaveBeenCalled();
      },
    );

    it.each([PublicationStatusName.DRAFT, PublicationStatusName.OBSERVED])(
      'deberia guardar los cambios sin cambiar el estado si esta en %s',
      async (status) => {
        projectsRepo.findOne.mockResolvedValue(makeProject(status));

        const result = await service.update(7, dto, student);

        expect(result.status).toBe(status);
        expect(projectsRepo.save).toHaveBeenCalledWith(
          expect.objectContaining({ title: 'Gestión de inventario' }),
        );
        expect(auditLogsMock.recordDomainEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            action: 'project.updated',
            entityId: '7',
            actorId: student.id,
          }),
        );
      },
    );

    it('deberia volver a revision y salir del catalogo si estaba aprobado', async () => {
      projectsRepo.findOne.mockResolvedValue(makeProject(PublicationStatusName.APPROVED));

      const result = await service.update(7, dto, student);

      expect(result.status).toBe(PublicationStatusName.PENDING);
      expect(projectsRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          publicationStatus: { name: PublicationStatusName.PENDING },
          isPublic: false,
          submittedAt: expect.any(Date),
        }),
      );
    });
  });

  describe('submit', () => {
    it('deberia dar 400 si no acepta la declaracion de autoria', async () => {
      projectsRepo.findOne.mockResolvedValue(makeProject(PublicationStatusName.DRAFT));

      await expect(
        service.submit(7, { acceptAuthorship: false }, student),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(projectsRepo.save).not.toHaveBeenCalled();
    });

    it.each([
      PublicationStatusName.PENDING,
      PublicationStatusName.APPROVED,
      PublicationStatusName.REJECTED,
    ])('deberia dar 409 si el proyecto esta en estado %s', async (status) => {
      projectsRepo.findOne.mockResolvedValue(makeProject(status));

      await expect(
        service.submit(7, { acceptAuthorship: true }, student),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it.each([PublicationStatusName.DRAFT, PublicationStatusName.OBSERVED])(
      'deberia pasar de %s a en revision y registrar la autoria',
      async (status) => {
        projectsRepo.findOne.mockResolvedValue(makeProject(status));

        const result = await service.submit(7, { acceptAuthorship: true }, student);

        expect(result.status).toBe(PublicationStatusName.PENDING);
        expect(projectsRepo.save).toHaveBeenCalledWith(
          expect.objectContaining({
            publicationStatus: { name: PublicationStatusName.PENDING },
            authorshipAcceptedAt: expect.any(Date),
            submittedAt: expect.any(Date),
          }),
        );
        expect(auditLogsMock.recordDomainEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            action: 'project.submitted',
            entityId: '7',
            actorId: student.id,
            changes: expect.objectContaining({
              authorshipAccepted: true,
            }),
          }),
        );
      },
    );
  });
});
