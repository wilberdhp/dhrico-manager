import {
  Injectable, ConflictException, NotFoundException, ForbiddenException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

@Injectable()
export class CategoriesService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  // MEJORA 2: findAll siempre filtra deletedAt: null por defecto
  // Si includeDeleted=true, retorna también las eliminadas
  async findAll(opts?: { includeDeleted?: boolean; includeInactive?: boolean }) {
    const where: any = {};
    if (!opts?.includeDeleted) where.deletedAt = null;
    if (!opts?.includeInactive) where.isActive = true;

    const categories = await this.prisma.category.findMany({
      where,
      include: {
        parent: true,
        _count: { select: { products: true, children: true } },
      },
      orderBy: { name: 'asc' },
    });
    return categories;
  }

  // Para selectores de productos: solo activas y no eliminadas
  async findForSelectors() {
    return this.prisma.category.findMany({
      where: { isActive: true, deletedAt: null },
      select: { id: true, name: true, parentId: true },
      orderBy: { name: 'asc' },
    });
  }

  async create(dto: CreateCategoryDto, userId: string, ip?: string, ua?: string) {
    if (!dto.slug || dto.slug.trim() === '') dto.slug = slugify(dto.name);
    const existing = await this.prisma.category.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException('Slug já existe');

    const data: any = { ...dto };
    if (data.parentId === '' || data.parentId === null) data.parentId = null;

    const category = await this.prisma.category.create({ data });
    await this.audit.log({
      userId, action: 'CREATE', entity: 'Category', entityId: category.id,
      description: `Categoria criada: ${category.name}`, ip, userAgent: ua,
    });
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto, userId: string, ip?: string, ua?: string) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing || existing.deletedAt) {
      throw new NotFoundException('Categoria não encontrada ou eliminada');
    }
    if (dto.name && !dto.slug) dto.slug = slugify(dto.name);

    const data: any = { ...dto };
    if (data.parentId === '') data.parentId = null;

    const category = await this.prisma.category.update({ where: { id }, data });
    await this.audit.log({
      userId, action: 'UPDATE', entity: 'Category', entityId: id,
      description: `Categoria atualizada: ${category.name}`, ip, userAgent: ua,
    });
    return category;
  }

  // MEJORA 2: Soft delete - marca deletedAt = new Date()
  async softDelete(id: string, userId: string, ip?: string, ua?: string) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Categoria não encontrada');
    if (existing.deletedAt) {
      throw new BadRequestException('Categoria já foi eliminada');
    }

    const category = await this.prisma.category.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    await this.audit.log({
      userId, action: 'DELETE', entity: 'Category', entityId: id,
      description: `Categoria eliminada (soft delete): ${category.name}`,
      ip, userAgent: ua,
    });
    return { ok: true, deletedAt: category.deletedAt };
  }

  // MEJORA 2: Toggle isActive - invierte el estado
  async toggle(id: string, userId: string, ip?: string, ua?: string) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Categoria não encontrada');
    if (existing.deletedAt) {
      throw new BadRequestException('Não é possível ativar uma categoria eliminada');
    }

    const newActive = !existing.isActive;
    const category = await this.prisma.category.update({
      where: { id },
      data: { isActive: newActive },
    });
    await this.audit.log({
      userId, action: 'UPDATE', entity: 'Category', entityId: id,
      description: `Categoria ${newActive ? 'ativada' : 'desativada'}: ${category.name}`,
      ip, userAgent: ua,
    });
    return { ok: true, isActive: newActive };
  }

  // Hard delete (sólo Super Admin, sólo si no tiene productos/subcategorías)
  async hardDelete(id: string, userId: string, role: string, ip?: string, ua?: string) {
    if (role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Apenas Super Admin pode excluir definitivamente');
    }
    const withProducts = await this.prisma.product.count({ where: { categoryId: id } });
    const withChildren = await this.prisma.category.count({ where: { parentId: id } });
    if (withProducts > 0 || withChildren > 0) {
      throw new ConflictException(
        'Não é possível excluir: categoria possui produtos ou subcategorias associadas. Desative em vez disso.',
      );
    }
    const cat = await this.prisma.category.findUnique({ where: { id } });
    await this.prisma.category.delete({ where: { id } });
    await this.audit.log({
      userId, action: 'DELETE', entity: 'Category', entityId: id,
      description: `Categoria excluída definitivamente: ${cat?.name || id}`,
      ip, userAgent: ua,
    });
    return { ok: true };
  }
}
