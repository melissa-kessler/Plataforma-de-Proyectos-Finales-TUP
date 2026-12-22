import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from '../projects/entities/project.entity';
import { PublicationStatus } from '../publication-statuses/entities/publication-status.entity';
import { Review } from './entities/review.entity';
import { ReviewPolicy } from './review.policy';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';

@Module({
  imports: [TypeOrmModule.forFeature([Project, PublicationStatus, Review])],
  controllers: [ReviewsController],
  providers: [ReviewsService, ReviewPolicy],
})
export class ReviewsModule {}