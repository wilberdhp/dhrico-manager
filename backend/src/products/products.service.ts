import {
  Injectable, ConflictException, NotFoundException, ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
import { UserRole } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  // Normaliza barcode: retorna null si está vacío o no se envió
  private normalizeBarcode(b?: string | null): string | null {
    if (!b || typeof b !== 'string') return null;
    const trimmed = b.trim();
    return trimmed.length === 0 ? null : trimmed;
  }

  // MEJORA 1: Verifica duplicados manualmente (además del @@unique de Prisma)
  // Este método maneja el caso de barcode null/vacío correctamente.
  async checkBarcodeAvailable(barcode: string, excludeId?: string): Promise<boolean> {
    const normalized = this.normalizeBarcode(barcode);
    if (!normalized) return true; // vacío/null: disponible
    const existing = await this.prisma.product.findFirst({
      where: { barcode: normalized, NOT: excludeId ? { id: excludeId } : undefined },
      select: { id: true },
    });
    return !existing;
  }

  private async ensureBarcodeUnique(barcode: string | null | undefined, excludeId?: string) {
    const normalized = this.normalizeBarcode(barcode);
    if (!normalized) return;
    const available = await this.checkBarcodeAvailable(normalized, excludeId);
    if (!available) {
      throw new ConflictException('Ya existe un producto con este código de barras');
    }
  }

  async findAll(params: {
    search?: string;
    categoryId?: string;
    branchId?: string;
    onlyActive?: boolean;
    limit?: number;
    user?: { id: string; role: string; branchId?: string | null };
  }) {
    const { search, categoryId, branchId, onlyActive = true, limit = 200, user } = params;

    const canSwitchBranch = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';
    const branchFilter = canSwitchBranch
      ? (branchId && branchId !== 'all' ? branchId : null)
      : user?.branchId;

    const where: any = {};
    if (onlyActive) where.active = true;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (categoryId) where.categoryId = categoryId;
    if (branchFilter) where.branchId = branchFilter;

    const products = await this.prisma.product.findMany({
      where,
      include: { category: true, branch: true },
      orderBy: { name: 'asc' },
      take: limit,
    });

    // Vendedor no ve costos ni mayoreo
    const showCost = user && this.canSeeCost(user.role as UserRole);
    if (!showCost) {
      return products.map((p) => ({
        ...p,
        costPrice: undefined,
        wholesalePrice: undefined,
      }));
    }
    return products;
  }

  private canSeeCost(role: UserRole): boolean {
    return role !== 'VENDEDOR';
  }

  async create(dto: CreateProductDto, userId: string, ip?: string, ua?: string) {
    // Validar SKU único
    const existingSku = await this.prisma.product.findUnique({ where: { sku: dto.sku } });
    if (existingSku) throw new ConflictException('SKU já existe');

    // MEJORA 1: Validar barcode único manualmente
    await this.ensureBarcodeUnique(dto.barcode);

    const data: any = { ...dto };
    if (data.barcode !== undefined) data.barcode = this.normalizeBarcode(data.barcode);
    if (data.categoryId === '') data.categoryId = null;
    if (data.branchId === '') data.branchId = null;

    const product = await this.prisma.product.create({
      data,
      include: { category: true },
    });

    if (dto.currentStock !== 0) {
      await this.prisma.stockMovement.create({
        data: {
          productId: product.id,
          type: 'ENTRADA',
          quantity: dto.currentStock,
          reason: 'Estoque inicial',
          userId,
          branchId: dto.branchId || null,
        },
      });
    }

    await this.audit.log({
      userId, action: 'CREATE', entity: 'Product', entityId: product.id,
      description: `Produto criado: ${product.name} (SKU: ${product.sku})`,
      ip, userAgent: ua, metadata: { sku: product.sku, price: product.salePrice },
    });

    return product;
  }

  async update(id: string, dto: UpdateProductDto, userId: string, ip?: string, ua?: string) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Produto não encontrado');

    // MEJORA 1: Validar barcode único si se está cambiando
    if (dto.barcode !== undefined) {
      await this.ensureBarcodeUnique(dto.barcode, id);
    }

    const data: any = { ...dto };
    if (data.barcode !== undefined) data.barcode = this.normalizeBarcode(data.barcode);
    if (data.categoryId === '') data.categoryId = null;
    if (data.branchId === '') data.branchId = null;
    delete data.currentStock; // no se actualiza vía update

    const product = await this.prisma.product.update({
      where: { id },
      data,
      include: { category: true },
    });

    await this.audit.log({
      userId, action: 'UPDATE', entity: 'Product', entityId: id,
      description: `Produto atualizado: ${product.name} (SKU: ${product.sku})`,
      ip, userAgent: ua,
    });

    return product;
  }

  async remove(id: string, hard: boolean, userId: string, role: string, ip?: string, ua?: string) {
    if (!hard) {
      const product = await this.prisma.product.update({
        where: { id },
        data: { active: false },
      });
      await this.audit.log({
        userId, action: 'DELETE', entity: 'Product', entityId: id,
        description: `Produto desativado (soft delete): ${product.name}`,
        ip, userAgent: ua,
      });
      return { ok: true };
    }

    // Hard delete: solo SUPER_ADMIN
    if (role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Apenas Super Admin pode excluir definitivamente');
    }

    const movements = await this.prisma.stockMovement.count({ where: { productId: id } });
    const saleItems = await this.prisma.saleItem.count({ where: { productId: id } });
    if (movements > 0 || saleItems > 0) {
      throw new ConflictException(
        'Não é possível excluir: produto possui movimentações ou vendas associadas. Use soft delete.',
      );
    }

    await this.prisma.product.delete({ where: { id } });
    await this.audit.log({
      userId, action: 'DELETE', entity: 'Product', entityId: id,
      description: 'Produto excluído definitivamente (hard delete)',
      ip, userAgent: ua,
    });
    return { ok: true };
  }
}
