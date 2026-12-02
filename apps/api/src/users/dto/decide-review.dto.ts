import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export enum ReviewDecision {
  APPROVED = 'approved',
  OBSERVED = 'observed',
  REJECTED = 'rejected',
}

export class DecideReviewDto {
  @IsEnum(ReviewDecision, {
    message: 'decision debe ser approved, observed o rejected',
  })
  decision: ReviewDecision;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'El comentario es obligatorio' })
  @MaxLength(2000)
  comment: string;
}