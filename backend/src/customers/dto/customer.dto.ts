import { IsString, IsOptional, IsEnum } from 'class-validator';
import { CustomerType } from '@prisma/client';

export class CreateCustomerDto {
  @IsString() name: string;
  @IsOptional() @IsString() email?: string | null;
  @IsOptional() @IsString() phone?: string | null;
  @IsOptional() @IsEnum(CustomerType) type?: CustomerType;
  @IsOptional() @IsString() docNumber?: string | null;
  @IsOptional() @IsString() address?: string | null;
  @IsOptional() @IsString() notes?: string | null;
  @IsOptional() @IsString() branchId?: string | null;
}

export class UpdateCustomerDto extends CreateCustomerDto {}
