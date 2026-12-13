import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserPolicy } from './user.policy';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { ProfilesModule } from '../profiles/profiles.module';
import { AccountApprovedMail } from './mails/account-approved.mail';

@Module({
  imports: [TypeOrmModule.forFeature([User]), ProfilesModule],
  controllers: [UsersController],
  providers: [UsersService, UserPolicy, AccountApprovedMail],
  exports: [UsersService],
})
export class UsersModule {}
