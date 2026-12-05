import { Controller, Get, Post, Put, Delete, Body, Param, Query, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CustomersService } from './customers.service';
import { CreateCustomerDto, UpdateCustomerDto } from './dto/customer.dto';
import { UserRole } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('customers')
export class CustomersController {
  constructor(private service: CustomersService) {}

  @Get()
  async findAll(@Query('search') search?: string, @Query('branchId') branchId?: string, @Req() req?: Request) {
    return this.service.findAll({ search, branchId, user: req?.user as any });
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.VENDEDOR)
  @Post()
  async create(@Body() dto: CreateCustomerDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.create(dto, req.user as any, ip, ua);
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.VENDEDOR)
  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateCustomerDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.update(id, dto, req.user as any, ip, ua);
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.remove(id, req.user as any, ip, ua);
  }
}
