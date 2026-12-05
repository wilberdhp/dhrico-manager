import { IsString, IsOptional, IsEnum, IsBoolean, IsNumber, Min } from 'class-validator';
import { UserRole } from '@prisma/client';

export class CreateUserDto {
  @IsString() name: string;
  @IsString() email: string;
  @IsOptional() @IsString() password?: string;
  @IsOptional() @IsEnum(UserRole) role?: UserRole;
  @IsOptional() @IsString() branchId?: string | null;
  @IsOptional() @IsBoolean() active?: boolean;
  @IsOptional() @IsBoolean() approved?: boolean;
  @IsOptional() @IsNumber() @Min(0) maxDiscountPct?: number;
}

export class UpdateUserDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() email?: string;
  @IsOptional() @IsString() password?: string;
  @IsOptional() @IsEnum(UserRole) role?: UserRole;
  @IsOptional() @IsString() branchId?: string | null;
  @IsOptional() @IsBoolean() active?: boolean;
  @IsOptional() @IsBoolean() approved?: boolean;
  @IsOptional() @IsNumber() @Min(0) maxDiscountPct?: number;
}
