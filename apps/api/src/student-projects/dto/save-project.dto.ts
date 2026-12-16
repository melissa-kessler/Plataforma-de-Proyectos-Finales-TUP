import { Transform } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

/** Lo que el alumno manda al crear o editar su proyecto. */
export class SaveProjectDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @MaxLength(150)
  title: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  description: string;

  @IsInt()
  @Min(2000)
  @Max(2100)
  year: number;

  @IsOptional()
  @IsInt()
  categoryId?: number;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  technologyIds?: number[];

  @IsOptional()
  @Transform(trim)
  @IsUrl(
    { protocols: ['https'], require_protocol: true, host_whitelist: ['github.com'] },
    { message: 'El repositorio tiene que ser un enlace de GitHub (https://github.com/...)' },
  )
  @MaxLength(255)
  repositoryUrl?: string;

  @IsOptional()
  @Transform(trim)
  @IsUrl(
    { protocols: ['https'], require_protocol: true },
    { message: 'La demo tiene que ser un enlace https://' },
  )
  @MaxLength(255)
  demoUrl?: string;
}
