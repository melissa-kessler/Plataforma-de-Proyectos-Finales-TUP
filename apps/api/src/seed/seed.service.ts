import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PasswordHasher } from '@nestjs/authentication';
import { In, Repository } from 'typeorm';
import { User, UserRole, UserStatus } from '../users/entities/user.entity';
import { Profile } from '../profiles/entities/profile.entity';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Profile)
    private readonly profilesRepository: Repository<Profile>,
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
}
