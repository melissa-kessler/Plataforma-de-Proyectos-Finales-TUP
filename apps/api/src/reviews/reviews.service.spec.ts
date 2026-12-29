import { NotFoundException } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';
import { UserRole, UserStatus, type SafeUser } from '../users/entities/user.entity';
import { ReviewDecision } from './dto/decide-review.dto';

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

/** Un proyecto "de mentira" con el estado y el comentario que le pasemos. */
const makeProject = (status: PublicationStatusName, comment: string | null) => ({
  id: 1,
  title: 'Sistema de turnos',
  year: 2026,
  submittedAt: new Date('2026-11-20T00:00:00.000Z'),
  reviewedAt: comment ? new Date('2026-12-08T00:00:00.000Z') : null,
  reviewComments: comment,
  publicationStatus: { name: status },
});

describe('ReviewsService (dashboard del alumno)', () => {
  let service: ReviewsService;

  const projectsRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    existsBy: jest.fn(),
    save: jest.fn(),
  };
  const statusRepo = { findOneByOrFail: jest.fn() };
  const reviewsRepo = { find: jest.fn(), create: jest.fn(), save: jest.fn() };
  const auditLogsMock = { recordDomainEvent: jest.fn() };

  beforeEach(() => {
    jest.resetAllMocks();
    service = new ReviewsService(
      projectsRepo as never,
      statusRepo as never,
      reviewsRepo as never,
      auditLogsMock as never,
    );
  });

  describe('findMine', () => {
    it('deberia buscar solo los proyectos del alumno logueado', async () => {
      projectsRepo.find.mockResolvedValue([]);

      await service.findMine(student);

      expect(projectsRepo.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { creator: { id: 'alumno-1' } },
        }),
      );
    });

    it('deberia devolver una lista vacia si el alumno no tiene proyectos', async () => {
      projectsRepo.find.mockResolvedValue([]);

      await expect(service.findMine(student)).resolves.toEqual([]);
    });

    it.each([
      [PublicationStatusName.PENDING, null],
      [PublicationStatusName.OBSERVED, 'Falta el diagrama de clases'],
      [PublicationStatusName.APPROVED, null],
      [PublicationStatusName.REJECTED, 'Desprobado.'],
      [PublicationStatusName.DRAFT, null],
    ])('deberia devolver el estado %s con su observacion', async (status, comment) => {
      projectsRepo.find.mockResolvedValue([makeProject(status, comment)]);

      const [item] = await service.findMine(student);

      expect(item.status).toBe(status);
      expect(item.lastComment).toBe(comment);
    });
  });

  describe('findMyDetail', () => {
    it('deberia dar 404 si el proyecto no es del alumno', async () => {
      projectsRepo.existsBy.mockResolvedValue(false);

      await expect(service.findMyDetail(5, student)).rejects.toBeInstanceOf(NotFoundException);
      expect(projectsRepo.existsBy).toHaveBeenCalledWith({ id: 5, creator: { id: 'alumno-1' } });
      expect(projectsRepo.findOne).not.toHaveBeenCalled();
    });

    it('deberia devolver el detalle con el historial si el proyecto es suyo', async () => {
      projectsRepo.existsBy.mockResolvedValue(true);
      projectsRepo.findOne.mockResolvedValue({
        ...makeProject(PublicationStatusName.REJECTED, 'Desprobado.'),
        description: 'Gestión de turnos online',
        repositoryUrl: null,
        demoUrl: null,
        creator: { firstName: 'Alumno', lastName: 'Prueba' },
        category: null,
        technologies: [],
      });
      reviewsRepo.find.mockResolvedValue([
        {
          id: 3,
          decision: 'rejected',
          comment: 'Desprobado.',
          reviewer: { firstName: 'Docente', lastName: 'Prueba' },
          createdAt: new Date('2026-12-08T00:00:00.000Z'),
        },
      ]);

      const detail = await service.findMyDetail(1, student);

      expect(detail.status).toBe(PublicationStatusName.REJECTED);
      expect(detail.history).toHaveLength(1);
      expect(detail.history[0]).toMatchObject({ comment: 'Desprobado.', reviewer: 'Docente Prueba' });
    });

  });

  describe('decide', () => {
    it('records the decision, project status change and reviewer without storing the comment', async () => {
        const reviewer: SafeUser = {
          ...student,
          id: 'docente-1',
          email: 'docente@utn.edu.ar',
          roles: [UserRole.PROFESSOR],
        };
        const project = makeProject(PublicationStatusName.PENDING, null);
        projectsRepo.findOne.mockResolvedValue(project);
        statusRepo.findOneByOrFail.mockResolvedValue({
          name: PublicationStatusName.OBSERVED,
        });
        reviewsRepo.create.mockImplementation((review) => review);
        reviewsRepo.save.mockResolvedValue({ id: 'review-1' });

        await service.decide(
          project.id,
          {
            decision: ReviewDecision.OBSERVED,
            comment: 'Falta una descripción.',
          },
          reviewer,
        );

        expect(auditLogsMock.recordDomainEvent).toHaveBeenCalledWith({
          action: 'project.reviewed',
          entityType: 'project',
          entityId: String(project.id),
          actorId: reviewer.id,
          actorEmail: reviewer.email,
          changes: {
            status: {
              from: PublicationStatusName.PENDING,
              to: PublicationStatusName.OBSERVED,
            },
            decision: ReviewDecision.OBSERVED,
            commentProvided: true,
          },
      });
    });
  });
});
