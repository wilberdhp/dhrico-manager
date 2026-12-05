import {
  IsArray, IsString, IsNumber, IsOptional, IsEnum, Min, ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentMethod } from '@prisma/client';

export class SaleItemDto {
  @IsString()
  productId: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  unitPrice: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPct?: number;
}

export class CreateSaleDto {
  @IsOptional() @IsString() customerId?: string | null;
  @IsArray() @ValidateNested({ each: true }) @Type(() => SaleItemDto)
  items: SaleItemDto[];

  @IsOptional() @IsNumber() @Min(0) discountPct?: number;
  @IsOptional() @IsNumber() @Min(0) taxPct?: number;
  @IsEnum(PaymentMethod) paymentMethod: PaymentMethod;
  @IsOptional() @IsString() notes?: string | null;
  @IsOptional() @IsString() branchId?: string | null;
  @IsOptional() overridePrice?: boolean;
}

export class CancelSaleDto {
  @IsString()
  saleId: string;

  @IsString()
  reason: string;
}
