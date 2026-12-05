import { Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersService } from '../users/users.service';
import { UserStatus } from '../users/entities/user.entity';
import type { SignUpDto } from './dto/sign-up.dto';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(signUpDto: SignUpDto) {
    const { password, ...userData } = signUpDto;

    const passwordHash = await this.passwordHasher.hash(password);

    return this.usersService.create({
      ...userData,
      password: passwordHash,
    });
  }

  async verify(email: string, password: string) {
    const found = await this.usersService.findCredentials(email);
    const valid = await this.passwordHasher.verify(password, found?.password);

    if (!valid || !found?.password) {
      return null;
    }

    if (
      found.status === UserStatus.ACTIVE &&
      this.passwordHasher.needsRehash(found.password)
    ) {
      const newHash = await this.passwordHasher.hash(password);
      await this.usersService.updatePassword(found.id, newHash);
    }

    const { password: _, ...safeUser } = found;
    return safeUser;
  }
}
