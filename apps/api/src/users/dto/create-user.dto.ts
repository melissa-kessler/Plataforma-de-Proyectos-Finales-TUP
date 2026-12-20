import { OmitType } from '@nestjs/mapped-types';
import { ArrayNotEmpty, ArrayUnique, IsArray, IsEnum } from 'class-validator';
import { SignUpDto } from '../../auth/dto/sign-up.dto';
import { UserRole } from '../entities/user.entity';

export class CreateUserDto extends OmitType(SignUpDto, [
  'password',
] as const) {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsEnum(UserRole, { each: true })
  roles: UserRole[];
}
