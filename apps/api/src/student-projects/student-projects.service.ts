import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ArrayContains, In, Repository } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { Project } from '../projects/entities/project.entity';
import { PublicationStatus } from '../publication-statuses/entities/publication-status.entity';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';
import { Technology } from '../technologies/entities/technology.entity';
import { User, UserRole, UserStatus, type SafeUser } from '../users/entities/user.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { SaveProjectDto } from './dto/save-project.dto';
import { SubmitProjectDto } from './dto/submit-project.dto';

/** Estados en los que el alumno puede enviar su proyecto a revisión. */
const EDITABLE: PublicationStatusName[] = [
  PublicationStatusName.DRAFT,
  PublicationStatusName.OBSERVED,
];

/** Estados en los que el alumno puede guardar cambios (aprobado vuelve a revisión). */
const UPDATABLE: PublicationStatusName[] = [...EDITABLE, PublicationStatusName.APPROVED];

@Injectable()
export class StudentProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
    @InjectRepository(PublicationStatus)
    private readonly statusRepository: Repository<PublicationStatus>,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    @InjectRepository(Technology)
    private readonly technologiesRepository: Repository<Technology>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  /** El alumno crea su proyecto. Arranca como borrador y no es público. */
  async create(dto: SaveProjectDto, student: SafeUser) {
    const [draft, reviewer, technologies] = await Promise.all([
      this.statusRepository.findOneByOrFail({ name: PublicationStatusName.DRAFT }),
      this.findReviewer(),
      this.findTechnologies(dto.technologyIds),
    ]);
    await this.checkCategory(dto.categoryId);

    const project = await this.projectsRepository.save(
      this.projectsRepository.create({
        creator: { id: student.id },
        reviewer,
        publicationStatus: draft,
        isPublic: false,
        title: dto.title,
        description: dto.description,
        year: dto.year,
        repositoryUrl: dto.repositoryUrl ?? null,
        demoUrl: dto.demoUrl ?? null,
        category: dto.categoryId ? { id: dto.categoryId } : null,
        technologies,
      }),
    );

    await this.auditLogsService.recordDomainEvent({
      action: 'project.created',
      entityType: 'project',
      entityId: String(project.id),
      actorId: student.id,
      actorEmail: student.email,
      changes: {
        fields: [
          'title',
          'description',
          'year',
          'repositoryUrl',
          'demoUrl',
          'category',
          'technologies',
        ],
        status: { from: null, to: draft.name },
      },
    });

    return { id: project.id, status: draft.name };
  }

  /** El alumno guarda cambios. Solo si es suyo y está en borrador u observado. */
  async update(projectId: number, dto: SaveProjectDto, student: SafeUser) {
    const project = await this.findOwn(projectId, student);
    if (!UPDATABLE.includes(project.publicationStatus.name)) {
      throw new ConflictException('No podés editar un proyecto en revisión o rechazado');
    }
    const technologies = await this.findTechnologies(dto.technologyIds);
    await this.checkCategory(dto.categoryId);
    const previousStatus = project.publicationStatus.name;
    const currentCategoryId = project.category?.id ?? null;
    const currentTechnologyIds = (project.technologies ?? [])
      .map((technology) => technology.id)
      .sort((a, b) => a - b);
    const requestedTechnologyIds = [...(dto.technologyIds ?? [])].sort(
      (a, b) => a - b,
    );
    const changedFields = [
      dto.title !== project.title && 'title',
      dto.description !== project.description && 'description',
      dto.year !== project.year && 'year',
      (dto.repositoryUrl ?? null) !== project.repositoryUrl && 'repositoryUrl',
      (dto.demoUrl ?? null) !== project.demoUrl && 'demoUrl',
      (dto.categoryId ?? null) !== currentCategoryId && 'category',
      JSON.stringify(requestedTechnologyIds) !==
        JSON.stringify(currentTechnologyIds) && 'technologies',
    ].filter((field): field is string => Boolean(field));

    Object.assign(project, {
      title: dto.title,
      description: dto.description,
      year: dto.year,
      repositoryUrl: dto.repositoryUrl ?? null,
      demoUrl: dto.demoUrl ?? null,
      category: dto.categoryId ? { id: dto.categoryId } : null,
      technologies,
    });

    // Si ya estaba aprobado, el cambio lo tiene que volver a ver el docente:
    // vuelve a "en revisión" y sale del catálogo hasta que lo aprueben de nuevo.
    if (project.publicationStatus.name === PublicationStatusName.APPROVED) {
      project.publicationStatus = await this.statusRepository.findOneByOrFail({
        name: PublicationStatusName.PENDING,
      });
      project.isPublic = false;
      project.submittedAt = new Date();
    }
    await this.projectsRepository.save(project);

    if (
      changedFields.length > 0 ||
      previousStatus !== project.publicationStatus.name
    ) {
      await this.auditLogsService.recordDomainEvent({
        action: 'project.updated',
        entityType: 'project',
        entityId: String(project.id),
        actorId: student.id,
        actorEmail: student.email,
        changes: {
          fields: changedFields,
          status: {
            from: previousStatus,
            to: project.publicationStatus.name,
          },
        },
      });
    }

    return { id: project.id, status: project.publicationStatus.name };
  }

  /**
   * El alumno envía su proyecto a revisión (o lo reenvía después de una observación).
   * Tiene que aceptar la declaración de autoría; queda registrada con la fecha.
   */
  async submit(projectId: number, dto: SubmitProjectDto, student: SafeUser) {
    const project = await this.findOwn(projectId, student);
    if (!EDITABLE.includes(project.publicationStatus.name)) {
      throw new ConflictException('Solo podés enviar un proyecto en borrador u observado');
    }
    if (!dto.acceptAuthorship) {
      throw new BadRequestException('Tenés que aceptar la declaración de autoría');
    }

    const previousStatus = project.publicationStatus.name;
    const now = new Date();
    project.publicationStatus = await this.statusRepository.findOneByOrFail({
      name: PublicationStatusName.PENDING,
    });
    project.authorshipAcceptedAt = now;
    project.submittedAt = now;
    await this.projectsRepository.save(project);

    await this.auditLogsService.recordDomainEvent({
      action: 'project.submitted',
      entityType: 'project',
      entityId: String(project.id),
      actorId: student.id,
      actorEmail: student.email,
      changes: {
        status: {
          from: previousStatus,
          to: project.publicationStatus.name,
        },
        authorshipAccepted: true,
      },
    });

    return { id: project.id, status: project.publicationStatus.name, submittedAt: now };
  }

  /** Busca un proyecto del alumno. Si no existe o es de otro → 404. */
  /** Datos del proyecto para precargar el formulario de edición (ids, no nombres). */
  async findForEdit(projectId: number, student: SafeUser) {
    const project = await this.projectsRepository.findOne({
      where: { id: projectId, creator: { id: student.id } },
      relations: { publicationStatus: true, category: true, technologies: true },
    });
    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }
    return {
      id: project.id,
      status: project.publicationStatus.name,
      title: project.title,
      description: project.description,
      year: project.year,
      categoryId: project.category?.id ?? null,
      technologyIds: project.technologies.map((t) => t.id),
      repositoryUrl: project.repositoryUrl,
      demoUrl: project.demoUrl,
    };
  }

  private async findOwn(projectId: number, student: SafeUser) {
    const project = await this.projectsRepository.findOne({
      where: { id: projectId, creator: { id: student.id } },
      relations: {
        publicationStatus: true,
        category: true,
        technologies: true,
      },
    });
    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }
    return project;
  }

  /** Docente que va a revisar el proyecto (por ahora, el primer docente activo). */
  private async findReviewer() {
    const reviewer = await this.usersRepository.findOne({
      where: { roles: ArrayContains([UserRole.PROFESSOR]), status: UserStatus.ACTIVE },
      order: { createdAt: 'ASC' },
    });
    if (!reviewer) {
      throw new ConflictException('No hay docentes disponibles para revisar proyectos');
    }
    return reviewer;
  }

  private async checkCategory(categoryId?: number) {
    if (categoryId && !(await this.categoriesRepository.existsBy({ id: categoryId }))) {
      throw new BadRequestException('La categoría no existe');
    }
  }

  private async findTechnologies(ids: number[] = []) {
    if (ids.length === 0) return [];
    const technologies = await this.technologiesRepository.findBy({ id: In(ids) });
    if (technologies.length !== new Set(ids).size) {
      throw new BadRequestException('Alguna de las tecnologías no existe');
    }
    return technologies;
  }
}
