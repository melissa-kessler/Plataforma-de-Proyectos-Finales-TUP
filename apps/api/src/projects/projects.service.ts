import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';
import { Project } from './entities/project.entity';
import { paginate, type PaginatedResult } from '../common/pagination';
import type { PaginationDto } from '../common/dto/pagination.dto';
import type { SearchProjectDto } from './dto/search-project.dto';
import type { PublicProjectCard } from './types/public-project-card.type';
import { FindAdminProjectsQueryDto } from './dto/find-admin-projects-query.dto';

const PUBLIC_APPROVED: FindOptionsWhere<Project> = {
  isPublic: true,
  publicationStatus: { name: PublicationStatusName.APPROVED },
};

const RELATIONS = {
  category: true,
  technologies: true,
  multimedia: true,
} as const;

const DETAIL_RELATIONS = {
  ...RELATIONS,
  reviewer: true,
  members: { profile: true },
};

export interface AdminProjectRow {
  id: number;
  title: string;
  year: number;
  isPublic: boolean;
  status: string;
  creator: { id: string; firstName: string; lastName: string };
}

const escapeLike = (value: string): string => value.replace(/[\\%_]/g, '\\$&');

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
  ) {}

  async findPublicApproved(
    query: SearchProjectDto,
  ): Promise<PaginatedResult<PublicProjectCard>> {
    const { search, technologyIds, categoryIds, years, skip, take } = query;

    const qb = this.projectsRepository
      .createQueryBuilder('project')
      .innerJoin('project.publicationStatus', 'status')
      .select(['project.id', 'project.year'])
      .where('status.name = :approved', {
        approved: PublicationStatusName.APPROVED,
      })
      .andWhere('project.isPublic = true');

    if (years?.length) {
      qb.andWhere('project.year IN (:...years)', { years });
    }

    if (technologyIds?.length) {
      qb.andWhere(
        `project.id IN (
          SELECT pt.project_id FROM project_technologies pt
          WHERE pt.technology_id IN (:...technologyIds)
        )`,
        { technologyIds },
      );
    }

    if (categoryIds?.length) {
      qb.andWhere('project.category IN (:...categoryIds)', { categoryIds });
    }

    // Cada palabra tiene que aparecer en el título o en la descripción
    const words = (search ?? '').split(/\s+/).filter(Boolean).slice(0, 5);
    words.forEach((word, i) => {
      qb.andWhere(
        `(project.title ILIKE :w${i} OR project.description ILIKE :w${i})`,
        { [`w${i}`]: `%${escapeLike(word)}%` },
      );
    });

    const [matches, total] = await qb
      .orderBy('project.year', 'DESC')
      .addOrderBy('project.id', 'DESC')
      .skip(skip)
      .take(take)
      .getManyAndCount();

    const ids = matches.map((project) => project.id);

    const projects = ids.length
      ? await this.projectsRepository.find({
          where: { id: In(ids) },
          relations: RELATIONS,
        })
      : [];

    const byId = new Map(projects.map((project) => [project.id, project]));
    const data = ids.flatMap((id) => {
      const project = byId.get(id);
      return project ? [this.toPublicCard(project)] : [];
    });

    return paginate(data, total, query);
  }

  async findPublicById(id: number) {
    const project = await this.projectsRepository.findOne({
      where: { id, ...PUBLIC_APPROVED },
      relations: DETAIL_RELATIONS,
    });
    if (!project) throw new NotFoundException('Project not found');
    return {
      ...this.toPublicCard(project),
      demoUrl: project.demoUrl,
      repositoryUrl: project.repositoryUrl,
      media: this.sortedMedia(project).map(({ url }) => ({ url })),
      members: project.members.map((u) => {
        const isPublic = u.profile?.isPublic ?? false;
        return {
          userId: u.id,
          firstName: u.firstName,
          lastName: u.lastName,
          profileIsPublic: isPublic,
        };
      }),
      reviewer: project.reviewer
        ? { firstName: project.reviewer.firstName, lastName: project.reviewer.lastName }
        : null,
    };
  }

  async findLatestPublicApproved(limit = 3): Promise<PublicProjectCard[]> {
    const projects = await this.projectsRepository
      .createQueryBuilder('project')
      .innerJoinAndSelect('project.publicationStatus', 'status')
      .leftJoinAndSelect('project.category', 'category')
      .leftJoinAndSelect('project.technologies', 'technologies')
      .leftJoinAndSelect('project.creator', 'creator')
      .leftJoinAndSelect('project.multimedia', 'multimedia')
      .where('status.name = :approved', {
        approved: PublicationStatusName.APPROVED,
      })
      .andWhere('project.isPublic = true')
      .orderBy('project.createdAt', 'DESC')
      .addOrderBy('project.id', 'DESC')
      .take(limit)
      .getMany();

    return projects.map((project) => this.toPublicCard(project));
  }

  async findPublicApprovedByMemberId(
    userId: string,
  ): Promise<PublicProjectCard[]> {
    const projects = await this.projectsRepository
      .createQueryBuilder('project')
      .innerJoin('project.members', 'member', 'member.id = :userId', {
        userId,
      })
      .innerJoin('project.publicationStatus', 'status')
      .leftJoinAndSelect('project.category', 'category')
      .leftJoinAndSelect('project.technologies', 'technologies')
      .leftJoinAndSelect('project.multimedia', 'multimedia')
      .where('status.name = :approved', {
        approved: PublicationStatusName.APPROVED,
      })
      .andWhere('project.isPublic = true')
      .orderBy('project.year', 'DESC')
      .addOrderBy('project.id', 'DESC')
      .getMany();

    return projects.map((project) => this.toPublicCard(project));
  }

  async findPublicYears(): Promise<number[]> {
    const rows = await this.projectsRepository
      .createQueryBuilder('project')
      .innerJoin('project.publicationStatus', 'status')
      .select('DISTINCT project.year', 'year')
      .where('status.name = :approved', { approved: PublicationStatusName.APPROVED })
      .andWhere('project.isPublic = true')
      .orderBy('project.year', 'DESC')
      .getRawMany<{ year: number }>();

    return rows.map((row) => row.year);
  }

  async findPublicCategories(): Promise<{ id: number; name: string }[]> {
    const rows = await this.projectsRepository
      .createQueryBuilder('project')
      .innerJoin('project.publicationStatus', 'status')
      .innerJoin('project.category', 'category')
      .select(['category.id AS id', 'category.name AS name'])
      .where('status.name = :approved', {
        approved: PublicationStatusName.APPROVED,
      })
      .andWhere('project.isPublic = true')
      .groupBy('category.id')
      .addGroupBy('category.name')
      .orderBy('category.name', 'ASC')
      .getRawMany<{ id: number; name: string }>();

    return rows.map((row) => ({ id: Number(row.id), name: row.name }));
  }

  async findPublicTechnologies(): Promise<{ id: number; name: string }[]> {
    const rows = await this.projectsRepository
      .createQueryBuilder('project')
      .innerJoin('project.publicationStatus', 'status')
      .innerJoin('project.technologies', 'technology')
      .select(['technology.id AS id', 'technology.name AS name'])
      .where('status.name = :approved', {
        approved: PublicationStatusName.APPROVED,
      })
      .andWhere('project.isPublic = true')
      .groupBy('technology.id')
      .addGroupBy('technology.name')
      .orderBy('technology.name', 'ASC')
      .getRawMany<{ id: number; name: string }>();

    return rows.map((row) => ({ id: Number(row.id), name: row.name }));
  }

  private sortedMedia(project: Project) {
    return [...project.multimedia].sort(
      (a, b) => a.displayOrder - b.displayOrder,
    );
  }

  private toPublicCard(project: Project): PublicProjectCard {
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

  async findAllForAdmin(
    query: FindAdminProjectsQueryDto,
  ): Promise<PaginatedResult<AdminProjectRow>> {
    const { skip, take } = query;
    const search = query.search?.trim();

    const qb = this.projectsRepository
      .createQueryBuilder('project')
      .innerJoinAndSelect('project.publicationStatus', 'status')
      .innerJoin('project.creator', 'creator')
      .addSelect(['creator.id', 'creator.firstName', 'creator.lastName']);

    if (search) {
      qb.andWhere(
        `(project.title ILIKE :search
          OR creator.firstName ILIKE :search
          OR creator.lastName ILIKE :search
          OR (creator.firstName || ' ' || creator.lastName) ILIKE :search)`,
        { search: `%${escapeLike(search)}%` },
      );
    }
    if (query.status) {
      qb.andWhere('status.name = :status', { status: query.status });
    }
    if (query.visibility) {
      qb.andWhere('project.isPublic = :isPublic', {
        isPublic: query.visibility === 'public',
      });
    }
    if (query.order) {
      qb.orderBy('project.year', query.order === 'asc' ? 'ASC' : 'DESC').addOrderBy(
        'project.createdAt',
        'DESC',
      );
    } else {
      qb.orderBy('project.createdAt', 'DESC');
    }

    const [projects, total] = await qb
      .addOrderBy('project.id', 'DESC')
      .skip(skip)
      .take(take)
      .getManyAndCount();

    return paginate(
      projects.map((project) => ({
        id: project.id,
        title: project.title,
        year: project.year,
        isPublic: project.isPublic,
        status: project.publicationStatus.name,
        creator: {
          id: project.creator.id,
          firstName: project.creator.firstName,
          lastName: project.creator.lastName,
        },
      })),
      total,
      query,
    );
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
