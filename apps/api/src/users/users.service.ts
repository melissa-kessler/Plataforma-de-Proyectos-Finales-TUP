import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole, UserStatus } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const email = createUserDto.email.trim().toLowerCase();

    const exists = await this.usersRepository.existsBy({ email });

    if (exists) {
      throw new ConflictException(
        `El usuario con email ${createUserDto.email} ya existe`,
      );
    }

    const user = this.usersRepository.create({ ...createUserDto, email });

    const saved = await this.usersRepository.save(user);
    const { password, ...safeUser } = saved;

    return safeUser;
  }

  findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  findPublicStudents(): Promise<User[]> {
    return this.usersRepository.find({
      where: { role: UserRole.STUDENT, status: UserStatus.ACTIVE },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
    });
  }

  async findPublicStudentById(id: string) {
    const student = await this.usersRepository.findOne({
      where: {
        id,
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
    });

    if (!student) {
      throw new NotFoundException(`Estudiante con id ${id} no encontrado`);
    }

    return student;
  }

  findPending(): Promise<User[]> {
    return this.usersRepository.find({ where: { status: UserStatus.PENDING } });
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ id });
  }

  async findOneOrFail(id: string): Promise<User> {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException(`Usuario con id ${id} no encontrado`);
    }

    return user;
  }

  findnCredentials(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOneOrFail(id);

    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const emailExists = await this.usersRepository.existsBy({
        email: updateUserDto.email,
      });

      if (emailExists) {
        throw new ConflictException(
          `El usuario con email ${updateUserDto.email} ya existe`,
        );
      }
    }

    return this.usersRepository.save(user);
  }

  async remove(id: string) {
    const user = await this.findOneOrFail(id);

    if (user.status === UserStatus.SUSPENDED) {
      return user;
    }

    user.status = UserStatus.SUSPENDED;

    const saved = await this.usersRepository.save(user);
    const { password, ...safeUser } = saved;

    return safeUser;
  }
}
