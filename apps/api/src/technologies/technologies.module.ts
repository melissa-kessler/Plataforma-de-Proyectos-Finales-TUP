import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Technology } from './entities/technology.entity';
import { TechnologiesController } from './technologies.controller';
import { TechnologiesService } from './technologies.service';
import { TechnologiesPolicy } from './technologies.policy';

@Module({
  imports: [TypeOrmModule.forFeature([Technology])],
  controllers: [TechnologiesController],
  providers: [TechnologiesService, TechnologiesPolicy],
  exports: [TechnologiesService],
})
export class TechnologiesModule {}