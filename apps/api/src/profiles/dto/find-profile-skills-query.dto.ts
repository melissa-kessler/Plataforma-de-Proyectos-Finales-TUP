import { IsEnum, IsOptional } from 'class-validator';
import { UserRole } from '../../users/entities/user.entity';

export class FindProfileSkillsQueryDto {
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}