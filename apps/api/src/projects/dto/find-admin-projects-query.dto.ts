import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class FindAdminProjectsQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;
}