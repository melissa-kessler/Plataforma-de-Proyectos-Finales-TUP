import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PasswordHasher } from '@nestjs/authentication';
import { In, Repository } from 'typeorm';
import { User, UserRole, UserStatus } from '../users/entities/user.entity';
import { PublicationStatus } from '../publication-statuses/entities/publication-status.entity';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';
import { Multimedia } from '../multimedia/entities/multimedia.entity';
import { Project } from '../projects/entities/project.entity';
import { Technology } from '../technologies/entities/technology.entity';
import { Category } from '../categories/entities/category.entity';
import { Profile } from '../profiles/entities/profile.entity';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(PublicationStatus)
    private readonly statusRepository: Repository<PublicationStatus>,
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
    @InjectRepository(Technology)
    private readonly technologiesRepository: Repository<Technology>,
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
    @InjectRepository(Multimedia)
    private readonly multimediaRepository: Repository<Multimedia>,
    @InjectRepository(Profile)
    private readonly profilesRepository: Repository<Profile>,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async run(): Promise<void> {
    await this.seedUsers();
    await this.seedPublicationStatuses();
    await this.seedCategoriesAndTechnologies();
    await this.seedProjects();
  }

  private async seedUsers(): Promise<void> {
    const password = await this.passwordHasher.hash('password1234');

    const users = [
      {
        firstName: 'Administrador',
        lastName: 'Sistema',
        email: 'admin@utn.edu.ar',
        password,
        roles: [UserRole.ADMIN],
        status: UserStatus.ACTIVE,
      },
      {
        firstName: 'Docente',
        lastName: 'Prueba',
        email: 'docente@utn.edu.ar',
        password,
        roles: [UserRole.PROFESSOR],
        status: UserStatus.ACTIVE,
      },
      {
        firstName: 'Alumno',
        lastName: 'Prueba',
        email: 'alumno@utn.edu.ar',
        password,
        roles: [UserRole.STUDENT],
        status: UserStatus.ACTIVE,
      },
    ];

    const usersResult = await this.usersRepository
      .createQueryBuilder()
      .insert()
      .into(User)
      .values(users)
      .orIgnore()
      .execute();

    const seededUsers = await this.usersRepository.find({
      where: { email: In(users.map((user) => user.email)) },
      select: { id: true, roles: true },
    });

    const profiles = seededUsers.map((user) => ({
      userId: user.id,
      isPublic: user.roles.includes(UserRole.STUDENT),
    }));

    const profilesResult = await this.profilesRepository
      .createQueryBuilder()
      .insert()
      .into(Profile)
      .values(profiles)
      .orIgnore()
      .execute();

    this.logger.log(
      `Seed completada (${usersResult.identifiers.filter(Boolean).length} usuarios y ${profilesResult.identifiers.filter(Boolean).length} perfiles insertados).`,
    );
  }

  private async seedPublicationStatuses(): Promise<void> {
    const statuses = Object.values(PublicationStatusName).map((name) => ({
      name,
    }));

    const result = await this.statusRepository
      .createQueryBuilder()
      .insert()
      .into(PublicationStatus)
      .values(statuses)
      .orIgnore()
      .execute();

    this.logger.log(
      `Estados de publicación: ${result.identifiers.filter(Boolean).length} insertados.`,
    );
  }

  private async seedCategoriesAndTechnologies(): Promise<void> {
    const CATEGORIES = ['Web', 'Móvil', 'Escritorio', 'Datos'];
    const TECHNOLOGIES = [
      'React',
      'NestJS',
      'PostgreSQL',
      'TypeScript',
      'Flutter',
      'Python',
      'Java',
    ];
    
    await this.categoriesRepository
      .createQueryBuilder()
      .insert()
      .into(Category)
      .values(CATEGORIES.map((name) => ({ name })))
      .orIgnore()
      .execute();

    await this.technologiesRepository
      .createQueryBuilder()
      .insert()
      .into(Technology)
      .values(TECHNOLOGIES.map((name) => ({ name })))
      .orIgnore()
      .execute();

    this.logger.log('Categorías y tecnologías cargadas.');
  }

  private async seedProjects(): Promise<void> {
    const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/600`;

    const PROJECTS = [
      {
        title: 'Sistema de turnos para clínica',
        description:
          'Aplicación web para gestionar turnos médicos con recordatorios por correo y panel para secretarias.',
        year: 2026,
        category: 'Web',
        technologies: ['React', 'NestJS', 'PostgreSQL'],
        status: PublicationStatusName.APPROVED,
        isPublic: true,
        images: [img('turnos1'), img('turnos2')],
      },
      {
        title: 'App de seguimiento de hábitos',
        description:
          'Aplicación móvil para registrar hábitos diarios y visualizar estadísticas semanales.',
        year: 2026,
        category: 'Móvil',
        technologies: ['Flutter'],
        status: PublicationStatusName.APPROVED,
        isPublic: true,
        images: [img('habitos1')],
      },
      {
        title: 'Gestor de inventario de escritorio',
        description:
          'Programa de escritorio para controlar stock, proveedores y ventas de un comercio chico.',
        year: 2025,
        category: 'Escritorio',
        technologies: ['Java', 'PostgreSQL'],
        status: PublicationStatusName.APPROVED,
        isPublic: true,
        images: [img('inventario1'), img('inventario2'), img('inventario3')],
      },
      {
        title: 'Dashboard de datos abiertos',
        description:
          'Panel interactivo que consume datos abiertos de la provincia y los muestra en gráficos y mapas.',
        year: 2024,
        category: 'Datos',
        technologies: ['Python', 'React', 'TypeScript'],
        status: PublicationStatusName.APPROVED,
        isPublic: true,
        images: [],
      },
      {
        title: 'Proyecto aprobado pero privado',
        description: 'No debe aparecer en el catálogo público.',
        year: 2026,
        category: 'Web',
        technologies: ['TypeScript'],
        status: PublicationStatusName.APPROVED,
        isPublic: false,
        images: [],
      },
      {
        title: 'Proyecto pendiente de revisión',
        description: 'No debe aparecer en el catálogo público.',
        year: 2026,
        category: 'Web',
        technologies: ['NestJS'],
        status: PublicationStatusName.PENDING,
        isPublic: true,
        images: [],
      },
    ];

    const student = await this.usersRepository.findOneByOrFail({
      email: 'alumno@utn.edu.ar',
    });
    const professor = await this.usersRepository.findOneByOrFail({
      email: 'docente@utn.edu.ar',
    });

    const statuses = new Map(
      (await this.statusRepository.find()).map((s) => [s.name, s]),
    );
    const categories = new Map(
      (await this.categoriesRepository.find()).map((c) => [c.name, c]),
    );
    const technologies = new Map(
      (await this.technologiesRepository.find()).map((t) => [t.name, t]),
    );

    let inserted = 0;

    for (const data of PROJECTS) {
      if (await this.projectsRepository.existsBy({ title: data.title })) {
        continue;
      }

      const now = new Date();
      const isPending = data.status === PublicationStatusName.PENDING;

      const project = await this.projectsRepository.save(
        this.projectsRepository.create({
          title: data.title,
          description: data.description,
          year: data.year,
          isPublic: data.isPublic,
          creator: student,
          reviewer: professor,
          category: categories.get(data.category) ?? null,
          publicationStatus: statuses.get(data.status),
          technologies: data.technologies.flatMap((name) => {
            const technology = technologies.get(name);
            return technology ? [technology] : [];
          }),
          submittedAt: now,
          reviewedAt: isPending ? null : now,
        }),
      );

      if (data.images.length) {
        await this.multimediaRepository.save(
          data.images.map((url, displayOrder) =>
            this.multimediaRepository.create({ url, displayOrder, project }),
          ),
        );
      }

      inserted++;
    }

    this.logger.log(`Proyectos de prueba: ${inserted} insertados.`);
  }
}