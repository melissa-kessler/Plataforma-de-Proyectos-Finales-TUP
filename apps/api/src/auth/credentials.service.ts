import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(createUserDto: CreateUserDto) {
    const { password, ...userData } = createUserDto;

    const passwordHash = await this.passwordHasher.hash(password);

    return await this.usersService.create({
      ...userData,
      password: passwordHash,
    });
  }

  async verify(email: string, password: string) {
    const found = await this.usersService.findnCredentials(email);
    const valid = await this.passwordHasher.verify(password, found?.password);

    if (!valid || !found?.password) {
      return null;
    }

    // TODO: Implementar rehashing de contraseña si es necesario
    // if (this.passwordHasher.needsRehash(found.password)) {
    //   const newHash = await this.passwordHasher.hash(password);
    //   await this.passwordHasher.updatePasswordHash(found.id, newHash);
    // }

    const { password: _, ...safeUser } = found;
    return safeUser;
  }
}
