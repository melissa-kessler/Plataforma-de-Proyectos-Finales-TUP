import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '@nestjs/authentication';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { SearchProjectDto } from './dto/search-project.dto';
import { PublicProjectCard } from './types/public-project-card.type';
import { FindAdminProjectsQueryDto } from './dto/find-admin-projects-query.dto';
import { Can } from '@nestjs/authorization';
import { ProjectPolicy } from './project.policy';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Public()
  @Get('catalog')
  @ApiOperation({ summary: 'Public catalog: approved projects with public visibility' })
  findPublicApproved(@Query() query: SearchProjectDto) {
    return this.projectsService.findPublicApproved(query);
  }

  @Public()
  @Get('catalog/latest')
  @ApiOperation({
    summary: 'Get the latest approved public projects (for the home page)',
  })
  findLatestPublic(): Promise<PublicProjectCard[]> {
    return this.projectsService.findLatestPublicApproved(3);
  }

  @Public()
  @Get('catalog/years')
  @ApiOperation({ summary: 'List of years with at least one approved public project' })
  findPublicYears() {
    return this.projectsService.findPublicYears();
  }

  @Public()
  @Get('catalog/categories')
  @ApiOperation({ summary: 'List of categories with at least one approved public project' })
  findPublicCategories() {
    return this.projectsService.findPublicCategories();
  }

  @Public()
  @Get('catalog/technologies')
  @ApiOperation({ summary: 'List of technologies used in at least one approved public project' })
  findPublicTechnologies() {
    return this.projectsService.findPublicTechnologies();
  }

  @Public()
  @Get('catalog/:id')
  @ApiOperation({ summary: 'Detail of a project from the public catalog' })
  findPublicById(@Param('id', ParseIntPipe) id: number) {
    return this.projectsService.findPublicById(id);
  }

  @Get('admin')
  @Can(ProjectPolicy, 'viewAll')
  @ApiOperation({ summary: 'Admin list of all projects' })
  findAllForAdmin(@Query() query: FindAdminProjectsQueryDto) {
    return this.projectsService.findAllForAdmin(query);
  }

  // @Post()
  // create(@Body() createProjectDto: CreateProjectDto) {
  //   return this.projectsService.create(createProjectDto);
  // }

  // @Get()
  // findAll() {
  //   return this.projectsService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.projectsService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto) {
  //   return this.projectsService.update(+id, updateProjectDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.projectsService.remove(+id);
  // }
}
