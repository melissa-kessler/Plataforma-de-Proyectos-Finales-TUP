import { Controller } from '@nestjs/common';
import { PublicationStatusesService } from './publication-statuses.service';

@Controller('publication-statuses')
export class PublicationStatusesController {
  constructor(private readonly publicationStatusesService: PublicationStatusesService) {}
}
