import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { ArrayContains, Not, Repository } from 'typeorm';
import { TokenService } from '@nestjs/authentication';
import { Mailer } from '@nestjs/mail';
import {
  type PublicStudent,
  type SafeUser,
  type SafeUserWithProfile,
  User,
  UserRole,
  UserStatus,
} from './entities/user.entity';
import type { CreateUserDto } from './dto/create-user.dto';
import type { UpdateUserDto } from './dto/update-user.dto';
import type { UpdateUserRolesDto } from './dto/update-user-roles.dto';
import type { PaginationDto } from '../common/dto/pagination.dto';
import type { ApproveUserDto } from './dto/approve-user.dto';
import { paginate, type PaginatedResult } from '../common/pagination';
import { ProfilesService } from '../profiles/profiles.service';
import { AccountApprovedMail } from './mails/account-approved.mail';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    private readonly tokenService: TokenService,
    private readonly profilesService: ProfilesService,
    private readonly mailer: Mailer,
    private readonly configService: ConfigService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<SafeUser> {
    const email = createUserDto.email.trim().toLowerCase();

    const exists = await this.usersRepository.existsBy({ email });

    if (exists) {
      throw new ConflictException(`El usuario con email ${email} ya existe`);
    }

    const user = this.usersRepository.create({ ...createUserDto, email });

    const saved = await this.usersRepository.save(user);
    const { password: _, ...safeUser } = saved;

    return safeUser;
  }

  async findAll(pagination: PaginationDto): Promise<PaginatedResult<SafeUser>> {
    const { skip, take } = pagination;

    const [data, total] = await this.usersRepository.findAndCount({
      where: { status: Not(UserStatus.PENDING) },
      skip,
      take,
      order: { createdAt: 'DESC', id: 'ASC' },
    });

    return paginate(data, total, pagination);
  }

  async findPending(
    pagination: PaginationDto,
  ): Promise<PaginatedResult<SafeUser>> {
    const { skip, take } = pagination;

    const [data, total] = await this.usersRepository.findAndCount({
      where: { status: UserStatus.PENDING },
      skip,
      take,
      order: { createdAt: 'DESC', id: 'ASC' },
    });

    return paginate(data, total, pagination);
  }

  async findPublicStudents(
    pagination: PaginationDto,
  ): Promise<PaginatedResult<PublicStudent>> {
    const { skip, take } = pagination;

    const [data, total] = await this.usersRepository.findAndCount({
      where: {
        roles: ArrayContains([UserRole.STUDENT]),
        status: UserStatus.ACTIVE,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
      skip,
      take,
      order: { createdAt: 'DESC', id: 'ASC' },
    });

    return paginate(data, total, pagination);
  }

  async findPublicStudentById(id: string): Promise<PublicStudent> {
    const student = await this.usersRepository.findOne({
      where: {
        id,
        roles: ArrayContains([UserRole.STUDENT]),
        status: UserStatus.ACTIVE,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
      },
    });

    if (!student) {
      throw new NotFoundException(`Estudiante con id ${id} no encontrado`);
    }

    return student;
  }

  findById(id: string): Promise<SafeUser | null> {
    return this.usersRepository.findOneBy({ id });
  }

  async findOneOrFail(id: string): Promise<SafeUser> {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }

    return user;
  }

  async findOneWithProfile(id: string): Promise<SafeUserWithProfile> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: { profile: true },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }

    return {
      ...user,
      profile: user.profile ?? null,
    };
  }

  findCredentials(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<SafeUser> {
    const user = await this.findOneOrFail(id);

    if (updateUserDto.firstName != null) {
      user.firstName = updateUserDto.firstName;
    }

    if (updateUserDto.lastName != null) {
      user.lastName = updateUserDto.lastName;
    }

    if (updateUserDto.email != null) {
      const email = updateUserDto.email.trim().toLowerCase();

      if (email !== user.email) {
        const emailExists = await this.usersRepository.existsBy({ email });

        if (emailExists) {
          throw new ConflictException(
            `El usuario con email ${email} ya existe`,
          );
        }

        user.email = email;
      }
    }

    return this.usersRepository.save(user);
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.usersRepository.update(id, { password: passwordHash });
  }

  async approve(
    id: string,
    approveUserDto?: ApproveUserDto,
  ): Promise<SafeUser> {
    const user = await this.findOneOrFail(id);

    if (user.status !== UserStatus.PENDING) {
      throw new ConflictException(
        `El usuario con id ${id} no está pendiente de aprobación`,
      );
    }

    user.status = UserStatus.ACTIVE;

    if (approveUserDto?.roles) {
      user.roles = approveUserDto.roles;
    }

    const saved = await this.usersRepository.save(user);
    const isPublic = saved.roles.includes(UserRole.STUDENT);

    await this.profilesService.createDefault(saved.id, isPublic);

    const frontendUrl = this.configService
      .get<string>('FRONTEND_URL', 'http://localhost:3000')
      .replace(/\/+$/, '');
    const loginUrl = `${frontendUrl}/login`;

    try {
      await this.mailer.send(AccountApprovedMail, {
        to: saved.email,
        data: {
          firstName: saved.firstName,
          loginUrl,
        },
      });
    } catch (error) {
      this.logger.error(
        `No se pudo enviar el correo de aprobación a ${saved.email}`,
        error instanceof Error ? error.stack : String(error),
      );
    }

    return saved;
  }

  async reject(id: string): Promise<void> {
    const user = await this.findOneOrFail(id);

    if (user.status !== UserStatus.PENDING) {
      throw new ConflictException(
        `El usuario con id ${id} no está pendiente de aprobación`,
      );
    }

    await this.usersRepository.delete(user.id);
  }

  async updateRoles(
    id: string,
    updateUserRolesDto: UpdateUserRolesDto,
  ): Promise<SafeUser> {
    const user = await this.findOneOrFail(id);

    if (user.status === UserStatus.PENDING) {
      throw new ConflictException(
        `No se pueden cambiar los roles de un usuario pendiente de aprobación`,
      );
    }

    user.roles = updateUserRolesDto.roles;
    const saved = await this.usersRepository.save(user);

    if (saved.roles.includes(UserRole.STUDENT)) {
      await this.profilesService.createDefault(saved.id, true);
    }

    await this.tokenService.revokeAll(saved.id);

    return saved;
  }

  async reactivate(id: string): Promise<SafeUser> {
    const user = await this.findOneOrFail(id);

    if (user.status !== UserStatus.SUSPENDED) {
      throw new ConflictException(`El usuario con id ${id} no está suspendido`);
    }

    user.status = UserStatus.ACTIVE;

    return this.usersRepository.save(user);
  }

  async suspend(id: string): Promise<SafeUser> {
    const user = await this.findOneOrFail(id);

    if (user.status === UserStatus.SUSPENDED) {
      throw new ConflictException(`El usuario con id ${id} ya está suspendido`);
    }

    user.status = UserStatus.SUSPENDED;
    const saved = await this.usersRepository.save(user);

    await this.tokenService.revokeAll(saved.id);

    return saved;
  }
}
