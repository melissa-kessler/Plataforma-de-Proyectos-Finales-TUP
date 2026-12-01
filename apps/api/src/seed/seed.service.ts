import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PasswordHasher } from '@nestjs/authentication';
import { Repository } from 'typeorm';
import { User, UserRole, UserStatus } from '../users/entities/user.entity';
import { PublicationStatus } from '../publication-statuses/entities/publication-status.entity';
import { PublicationStatusName } from '../publication-statuses/publication-statuses.constants';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(PublicationStatus)
    private readonly statusRepository: Repository<PublicationStatus>,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async run(): Promise<void> {
    await this.seedPublicationStatuses();
    await this.seedUsers();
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

    const result = await this.usersRepository
      .createQueryBuilder()
      .insert()
      .into(User)
      .values(users)
      .orIgnore()
      .execute();

    this.logger.log(
      `Seed completada (${result.identifiers.filter(Boolean).length} usuarios insertados).`,
    );
  }
}