import {
  Controller, Get, Post, Patch, Body, Param, Query, Req, UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { SalesService } from './sales.service';
import { CreateSaleDto, CancelSaleDto } from './dto/sale.dto';
import { UserRole } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sales')
export class SalesController {
  constructor(private service: SalesService) {}

  @Get()
  async findAll(
    @Query('search') search?: string,
    @Query('sellerId') sellerId?: string,
    @Query('customerId') customerId?: string,
    @Query('status') status?: string,
    @Query('payment') payment?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('branchId') branchId?: string,
    @Query('limit') limit?: string,
    @Req() req?: Request,
  ) {
    return this.service.findAll({
      search, sellerId, customerId, status, payment, from, to, branchId,
      limit: limit ? parseInt(limit) : 200,
      user: req?.user as any,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: Request) {
    return this.service.findOne(id, req.user as any);
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.VENDEDOR)
  @Post()
  async create(@Body() dto: CreateSaleDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.create(dto, req.user as any, ip, ua);
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @Patch('cancel')
  async cancel(@Body() dto: CancelSaleDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.cancel(dto, req.user as any, ip, ua);
  }
}
