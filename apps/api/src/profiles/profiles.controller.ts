import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import {
  ProfilesService,
  PublicSkill,
  type MyProfile,
  type PublicProfile,
  type PublicProfileDetail,
} from './profiles.service';
import { FindProfilesQueryDto } from './dto/find-profiles-query.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import type { PaginatedResult } from '../common/pagination';
import { Can } from '@nestjs/authorization';
import { FindProfileSkillsQueryDto } from './dto/find-profile-skills-query.dto';

@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Public()
  @Get()
  findPublic(
    @Query() query: FindProfilesQueryDto,
  ): Promise<PaginatedResult<PublicProfile>> {
    return this.profilesService.findPublic(query);
  }

  @Get('me')
  @Can.Anyone()
  findMine(@CurrentUser('id') userId: string): Promise<MyProfile> {
    return this.profilesService.findMine(userId);
  }

  @Patch('me')
  @Can.Anyone()
  updateMine(
    @CurrentUser('id') userId: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<MyProfile> {
    return this.profilesService.updateMine(userId, updateProfileDto);
  }

  @Public()
  @Get('skills')
  findPublicSkills(
    @Query() query: FindProfileSkillsQueryDto,
  ): Promise<PublicSkill[]> {
    return this.profilesService.findPublicSkills(query.role);
  }

  @Public()
  @Get(':userId')
  findPublicByUserId(
    @Param('userId', ParseUUIDPipe) userId: string,
  ): Promise<PublicProfileDetail> {
    return this.profilesService.findPublicByUserId(userId);
  }
}
