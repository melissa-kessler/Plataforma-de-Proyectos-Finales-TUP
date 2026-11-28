import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import { type SafeUser, UserStatus } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<SafeUser> {
  constructor(
    private readonly usersService: UsersService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate({ sub }: JwtClaims): Promise<SafeUser | null> {
    if (!sub) return null;

    const user = await this.usersService.findById(sub);

    if (!user || user.status !== UserStatus.ACTIVE) {
      return null;
    }

    return user;
  }
}
