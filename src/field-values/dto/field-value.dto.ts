import { IsEnum, IsHexColor, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { EFieldKind } from '../../common/utilities/db.utils';

export class CreateFieldValueDto {
  @IsEnum(EFieldKind)
  kind: EFieldKind;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  label: string;

  @IsOptional()
  @IsHexColor()
  color?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2)
  badge?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  hint?: string;
}
