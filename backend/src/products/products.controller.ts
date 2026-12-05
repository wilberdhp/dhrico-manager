import {
  Controller, Get, Post, Put, Delete, Body, Param, Query, Req, UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { UserRole } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('products')
export class ProductsController {
  constructor(private service: ProductsService) {}

  @Get()
  async findAll(
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
    @Query('branchId') branchId?: string,
    @Query('active') active?: string,
    @Query('limit') limit?: string,
    @Req() req?: Request,
  ) {
    return this.service.findAll({
      search,
      categoryId,
      branchId,
      onlyActive: active !== 'false',
      limit: limit ? parseInt(limit) : 200,
      user: req?.user as any,
    });
  }

  // MEJORA 1: Endpoint para verificar disponibilidad de barcode
  @Get('check-barcode')
  async checkBarcode(
    @Query('barcode') barcode: string,
    @Query('excludeId') excludeId?: string,
  ) {
    const available = await this.service.checkBarcodeAvailable(barcode, excludeId);
    return { available };
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ALMACENISTA)
  @Post()
  async create(@Body() dto: CreateProductDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.create(dto, (req.user as any).id, ip, ua);
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ALMACENISTA)
  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.update(id, dto, (req.user as any).id, ip, ua);
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ALMACENISTA)
  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @Query('hard') hard: string,
    @Req() req: Request,
  ) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.remove(id, hard === 'true', (req.user as any).id, (req.user as any).role, ip, ua);
  }
}
