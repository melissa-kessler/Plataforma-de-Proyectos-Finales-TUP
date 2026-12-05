import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PasswordHasher } from '@nestjs/authentication';
import { Repository } from 'typeorm';
import { User, UserRole, UserStatus } from '../users/entities/user.entity';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async run(): Promise<void> {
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
