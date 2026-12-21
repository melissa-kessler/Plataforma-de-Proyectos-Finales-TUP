import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PublicationStatusName } from '../../publication-statuses/publication-statuses.constants';

export class FindAdminProjectsQueryDto extends PaginationDto {
  /** Busca en el nombre del proyecto y en el nombre del autor. */
  @IsOptional()
  @IsString()
  @MaxLength(150)
  search?: string;

  @IsOptional()
  @IsEnum(PublicationStatusName)
  status?: PublicationStatusName;

  @IsOptional()
  @IsIn(['public', 'private'])
  visibility?: 'public' | 'private';

  /** Orden por año. Si no se manda, se ordena por fecha de carga, del más nuevo al más viejo. */
  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';
}