import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from '../projects/entities/project.entity';
import { ReviewPolicy } from './review.policy';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';

@Module({
  imports: [TypeOrmModule.forFeature([Project])],
  controllers: [ReviewsController],
  providers: [ReviewsService, ReviewPolicy],
})
export class ReviewsModule {}