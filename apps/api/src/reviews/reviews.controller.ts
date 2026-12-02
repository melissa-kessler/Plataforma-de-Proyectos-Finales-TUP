import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { ReviewPolicy } from './review.policy';
import { ReviewsService } from './reviews.service';
import { DecideReviewDto } from './dto/decide-review.dto';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  /** GET /api/reviews/queue: bandeja del docente */
  @Get('queue')
  @Can(ReviewPolicy, 'viewQueue')
  findQueue() {
    return this.reviewsService.findQueue();
  }

  /** POST /api/reviews/:projectId/decision: dictaminar un proyecto */
  @Post(':projectId/decision')
  @Can(ReviewPolicy, 'decide')
  decide(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Body() dto: DecideReviewDto,
  ) {
    return this.reviewsService.decide(projectId, dto);
  }
}