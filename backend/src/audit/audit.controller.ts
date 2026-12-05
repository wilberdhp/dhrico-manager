import { Controller, Get, Delete, Query, Req, UseGuards, ForbiddenException } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AuditService } from '../common/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
@Controller('audit')
export class AuditController {
  constructor(
    private audit: AuditService,
    private prisma: PrismaService,
  ) {}

  @Get()
  async findAll(
    @Query('action') action?: string,
    @Query('userId') userId?: string,
    @Query('entity') entity?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('limit') limit?: string,
  ) {
    const where: any = {};
    if (action) where.action = action;
    if (userId) where.userId = userId;
    if (entity) where.entity = entity;
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to);
    }
    return this.prisma.auditLog.findMany({
      where,
      include: { user: { select: { id: true, name: true, email: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit ? parseInt(limit) : 300,
    });
  }

  @Roles(UserRole.SUPER_ADMIN)
  @Delete()
  async remove(@Query('id') id?: string, @Query('olderThan') olderThan?: string, @Req() req?: Request) {
    const user = req?.user as any;
    const ip = (req?.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || 'unknown';
    const ua = req?.headers['user-agent'] || 'unknown';

    if (id) {
      await this.prisma.auditLog.delete({ where: { id } });
      await this.audit.log({
        userId: user.id, action: 'DELETE', entity: 'AuditLog', entityId: id,
        description: 'Registro de auditoria excluído', ip, userAgent: ua,
      });
    } else if (olderThan) {
      const result = await this.prisma.auditLog.deleteMany({
        where: { createdAt: { lt: new Date(olderThan) } },
      });
      await this.audit.log({
        userId: user.id, action: 'DELETE', entity: 'AuditLog',
        description: `${result.count} registros excluídos (anteriores a ${olderThan})`, ip, userAgent: ua,
      });
    }
    return { ok: true };
  }
}
