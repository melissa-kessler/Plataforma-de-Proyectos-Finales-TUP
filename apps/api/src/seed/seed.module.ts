import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { SeedService } from './seed.service';
import { PublicationStatus } from '../publication-statuses/entities/publication-status.entity';
import { Multimedia } from '../multimedia/entities/multimedia.entity';
import { Category } from '../categories/entities/category.entity';
import { Project } from '../projects/entities/project.entity';
import { Technology } from '../technologies/entities/technology.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      PublicationStatus,
      Category,
      Technology,
      Project,
      Multimedia,
    ]),
  ],
  providers: [SeedService],
})
export class SeedModule {}
