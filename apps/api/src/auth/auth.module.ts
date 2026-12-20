import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { CredentialsService } from './credentials.service';
import { JwtAuthProvider } from './jwt.provider';
import { PasswordResetMail } from './mails/password-reset.mail';
import { PasswordResetController } from './password-reset.controller';
import { PasswordResetMailer } from './password-reset.mailer';
import {
  SessionEntity,
  RefreshTokenEntity,
  EmailTokenEntity,
} from './entities/auth-tokens.entities';
import { TypeOrmAuthenticationStore } from './typeorm-authentication.store';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SessionEntity,
      RefreshTokenEntity,
      EmailTokenEntity,
    ]),
    UsersModule,
  ],
  controllers: [AuthController, PasswordResetController],
  providers: [
    JwtAuthProvider,
    CredentialsService,
    PasswordResetMail,
    PasswordResetMailer,
    TypeOrmAuthenticationStore,
  ],
})
export class AuthModule {}
