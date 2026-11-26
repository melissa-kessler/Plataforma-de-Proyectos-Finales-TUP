import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { CredentialsService } from './credentials.service';
import { JwtAuthProvider } from './jwt.provider';

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [JwtAuthProvider, CredentialsService],
})
export class AuthModule {}
