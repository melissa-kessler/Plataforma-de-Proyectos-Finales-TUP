import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { TechnologiesPolicy } from './technologies.policy';
import { TechnologiesService } from './technologies.service';
import { CreateTechnologyDto } from './dto/create-technology.dto';
import { UpdateTechnologyDto } from './dto/update-technology.dto';

@ApiTags('Technologies')
@Controller('technologies')
export class TechnologiesController {
  constructor(private readonly technologiesService: TechnologiesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List technologies (for filters and forms)' })
  findAll() {
    return this.technologiesService.findAll();
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get a technology by id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.technologiesService.findOne(id);
  }

  @Post()
  @Can(TechnologiesPolicy, 'create')
  @ApiOperation({ summary: 'Create a technology (admin)' })
  create(@Body() dto: CreateTechnologyDto) {
    return this.technologiesService.create(dto);
  }

  @Patch(':id')
  @Can(TechnologiesPolicy, 'update')
  @ApiOperation({ summary: 'Update a technology (admin)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTechnologyDto,
  ) {
    return this.technologiesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Can(TechnologiesPolicy, 'remove')
  @ApiOperation({
    summary: 'Remove a technology (admin)',
    description: 'Projects using this technology just lose that link.',
  })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.technologiesService.remove(id);
  }
}