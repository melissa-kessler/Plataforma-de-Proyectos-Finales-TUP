import { Body, Controller, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import type { SafeUser } from '../users/entities/user.entity';
import { SaveProjectDto } from './dto/save-project.dto';
import { StudentProjectPolicy } from './student-project.policy';
import { StudentProjectsService } from './student-projects.service';

@Controller('my-projects')
export class StudentProjectsController {
  constructor(private readonly studentProjectsService: StudentProjectsService) {}

  /** POST /api/my-projects: crear un proyecto como borrador */
  @Post()
  @Can(StudentProjectPolicy, 'manageOwn')
  create(@Body() dto: SaveProjectDto, @CurrentUser() user: SafeUser) {
    return this.studentProjectsService.create(dto, user);
  }
}
