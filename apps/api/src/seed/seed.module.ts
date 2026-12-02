import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { SeedService } from './seed.service';
import { PublicationStatus } from '../publication-statuses/entities/publication-status.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, PublicationStatus])],
  providers: [SeedService],
})
export class SeedModule {}
