import {
  Injectable, BadRequestException, ForbiddenException, NotFoundException, ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';
import { CreateSaleDto, CancelSaleDto } from './dto/sale.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class SalesService {
  constructor(
    private prisma: PrismaService,
    private audit: AuditService,
  ) {}

  async findAll(params: {
    search?: string; sellerId?: string; customerId?: string;
    status?: string; payment?: string; from?: string; to?: string;
    branchId?: string; limit?: number; user?: any;
  }) {
    const { search, sellerId, customerId, status, payment, from, to, branchId, limit = 200, user } = params;
    const role = user?.role;

    const where: Prisma.SaleWhereInput = {};
    if (status) where.status = status as any;
    if (payment) where.paymentMethod = payment as any;
    if (sellerId) where.sellerId = sellerId;
    if (customerId) where.customerId = customerId;
    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = new Date(from);
      if (to) where.createdAt.lte = new Date(to);
    }
    if (search) where.OR = [{ invoiceNumber: { contains: search, mode: 'insensitive' } }];

    if (role === 'VENDEDOR') where.sellerId = user.id;
    if (role === 'ALMACENISTA') throw new ForbiddenException('Almacenista não tem acesso a vendas');

    // Multi-sucursal
    const canSwitchBranch = role === 'SUPER_ADMIN' || role === 'ADMIN';
    if (canSwitchBranch) {
      if (branchId && branchId !== 'all') where.branchId = branchId;
    } else if (user.branchId) {
      where.branchId = user.branchId;
    }

    return this.prisma.sale.findMany({
      where,
      include: {
        seller: { select: { id: true, name: true, email: true } },
        customer: { select: { id: true, name: true, docNumber: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
        branch: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async findOne(id: string, user: any) {
    const sale = await this.prisma.sale.findUnique({
      where: { id },
      include: {
        seller: { select: { id: true, name: true, email: true } },
        customer: { select: { id: true, name: true, docNumber: true, address: true, email: true, phone: true } },
        branch: { select: { id: true, name: true, address: true, phone: true } },
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
    });
    if (!sale) throw new NotFoundException('Venda não encontrada');
    if (user.role === 'VENDEDOR' && sale.sellerId !== user.id) {
      throw new ForbiddenException('Sem permissão');
    }
    if (user.role === 'ALMACENISTA') throw new ForbiddenException('Sem acesso a vendas');
    return sale;
  }

  async create(dto: CreateSaleDto, user: any, ip?: string, ua?: string) {
    if (dto.items.length === 0) throw new BadRequestException('Carrinho vazio');

    const settings = await this.prisma.settings.findUnique({ where: { id: 'singleton' } });

    // Work hours check
    if (settings?.enforceWorkHours && settings.workStart && settings.workEnd && user.role === 'VENDEDOR') {
      const now = new Date();
      const hh = now.getHours().toString().padStart(2, '0');
      const mm = now.getMinutes().toString().padStart(2, '0');
      const current = `${hh}:${mm}`;
      if (current < settings.workStart || current > settings.workEnd) {
        throw new ForbiddenException(`Fora do horário laboral (${settings.workStart}–${settings.workEnd})`);
      }
    }

    const productIds = dto.items.map((i) => i.productId);
    const products = await this.prisma.product.findMany({ where: { id: { in: productIds } } });

    // Validaciones
    for (const item of dto.items) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) throw new BadRequestException('Produto não encontrado');

      const allowNeg = product.allowNegative || settings?.allowNegativeStock;
      if (!allowNeg && product.currentStock < item.quantity) {
        throw new BadRequestException(`Estoque insuficiente para ${product.name}. Disponível: ${product.currentStock}`);
      }

      // Vendedor no puede alterar precio
      if (user.role === 'VENDEDOR') {
        if (Math.abs(item.unitPrice - product.salePrice) > 0.01 &&
            Math.abs(item.unitPrice - product.wholesalePrice) > 0.01) {
          throw new ForbiddenException(`Vendedor não pode alterar preço de ${product.name}`);
        }
      }

      // Precio abajo del costo
      if (item.unitPrice < product.costPrice && !dto.overridePrice) {
        throw new BadRequestException(`Preço abaixo do custo para ${product.name}. Requer autorização.`);
      }
      if (item.unitPrice < product.costPrice && user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
        throw new ForbiddenException(`Sem permissão para vender abaixo do custo: ${product.name}`);
      }
    }

    // Validar descuento del vendedor
    if (user.role === 'VENDEDOR') {
      const userRec = await this.prisma.user.findUnique({ where: { id: user.id } });
      const maxDiscount = userRec?.maxDiscountPct || 0;
      if ((dto.discountPct || 0) > maxDiscount) {
        throw new ForbiddenException(`Desconto excede o limite (${maxDiscount}%)`);
      }
      for (const item of dto.items) {
        if ((item.discountPct || 0) > maxDiscount) {
          throw new ForbiddenException(`Desconto por item excede o limite (${maxDiscount}%)`);
        }
      }
    }

    // Cálculos
    let subtotal = 0;
    const itemsData = dto.items.map((item) => {
      const product = products.find((p) => p.id === item.productId)!;
      const lineTotal = item.unitPrice * item.quantity * (1 - (item.discountPct || 0) / 100);
      subtotal += lineTotal;
      return {
        productId: item.productId,
        productName: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        costPrice: product.costPrice,
        discountPct: item.discountPct || 0,
        totalPrice: lineTotal,
      };
    });

    const discountAmount = subtotal * ((dto.discountPct || 0) / 100);
    const taxedBase = subtotal - discountAmount;
    const taxAmount = taxedBase * ((dto.taxPct || 0) / 100);
    const total = taxedBase + taxAmount;

    const counter = settings?.invoiceCounter || 1;
    const prefix = settings?.invoicePrefix || 'DH';
    const invoiceNumber = `${prefix}-${counter.toString().padStart(6, '0')}`;

    const sale = await this.prisma.$transaction(async (tx) => {
      const newSale = await tx.sale.create({
        data: {
          invoiceNumber,
          customerId: dto.customerId || null,
          sellerId: user.id,
          branchId: dto.branchId || user.branchId || null,
          subtotal,
          discountPct: dto.discountPct || 0,
          discountAmount,
          taxPct: dto.taxPct || 0,
          taxAmount,
          total,
          paymentMethod: dto.paymentMethod,
          notes: dto.notes,
          items: { create: itemsData },
        },
        include: { items: true },
      });

      for (const item of itemsData) {
        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: { decrement: item.quantity } },
        });
        await tx.stockMovement.create({
          data: {
            productId: item.productId, type: 'VENTA', quantity: -item.quantity,
            reason: `Venda ${invoiceNumber}`, reference: invoiceNumber,
            userId: user.id, branchId: dto.branchId || user.branchId || null,
          },
        });
      }

      await tx.settings.update({
        where: { id: 'singleton' },
        data: { invoiceCounter: { increment: 1 } },
      });

      return newSale;
    });

    await this.audit.log({
      userId: user.id, action: 'CREATE', entity: 'Sale', entityId: sale.id,
      description: `Venda ${invoiceNumber} registrada - Total: R$ ${total.toFixed(2)}`,
      ip, userAgent: ua,
      metadata: { total, items: itemsData.length, paymentMethod: dto.paymentMethod },
    });

    return sale;
  }

  async cancel(dto: CancelSaleDto, user: any, ip?: string, ua?: string) {
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
      throw new ForbiddenException('Apenas Admin pode anular vendas');
    }
    const sale = await this.prisma.sale.findUnique({ where: { id: dto.saleId }, include: { items: true } });
    if (!sale) throw new NotFoundException('Venda não encontrada');
    if (sale.status === 'ANULADA') throw new ConflictException('Venda já está anulada');

    await this.prisma.$transaction(async (tx) => {
      await tx.sale.update({
        where: { id: dto.saleId },
        data: {
          status: 'ANULADA', cancelReason: dto.reason,
          cancelledBy: user.id, cancelledAt: new Date(),
        },
      });
      for (const item of sale.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: { increment: item.quantity } },
        });
        await tx.stockMovement.create({
          data: {
            productId: item.productId, type: 'ANULACION', quantity: item.quantity,
            reason: `Anulação da venda ${sale.invoiceNumber}: ${dto.reason}`,
            reference: sale.invoiceNumber, userId: user.id, branchId: sale.branchId,
          },
        });
      }
    });

    await this.audit.log({
      userId: user.id, action: 'CANCEL_SALE', entity: 'Sale', entityId: dto.saleId,
      description: `Venda ${sale.invoiceNumber} anulada: ${dto.reason}`,
      ip, userAgent: ua,
    });
    return { ok: true };
  }
}
