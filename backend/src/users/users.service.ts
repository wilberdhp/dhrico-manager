import { Injectable, ConflictException, ForbiddenException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true, name: true, email: true, role: true, branchId: true,
        active: true, approved: true, maxDiscountPct: true,
        lastLoginAt: true, lastLoginIp: true, failedLoginCount: true,
        lockedUntil: true, createdAt: true, branch: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateUserDto, user: any, ip?: string, ua?: string) {
    if (dto.role === 'SUPER_ADMIN' && user.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Apenas Super Admin pode criar outro Super Admin');
    }
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (existing) throw new ConflictException('Email já cadastrado');
    if (!dto.password) throw new BadRequestException('Senha é obrigatória');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.prisma.user.create({
      data: {
        name: dto.name, email: dto.email.toLowerCase(), passwordHash,
        role: dto.role || 'VENDEDOR', branchId: dto.branchId || null,
        active: dto.active ?? true, approved: dto.approved ?? true,
        maxDiscountPct: dto.maxDiscountPct || 0,
      },
      select: { id: true, name: true, email: true, role: true },
    });
    await this.audit.log({
      userId: user.id, action: 'CREATE', entity: 'User', entityId: created.id,
      description: `Usuário criado: ${created.email} (${created.role})`, ip, userAgent: ua,
    });
    return created;
  }

  async update(id: string, dto: UpdateUserDto, user: any, ip?: string, ua?: string) {
    if (dto.role === 'SUPER_ADMIN' && user.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Apenas Super Admin pode elevar para Super Admin');
    }
    const data: any = { ...dto };
    if (dto.password) {
      data.passwordHash = await bcrypt.hash(dto.password, 10);
      delete data.password;
    }
    if (dto.branchId === '') data.branchId = null;

    if (dto.role) {
      const current = await this.prisma.user.findUnique({ where: { id } });
      if (current && current.role !== dto.role) {
        await this.audit.log({
          userId: user.id, action: 'ROLE_CHANGE', entity: 'User', entityId: id,
          description: `Papel alterado de ${current.role} para ${dto.role}`,
          ip, userAgent: ua, metadata: { from: current.role, to: dto.role },
        });
      }
    }

    const updated = await this.prisma.user.update({
      where: { id }, data,
      select: { id: true, name: true, email: true, role: true, active: true, approved: true },
    });
    await this.audit.log({
      userId: user.id, action: 'UPDATE', entity: 'User', entityId: id,
      description: `Usuário atualizado: ${updated.email}`, ip, userAgent: ua,
    });
    return updated;
  }

  async remove(id: string, user: any, ip?: string, ua?: string) {
    if (id === user.id) throw new BadRequestException('Não pode excluir a si mesmo');
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (target?.role === 'SUPER_ADMIN' && user.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Sem permissão para excluir Super Admin');
    }
    const u = await this.prisma.user.update({ where: { id }, data: { active: false } });
    await this.audit.log({
      userId: user.id, action: 'DELETE', entity: 'User', entityId: id,
      description: `Usuário desativado: ${u.email}`, ip, userAgent: ua,
    });
    return { ok: true };
  }
}
