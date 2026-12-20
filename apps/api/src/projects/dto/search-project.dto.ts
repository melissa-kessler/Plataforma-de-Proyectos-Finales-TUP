import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

const toNumberArray = ({ value }: { value: unknown }) =>
  (Array.isArray(value) ? value : String(value).split(',')).map(Number);

export class SearchProjectDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Words to look for in title or description' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({
    type: [Number],
    description: 'Technology ids, comma-separated or repeated. At least one must match.',
  })
  @IsOptional()
  @Transform(toNumberArray)
  @IsArray()
  @ArrayMaxSize(20)
  @IsInt({ each: true })
  @Min(1, { each: true })
  technologyIds?: number[];

  @ApiPropertyOptional({
    type: [Number],
    description: 'Category ids, comma-separated or repeated. At least one must match.',
  })
  @IsOptional()
  @Transform(toNumberArray)
  @IsArray()
  @ArrayMaxSize(20)
  @IsInt({ each: true })
  @Min(1, { each: true })
  categoryIds?: number[];

  @ApiPropertyOptional({
    type: [Number],
    example: [2025, 2026],
    description: 'Years, comma-separated or repeated. At least one must match.',
  })
  @IsOptional()
  @Transform(toNumberArray)
  @IsArray()
  @ArrayMaxSize(20)
  @IsInt({ each: true })
  @Min(1900, { each: true })
  @Max(2100, { each: true })
  years?: number[];
}