import { Body, Controller, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import type { SafeUser } from '../users/entities/user.entity';
import { SaveProjectDto } from './dto/save-project.dto';
import { SubmitProjectDto } from './dto/submit-project.dto';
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

  /** GET /api/my-projects/:projectId: datos para el formulario de edición */
  @Get(':projectId')
  @Can(StudentProjectPolicy, 'manageOwn')
  findForEdit(@Param('projectId', ParseIntPipe) projectId: number, @CurrentUser() user: SafeUser) {
    return this.studentProjectsService.findForEdit(projectId, user);
  }

  /** PUT /api/my-projects/:projectId: guardar cambios (borrador, observado o aprobado) */
  @Put(':projectId')
  @Can(StudentProjectPolicy, 'manageOwn')
  update(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Body() dto: SaveProjectDto,
    @CurrentUser() user: SafeUser,
  ) {
    return this.studentProjectsService.update(projectId, dto, user);
  }

  /** POST /api/my-projects/:projectId/submit: enviar (o reenviar) a revisión */
  @Post(':projectId/submit')
  @Can(StudentProjectPolicy, 'manageOwn')
  submit(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Body() dto: SubmitProjectDto,
    @CurrentUser() user: SafeUser,
  ) {
    return this.studentProjectsService.submit(projectId, dto, user);
  }
}
