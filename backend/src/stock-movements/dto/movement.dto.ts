import { IsString, IsEnum, IsInt, IsOptional } from 'class-validator';
import { MovementType } from '@prisma/client';

export class CreateMovementDto {
  @IsString() productId: string;
  @IsEnum(MovementType) type: MovementType;
  @IsInt() quantity: number;
  @IsOptional() @IsString() reason?: string;
  @IsOptional() @IsString() reference?: string;
  @IsOptional() @IsString() branchId?: string | null;
}
