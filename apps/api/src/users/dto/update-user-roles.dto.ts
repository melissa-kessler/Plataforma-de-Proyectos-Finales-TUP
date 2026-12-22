import { ArrayNotEmpty, ArrayUnique, IsArray, IsEnum } from 'class-validator';
import { UserRole } from '../entities/user.entity';

export class UpdateUserRolesDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsEnum(UserRole, { each: true })
  roles: UserRole[];
}
