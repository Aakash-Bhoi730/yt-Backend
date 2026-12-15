import { Transform, Type } from 'class-transformer';
import { IsHexColor, IsInt, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateProjectDto {
  /** 2-5 upper-case letters or digits, starting with a letter. Issue keys are built from it, so it cannot change later. */
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @Matches(/^[A-Z][A-Z0-9]{1,4}$/, { message: 'key must be 2-5 letters or digits and start with a letter' })
  key: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsHexColor()
  color?: string;

  /** Defaults to the user creating the project */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  leadId?: number;
}

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsHexColor()
  color?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  leadId?: number;
}
