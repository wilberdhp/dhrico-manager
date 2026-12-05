import {
  Controller, Get, Post, Put, Delete, Patch, Body, Param, Query, Req, UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { UserRole } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private service: CategoriesService) {}

  @Get()
  async findAll(
    @Query('includeDeleted') includeDeleted?: string,
    @Query('includeInactive') includeInactive?: string,
  ) {
    return this.service.findAll({
      includeDeleted: includeDeleted === 'true',
      includeInactive: includeInactive === 'true',
    });
  }

  // Para selectores de productos: solo activas y no eliminadas
  @Get('for-selectors')
  async forSelectors() {
    return this.service.findForSelectors();
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ALMACENISTA)
  @Post()
  async create(@Body() dto: CreateCategoryDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.create(dto, (req.user as any).id, ip, ua);
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ALMACENISTA)
  @Put(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateCategoryDto, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.update(id, dto, (req.user as any).id, ip, ua);
  }

  // MEJORA 2: Soft delete - DELETE /categories/:id establece deletedAt
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ALMACENISTA)
  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @Query('hard') hard: string,
    @Req() req: Request,
  ) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    if (hard === 'true') {
      return this.service.hardDelete(id, (req.user as any).id, (req.user as any).role, ip, ua);
    }
    return this.service.softDelete(id, (req.user as any).id, ip, ua);
  }

  // MEJORA 2: Toggle - PATCH /categories/:id/toggle invierte isActive
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.ALMACENISTA)
  @Patch(':id/toggle')
  async toggle(@Param('id') id: string, @Req() req: Request) {
    const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const ua = req.headers['user-agent'] || 'unknown';
    return this.service.toggle(id, (req.user as any).id, ip, ua);
  }
}
