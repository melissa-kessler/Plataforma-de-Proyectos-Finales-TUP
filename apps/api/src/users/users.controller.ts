import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserPolicy } from './user.policy';
import { UsersService } from './users.service';
import { param } from '../common/param';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // TODO: Queda pendiente la creación de usuarios por parte de un administrador, por lo que se comenta el endpoint de creación de usuarios para evitar que cualquiera pueda crear un usuario.
  // @Post()
  // create(@Body() createUserDto: CreateUserDto) {
  //   return this.usersService.create(createUserDto);
  // }

  @Public()
  @Get('students')
  findPublicStudents() {
    return this.usersService.findPublicStudents();
  }

  @Public()
  @Get('students/:id')
  findPublicStudent(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findPublicStudentById(id);
  }

  @Get()
  @Can(UserPolicy, 'viewAll')
  findAll() {
    return this.usersService.findAll();
  }

  @Get('pending')
  @Can(UserPolicy, 'viewPending')
  findPending() {
    return this.usersService.findPending();
  }

  @Get(':id')
  @Can(UserPolicy, 'view', param('id'))
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findOneOrFail(id);
  }

  @Get(':id')
  @Can(UserPolicy, 'view', param('id'))
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findById(id);
  }

  @Patch(':id')
  @Can(UserPolicy, 'update', param('id'))
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Can(UserPolicy, 'delete', param('id'))
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.remove(id);
  }
}
