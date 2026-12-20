import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PublicationStatus } from './entities/publication-status.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PublicationStatus])],
  exports: [TypeOrmModule],
})
export class PublicationStatusesModule {}