import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../projects/entities/project.entity';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';
import { DecideReviewDto } from './dto/decide-review.dto';

const DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
  ) {}

  /** Proyectos enviados que esperan dictamen, los más viejos primero. */
  async findQueue() {
    const projects = await this.projectsRepository.find({
      where: { publicationStatus: { name: PublicationStatusName.PENDING } },
      relations: { creator: true, publicationStatus: true },
      order: { submittedAt: 'ASC' },
    });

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

  // TODO (paso 7): guardar el dictamen, cambiar el estado y registrar el historial
  decide(projectId: number, dto: DecideReviewDto) {
    return { projectId, ...dto };
  }
}