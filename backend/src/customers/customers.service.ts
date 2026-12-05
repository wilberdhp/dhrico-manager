import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { CreateCustomerDto, UpdateCustomerDto } from './dto/customer.dto';

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async findAll(params: { search?: string; branchId?: string; user?: any }) {
    const { search, branchId, user } = params;
    const role = user.role;
    if (role === 'ALMACENISTA') throw new ForbiddenException('Sem acesso a clientes');

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { docNumber: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (role === 'VENDEDOR') {
      where.ownerId = user.id;
    } else {
      const canSwitch = role === 'SUPER_ADMIN' || role === 'ADMIN';
      if (canSwitch && branchId && branchId !== 'all') where.branchId = branchId;
      else if (user.branchId) where.branchId = user.branchId;
    }

    return this.prisma.customer.findMany({
      where,
      include: { owner: true, branch: true, _count: { select: { sales: true } } },
      orderBy: { name: 'asc' }, take: 500,
    });
  }

  async create(dto: CreateCustomerDto, user: any, ip?: string, ua?: string) {
    if (user.role === 'ALMACENISTA') throw new ForbiddenException('Sem permissão');
    if (user.role === 'VENDEDOR') dto.branchId = user.branchId || null;
    const customer = await this.prisma.customer.create({
      data: { ...dto, ownerId: user.id },
      include: { owner: true },
    });
    await this.audit.log({
      userId: user.id, action: 'CREATE', entity: 'Customer', entityId: customer.id,
      description: `Cliente criado: ${customer.name}`, ip, userAgent: ua,
    });
    return customer;
  }

  async update(id: string, dto: UpdateCustomerDto, user: any, ip?: string, ua?: string) {
    const existing = await this.prisma.customer.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Cliente não encontrado');
    if (user.role === 'VENDEDOR' && existing.ownerId !== user.id) {
      throw new ForbiddenException('Sem permissão sobre este cliente');
    }
    const customer = await this.prisma.customer.update({ where: { id }, data: dto, include: { owner: true } });
    await this.audit.log({
      userId: user.id, action: 'UPDATE', entity: 'Customer', entityId: id,
      description: `Cliente atualizado: ${customer.name}`, ip, userAgent: ua,
    });
    return customer;
  }

  async remove(id: string, user: any, ip?: string, ua?: string) {
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
      throw new ForbiddenException('Sem permissão');
    }
    const customer = await this.prisma.customer.update({ where: { id }, data: { active: false } });
    await this.audit.log({
      userId: user.id, action: 'DELETE', entity: 'Customer', entityId: id,
      description: `Cliente desativado: ${customer.name}`, ip, userAgent: ua,
    });
    return { ok: true };
  }
}
