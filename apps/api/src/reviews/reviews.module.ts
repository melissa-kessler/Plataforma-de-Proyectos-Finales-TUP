import { Module } from '@nestjs/common';
import { ReviewPolicy } from './review.policy';
import { ReviewsController } from './reviews.controller';
import { ReviewsService } from './reviews.service';

@Module({
  controllers: [ReviewsController],
  providers: [ReviewsService, ReviewPolicy],
})
export class ReviewsModule {}