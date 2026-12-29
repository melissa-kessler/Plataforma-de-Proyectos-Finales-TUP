import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserPolicy } from './user.policy';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { ProfilesModule } from '../profiles/profiles.module';
import { AccountApprovedMail } from './mails/account-approved.mail';
import { AccountCreatedMail } from './mails/account-created.mail';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]), ProfilesModule, AuditLogsModule],
  controllers: [UsersController],
  providers: [
    UsersService,
    UserPolicy,
    AccountApprovedMail,
    AccountCreatedMail,
  ],
  exports: [UsersService],
})
export class UsersModule {}
