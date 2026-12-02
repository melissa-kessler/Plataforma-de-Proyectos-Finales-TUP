import { Injectable } from '@nestjs/common';
import { DecideReviewDto } from './dto/decide-review.dto';

@Injectable()
export class ReviewsService {
  // TODO: traer los proyectos en estado pending
  findQueue() {
    return [];
  }

  // TODO: guardar el dictamen, cambiar el estado y registrar el historial
  decide(projectId: number, dto: DecideReviewDto) {
    return { projectId, ...dto };
  }
}