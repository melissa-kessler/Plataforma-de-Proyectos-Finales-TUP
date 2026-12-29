import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from '../categories/entities/category.entity';
import { Project } from '../projects/entities/project.entity';
import { PublicationStatus } from '../publication-statuses/entities/publication-status.entity';
import { Technology } from '../technologies/entities/technology.entity';
import { User } from '../users/entities/user.entity';
import { StudentProjectPolicy } from './student-project.policy';
import { StudentProjectsController } from './student-projects.controller';
import { StudentProjectsService } from './student-projects.service';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, PublicationStatus, Category, Technology, User]),
    AuditLogsModule,
  ],
  controllers: [StudentProjectsController],
  providers: [StudentProjectsService, StudentProjectPolicy],
})
export class StudentProjectsModule {}
