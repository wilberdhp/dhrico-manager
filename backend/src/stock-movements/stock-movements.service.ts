import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { CreateMovementDto } from './dto/movement.dto';

@Injectable()
export class StockMovementsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async findAll(params: { productId?: string; type?: string; branchId?: string; limit?: number; user?: any }) {
    const { productId, type, branchId, limit = 100, user } = params;
    const role = user.role;
    const canSwitch = role === 'SUPER_ADMIN' || role === 'ADMIN';
    const branchFilter = canSwitch
      ? (branchId && branchId !== 'all' ? branchId : null)
      : user.branchId;

    const where: any = {};
    if (productId) where.productId = productId;
    if (type) where.type = type;
    if (branchFilter) where.branchId = branchFilter;

    return this.prisma.stockMovement.findMany({
      where,
      include: {
        product: { select: { id: true, name: true, sku: true } },
        user: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async create(dto: CreateMovementDto, user: any, ip?: string, ua?: string) {
    let quantity = dto.quantity;
    if (dto.type === 'SALIDA' && quantity > 0) quantity = -quantity;
    if ((dto.type === 'ENTRADA' || dto.type === 'COMPRA') && quantity < 0) quantity = -quantity;

    const product = await this.prisma.product.findUnique({ where: { id: dto.productId } });
    if (!product) throw new BadRequestException('Produto não encontrado');

    if (quantity < 0 && !product.allowNegative) {
      const settings = await this.prisma.settings.findUnique({ where: { id: 'singleton' } });
      if (!settings?.allowNegativeStock && product.currentStock + quantity < 0) {
        throw new BadRequestException(`Estoque insuficiente. Disponível: ${product.currentStock}`);
      }
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const movement = await tx.stockMovement.create({
        data: {
          productId: dto.productId, type: dto.type, quantity,
          reason: dto.reason, reference: dto.reference,
          userId: user.id, branchId: dto.branchId || user.branchId || null,
        },
      });
      await tx.product.update({
        where: { id: dto.productId },
        data: { currentStock: { increment: quantity } },
      });
      return movement;
    });

    await this.audit.log({
      userId: user.id, action: 'CREATE', entity: 'StockMovement', entityId: result.id,
      description: `Movimento ${dto.type} ${quantity} em ${product.name}`,
      ip, userAgent: ua, metadata: { productId: dto.productId, type: dto.type, quantity },
    });
    return result;
  }
}
