import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Project } from '../projects/entities/project.entity';
import { PublicationStatus } from '../publication-statuses/entities/publication-status.entity';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';
import type { SafeUser } from '../users/entities/user.entity';
import { DecideReviewDto, ReviewDecision } from './dto/decide-review.dto';
import { Review } from './entities/review.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';



const DAY_MS = 24 * 60 * 60 * 1000;

/** Qué estado queda el proyecto según la decisión del docente. */
const DECISION_TO_STATUS: Record<ReviewDecision, PublicationStatusName> = {
  [ReviewDecision.APPROVED]: PublicationStatusName.APPROVED,
  [ReviewDecision.OBSERVED]: PublicationStatusName.OBSERVED,
  [ReviewDecision.REJECTED]: PublicationStatusName.REJECTED,
};

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
    @InjectRepository(PublicationStatus)
    private readonly statusRepository: Repository<PublicationStatus>,
    @InjectRepository(Review)
    private readonly reviewsRepository: Repository<Review>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  /** Proyectos enviados que esperan dictamen, los más viejos primero. */
  async findQueue() {
    const projects = await this.projectsRepository.find({
            where: {
        publicationStatus: {
          name: In([
            PublicationStatusName.PENDING,
            PublicationStatusName.OBSERVED,
            PublicationStatusName.APPROVED,
            PublicationStatusName.REJECTED,
          ]),
        },
      },
      relations: { creator: true, publicationStatus: true },
      order: { submittedAt: 'ASC' },
    }
  );

    

    return projects.map((project) => ({
      id: project.id,
      title: project.title,
      students: [`${project.creator.firstName} ${project.creator.lastName}`],
      year: project.year,
      submittedAt: project.submittedAt,
      daysWaiting: project.submittedAt
        ? Math.floor((Date.now() - project.submittedAt.getTime()) / DAY_MS)
        : 0,
      status: project.publicationStatus.name,
    }));
  }


  /** Proyectos que el alumno envió a revisión, con su estado y la última observación. */
  async findMine(student: SafeUser) {
    const projects = await this.projectsRepository.find({
      where: { creator: { id: student.id } },
      relations: { publicationStatus: true },
      order: { createdAt: 'DESC' },
    });

    return projects.map((project) => ({
      id: project.id,
      title: project.title,
      year: project.year,
      submittedAt: project.submittedAt,
      status: project.publicationStatus.name,
      reviewedAt: project.reviewedAt,
      lastComment: project.reviewComments,
    }));
  }

  /** El docente aprueba, observa o rechaza un proyecto pendiente. */
  async decide(projectId: number, dto: DecideReviewDto, reviewer: SafeUser) {
    // 1. El proyecto tiene que existir y estar pendiente
    const project = await this.projectsRepository.findOne({
      where: { id: projectId },
      relations: { publicationStatus: true },
    });
    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }
    if (project.publicationStatus.name !== PublicationStatusName.PENDING) {
      throw new ConflictException('El proyecto no está pendiente de revisión');
    }

   

    // 2. Cambiar el estado del proyecto
    const newStatus = await this.statusRepository.findOneByOrFail({
      name: DECISION_TO_STATUS[dto.decision],
    });
    project.publicationStatus = newStatus;
    project.isPublic = newStatus.name === PublicationStatusName.APPROVED;
    project.reviewedAt = new Date();
    project.reviewComments = dto.comment ?? null;
    await this.projectsRepository.save(project);

    // 3. Guardar el dictamen en el historial
    const review = await this.reviewsRepository.save(
      this.reviewsRepository.create({
        project: { id: project.id },
        reviewer: { id: reviewer.id },
        decision: dto.decision,
        comment: dto.comment ?? null,
      }),
    );

    await this.auditLogsService.recordDomainEvent({
      action: 'project.reviewed',
      entityType: 'project',
      entityId: String(project.id),
      actorId: reviewer.id,
      actorEmail: reviewer.email,
      changes: {
        status: {
          from: PublicationStatusName.PENDING,
          to: newStatus.name,
        },
        decision: dto.decision,
        commentProvided: Boolean(dto.comment),
      },
    });

    return {
      reviewId: review.id,
      projectId: project.id,
      status: newStatus.name,
      reviewedAt: project.reviewedAt,
    };
  }


     /** Historial de dictámenes de un proyecto, el más reciente primero. */
  async findHistory(projectId: number) {
    const exists = await this.projectsRepository.existsBy({ id: projectId });
    if (!exists) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    const reviews = await this.reviewsRepository.find({
      where: { project: { id: projectId } },
      relations: { reviewer: true },
      order: { createdAt: 'DESC' },
    });

    return reviews.map((review) => ({
      id: review.id,
      decision: review.decision,
      comment: review.comment,
      reviewer: `${review.reviewer.firstName} ${review.reviewer.lastName}`,
      createdAt: review.createdAt,
    }));
  }

    /** Todo lo que el docente necesita para revisar un proyecto. */
  async findDetail(projectId: number) {
    const project = await this.projectsRepository.findOne({
      where: { id: projectId },
      relations: {
        creator: true,
        publicationStatus: true,
        category: true,
        technologies: true,
      },
    });
    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    return {
      id: project.id,
      title: project.title,
      description: project.description,
      year: project.year,
      repositoryUrl: project.repositoryUrl,
      demoUrl: project.demoUrl,
      submittedAt: project.submittedAt,
      status: project.publicationStatus.name,
      students: [`${project.creator.firstName} ${project.creator.lastName}`],
      category: project.category?.name ?? null,
      technologies: project.technologies.map((tech) => tech.name),
      history: await this.findHistory(projectId),
    };
  }

    /** Detalle de un proyecto del alumno, con todo el historial. Si no es suyo → 404. */
  async findMyDetail(projectId: number, student: SafeUser) {
    const isMine = await this.projectsRepository.existsBy({
      id: projectId,
      creator: { id: student.id },
    });
    if (!isMine) {
      throw new NotFoundException('Proyecto no encontrado');
    }
    return this.findDetail(projectId);
  }

  
}