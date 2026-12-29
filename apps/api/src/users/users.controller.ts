import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApproveUserDto } from './dto/approve-user.dto';
import { UpdateUserRolesDto } from './dto/update-user-roles.dto';
import { SearchUsersDto } from './dto/search-users.dto';
import { UserPolicy } from './user.policy';
import { UsersService } from './users.service';
import { param } from '../common/param';
import type { SafeUser } from './entities/user.entity';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Can(UserPolicy, 'viewAll')
  findAll(@Query() query: SearchUsersDto) {
    return this.usersService.findAll(query);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Can(UserPolicy, 'create')
  create(
    @Body() createUserDto: CreateUserDto,
    @CurrentUser() actor: SafeUser,
  ) {
    return this.usersService.createByAdmin(createUserDto, actor);
  }

  @Get('pending')
  @Can(UserPolicy, 'viewPending')
  findPending(@Query() query: SearchUsersDto) {
    return this.usersService.findPending(query);
  }

  @Get(':id')
  @Can(UserPolicy, 'view', param('id'))
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findOneWithProfile(id);
  }

  @Patch(':id')
  @Can(UserPolicy, 'update', param('id'))
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() actor: SafeUser,
  ) {
    return this.usersService.update(id, updateUserDto, actor);
  }

  @Patch(':id/roles')
  @Can(UserPolicy, 'updateRoles', param('id'))
  updateRoles(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserRolesDto: UpdateUserRolesDto,
    @CurrentUser() actor: SafeUser,
  ) {
    return this.usersService.updateRoles(id, updateUserRolesDto, actor);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @Can(UserPolicy, 'approve')
  approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() approveUserDto?: ApproveUserDto,
    @CurrentUser() actor?: SafeUser,
  ) {
    return this.usersService.approve(id, approveUserDto, actor);
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Can(UserPolicy, 'reject')
  reject(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: SafeUser,
  ) {
    return this.usersService.reject(id, actor);
  }

  @Post(':id/reactivate')
  @HttpCode(HttpStatus.OK)
  @Can(UserPolicy, 'reactivate')
  reactivate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: SafeUser,
  ) {
    return this.usersService.reactivate(id, actor);
  }

  @Post(':id/suspend')
  @HttpCode(HttpStatus.OK)
  @Can(UserPolicy, 'suspend', param('id'))
  suspend(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: SafeUser,
  ) {
    return this.usersService.suspend(id, actor);
  }
}
