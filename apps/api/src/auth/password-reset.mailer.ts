import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  PasswordResetHandler,
  type PasswordResetLink,
} from '@nestjs/authentication';
import { Mailer } from '@nestjs/mail';
import { UsersService } from '../users/users.service';
import { PasswordResetMail } from './mails/password-reset.mail';

@Injectable()
export class PasswordResetMailer extends PasswordResetHandler {
  constructor(
    private readonly userService: UsersService,
    private readonly mailer: Mailer,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler('passwordReset', this);
  }

  async findUser(email: string) {
    const user = await this.userService.findCredentials(email);

    if (!user || user.status !== 'active') {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      passwordHash: user.password,
    };
  }

  async send(link: PasswordResetLink): Promise<void> {
    await this.mailer.send(PasswordResetMail, {
      to: link.email,
      data: link,
    });
  }

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    await this.userService.updatePassword(userId, passwordHash);
  }
}
