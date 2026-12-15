import { IsEmail, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { EUserRole, EUserStatus } from '../../common/utilities/db.utils';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName: string;

  @IsEmail()
  @MaxLength(150)
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72) // bcrypt ignores everything past 72 bytes
  password: string;

  @IsOptional()
  @IsEnum(EUserRole)
  role?: EUserRole;

  /** Permission role. Defaults to the Member role. */
  @IsOptional()
  @IsInt()
  roleId?: number;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password?: string;

  @IsOptional()
  @IsEnum(EUserRole)
  role?: EUserRole;

  @IsOptional()
  @IsEnum(EUserStatus)
  status?: EUserStatus;

  @IsOptional()
  @IsInt()
  roleId?: number;
}
