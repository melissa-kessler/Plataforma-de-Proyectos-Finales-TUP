import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import type { SafeUser } from '../users/entities/user.entity';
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

    /** GET /api/reviews/mine: proyectos del alumno logueado */
  @Get('mine')
  @Can(ReviewPolicy, 'viewOwn')
  findMine(@CurrentUser() user: SafeUser) {
    return this.reviewsService.findMine(user);
  }

    /** GET /api/reviews/mine/:projectId: detalle de un proyecto del alumno */
  @Get('mine/:projectId')
  @Can(ReviewPolicy, 'viewOwn')
  findMyDetail(
    @Param('projectId', ParseIntPipe) projectId: number,
    @CurrentUser() user: SafeUser,
  ) {
    return this.reviewsService.findMyDetail(projectId, user);
  }

  /** GET /api/reviews/:projectId/history: historial de dictámenes */
  @Get(':projectId/history')
  @Can(ReviewPolicy, 'viewQueue') // TODO: que el alumno dueño también lo pueda ver
  findHistory(@Param('projectId', ParseIntPipe) projectId: number) {
    return this.reviewsService.findHistory(projectId);
  }

  /** POST /api/reviews/:projectId/decision: dictaminar un proyecto */
  @Post(':projectId/decision')
  @Can(ReviewPolicy, 'decide')
  decide(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Body() dto: DecideReviewDto,
    @CurrentUser() user: SafeUser,
  ) {
    return this.reviewsService.decide(projectId, dto, user);
  }

  /** GET /api/reviews/:projectId: detalle del proyecto para revisar */
  @Get(':projectId')
  @Can(ReviewPolicy, 'viewQueue')
  findDetail(@Param('projectId', ParseIntPipe) projectId: number) {
    return this.reviewsService.findDetail(projectId);
  }



}



