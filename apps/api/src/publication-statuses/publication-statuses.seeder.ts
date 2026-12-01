import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PublicationStatus } from './entities/publication-status.entity';
import { PublicationStatusName } from './publication-statuses.constants';

@Injectable()
export class PublicationStatusesSeeder implements OnModuleInit {
  constructor(
    @InjectRepository(PublicationStatus)
    private readonly statusRepository: Repository<PublicationStatus>,
  ) {}

  async onModuleInit() {
    await this.statusRepository.upsert(
      Object.values(PublicationStatusName).map((name) => ({ name })),
      ['name'],
    );
  }
}