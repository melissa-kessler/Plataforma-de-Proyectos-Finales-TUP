import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';
import { Project } from './entities/project.entity';
import { paginate, type PaginatedResult } from '../common/pagination';
import type { PaginationDto } from '../common/dto/pagination.dto';

const PUBLIC_APPROVED: FindOptionsWhere<Project> = {
  isPublic: true,
  publicationStatus: { name: PublicationStatusName.APPROVED },
};

const RELATIONS = {
  category: true,
  technologies: true,
  multimedia: true,
} as const;

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
  ) {}

  async findPublicApproved(pagination: PaginationDto): Promise<PaginatedResult<ReturnType<ProjectsService['toPublicCard']>>> {
    const { skip, take } = pagination;
    const [projects, total] = await this.projectsRepository.findAndCount({
      where: PUBLIC_APPROVED,
      relations: RELATIONS,
      order: { year: 'DESC', id: 'DESC' },
      skip,
      take,
    });
    return paginate(projects.map((project: Project) => this.toPublicCard(project)), total, pagination);
  }

  async findPublicById(id: number) {
    const project = await this.projectsRepository.findOne({
      where: { id, ...PUBLIC_APPROVED },
      relations: RELATIONS,
    });
    if (!project) throw new NotFoundException('Project not found');
    return {
      ...this.toPublicCard(project),
      demoUrl: project.demoUrl,
      repositoryUrl: project.repositoryUrl,
      media: this.sortedMedia(project).map(({ url }) => ({ url })),
    };
  }

  private sortedMedia(project: Project) {
    return [...project.multimedia].sort(
      (a, b) => a.displayOrder - b.displayOrder,
    );
  }

  private toPublicCard(project: Project) {
    const [cover] = this.sortedMedia(project);
    return {
      id: project.id,
      title: project.title,
      description: project.description,
      year: project.year,
      category: project.category
        ? { id: project.category.id, name: project.category.name }
        : null,
      technologies: project.technologies
        .map(({ id, name }) => ({ id, name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      coverUrl: cover?.url ?? null,
    };
  }

  // create(createProjectDto: CreateProjectDto) {
  //   return 'This action adds a new project';
  // }

  // findAll() {
  //   return `This action returns all projects`;
  // }

  // findOne(id: number) {
  //   return `This action returns a #${id} project`;
  // }

  // update(id: number, updateProjectDto: UpdateProjectDto) {
  //   return `This action updates a #${id} project`;
  // }

  // remove(id: number) {
  //   return `This action removes a #${id} project`;
  // }
}
