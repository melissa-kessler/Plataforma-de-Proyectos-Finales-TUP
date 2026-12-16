import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ArrayContains, In, Repository } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { Project } from '../projects/entities/project.entity';
import { PublicationStatus } from '../publication-statuses/entities/publication-status.entity';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';
import { Technology } from '../technologies/entities/technology.entity';
import { User, UserRole, UserStatus, type SafeUser } from '../users/entities/user.entity';
import { SaveProjectDto } from './dto/save-project.dto';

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

    return { id: project.id, status: draft.name };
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
