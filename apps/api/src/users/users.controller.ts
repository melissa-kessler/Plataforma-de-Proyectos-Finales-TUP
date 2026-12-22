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
import { Can } from '@nestjs/authorization';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApproveUserDto } from './dto/approve-user.dto';
import { UpdateUserRolesDto } from './dto/update-user-roles.dto';
import { SearchUsersDto } from './dto/search-users.dto';
import { UserPolicy } from './user.policy';
import { UsersService } from './users.service';
import { param } from '../common/param';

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
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.createByAdmin(createUserDto);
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
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Patch(':id/roles')
  @Can(UserPolicy, 'updateRoles', param('id'))
  updateRoles(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserRolesDto: UpdateUserRolesDto,
  ) {
    return this.usersService.updateRoles(id, updateUserRolesDto);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @Can(UserPolicy, 'approve')
  approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() approveUserDto?: ApproveUserDto,
  ) {
    return this.usersService.approve(id, approveUserDto);
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Can(UserPolicy, 'reject')
  reject(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.reject(id);
  }

  @Post(':id/reactivate')
  @HttpCode(HttpStatus.OK)
  @Can(UserPolicy, 'reactivate')
  reactivate(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.reactivate(id);
  }

  @Post(':id/suspend')
  @HttpCode(HttpStatus.OK)
  @Can(UserPolicy, 'suspend', param('id'))
  suspend(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.suspend(id);
  }
}
