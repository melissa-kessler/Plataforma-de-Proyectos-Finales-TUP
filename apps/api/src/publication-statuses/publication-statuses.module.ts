import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PublicationStatus } from './entities/publication-status.entity';
import { PublicationStatusesSeeder } from './publication-statuses.seeder';

@Module({
  imports: [TypeOrmModule.forFeature([PublicationStatus])],
  providers: [PublicationStatusesSeeder],
  exports: [TypeOrmModule],
})
export class PublicationStatusesModule {}