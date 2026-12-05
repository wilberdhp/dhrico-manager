import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getData(user: any, queryBranchId?: string) {
    const role = user.role;
    const canSwitch = role === 'SUPER_ADMIN' || role === 'ADMIN';
    const branchId = canSwitch ? (queryBranchId || null) : user.branchId;

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    if (role === 'ALMACENISTA') {
      return this.warehouseDashboard(branchId);
    }

    const saleWhere: any = { status: 'COMPLETADA' };
    if (role === 'VENDEDOR') saleWhere.sellerId = user.id;
    if (branchId) saleWhere.branchId = branchId;

    const [salesToday, salesMonth, salesYear, last30Sales] = await Promise.all([
      this.prisma.sale.aggregate({ where: { ...saleWhere, createdAt: { gte: startOfDay } }, _sum: { total: true }, _count: true }),
      this.prisma.sale.aggregate({ where: { ...saleWhere, createdAt: { gte: startOfMonth } }, _sum: { total: true }, _count: true }),
      this.prisma.sale.aggregate({ where: { ...saleWhere, createdAt: { gte: startOfYear } }, _sum: { total: true }, _count: true }),
      this.prisma.sale.findMany({
        where: { ...saleWhere, createdAt: { gte: last30Days } },
        select: {
          total: true, createdAt: true, sellerId: true, paymentMethod: true,
          items: { select: { productId: true, quantity: true, totalPrice: true, product: { select: { categoryId: true, category: { select: { name: true } }, name: true } } } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const avgTicket = salesToday._count > 0 ? (salesToday._sum.total || 0) / salesToday._count : 0;

    let marginPct = 0;
    if (role !== 'VENDEDOR') {
      let totalCost = 0, totalRevenue = 0;
      for (const sale of last30Sales) {
        for (const item of sale.items) {
          totalRevenue += item.totalPrice;
          totalCost += item.quantity * item.costPrice;
        }
      }
      marginPct = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue) * 100 : 0;
    }

    const trendData: { date: string; total: number; count: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const day = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
      const daySales = last30Sales.filter((s) => s.createdAt >= dayStart && s.createdAt < dayEnd);
      trendData.push({
        date: dayStart.toISOString().slice(0, 10),
        total: Math.round(daySales.reduce((sum, s) => sum + s.total, 0) * 100) / 100,
        count: daySales.length,
      });
    }

    const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();
    for (const sale of last30Sales) {
      for (const item of sale.items) {
        const existing = productMap.get(item.productId) || { name: item.product.name, quantity: 0, revenue: 0 };
        existing.quantity += item.quantity;
        existing.revenue += item.totalPrice;
        productMap.set(item.productId, existing);
      }
    }
    const topProducts = Array.from(productMap.entries())
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const categoryMap = new Map<string, number>();
    for (const sale of last30Sales) {
      for (const item of sale.items) {
        const catName = item.product.category?.name || 'Sem categoria';
        categoryMap.set(catName, (categoryMap.get(catName) || 0) + item.totalPrice);
      }
    }
    const salesByCategory = Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }));

    const paymentMap = new Map<string, number>();
    for (const sale of last30Sales) {
      paymentMap.set(sale.paymentMethod, (paymentMap.get(sale.paymentMethod) || 0) + sale.total);
    }
    const salesByPayment = Array.from(paymentMap.entries()).map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }));

    let salesBySeller: any[] = [];
    if (role !== 'VENDEDOR') {
      const sellerMap = new Map<string, { name: string; total: number; count: number }>();
      for (const sale of last30Sales) {
        const existing = sellerMap.get(sale.sellerId) || { name: '', total: 0, count: 0 };
        existing.total += sale.total;
        existing.count += 1;
        sellerMap.set(sale.sellerId, existing);
      }
      const sellerIds = Array.from(sellerMap.keys());
      const sellers = await this.prisma.user.findMany({ where: { id: { in: sellerIds } }, select: { id: true, name: true } });
      for (const s of sellers) {
        const data = sellerMap.get(s.id);
        if (data) data.name = s.name;
      }
      salesBySeller = Array.from(sellerMap.values()).sort((a, b) => b.total - a.total);
    }

    const lowStockProducts = await this.prisma.product.findMany({
      where: { active: true, currentStock: { lte: this.prisma.product.fields.minStock }, ...(branchId ? { branchId } : {}) },
      include: { category: true },
      take: 10,
    });

    return {
      role,
      kpis: {
        todayTotal: salesToday._sum.total || 0,
        todayCount: salesToday._count,
        monthTotal: salesMonth._sum.total || 0,
        monthCount: salesMonth._count,
        yearTotal: salesYear._sum.total || 0,
        yearCount: salesYear._count,
        avgTicket,
        marginPct: role === 'VENDEDOR' ? null : Math.round(marginPct * 100) / 100,
        lowStockCount: lowStockProducts.length,
      },
      trend: trendData,
      topProducts,
      salesByCategory,
      salesBySeller: role === 'VENDEDOR' ? null : salesBySeller,
      salesByPayment,
      lowStockProducts: role === 'CONTADOR' ? null : lowStockProducts,
      canSeeFinancial: role !== 'VENDEDOR' && role !== 'ALMACENISTA',
      canSeeCost: role !== 'VENDEDOR',
    };
  }

  private async warehouseDashboard(branchId: string | null) {
    const where: any = { active: true };
    if (branchId) where.branchId = branchId;

    const products = await this.prisma.product.findMany({
      where, include: { category: true, branch: true }, orderBy: { name: 'asc' },
    });

    const lowStock = products.filter((p) => p.currentStock <= p.minStock);
    const overstock = products.filter((p) => p.currentStock > p.maxStock && p.maxStock > 0);
    const totalStockValue = products.reduce((sum, p) => sum + p.currentStock * p.costPrice, 0);

    const last30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const movements = await this.prisma.stockMovement.findMany({
      where: { createdAt: { gte: last30 }, ...(branchId ? { branchId } : {}) },
      orderBy: { createdAt: 'desc' }, take: 100,
      include: { product: { select: { name: true, sku: true } }, user: { select: { name: true } } },
    });

    return {
      role: 'ALMACENISTA',
      kpis: {
        totalProducts: products.length,
        lowStockCount: lowStock.length,
        overstockCount: overstock.length,
        totalStockValue: Math.round(totalStockValue * 100) / 100,
      },
      lowStockProducts: lowStock.slice(0, 10),
      recentMovements: movements.slice(0, 20),
      canSeeFinancial: false,
      canSeeCost: true,
    };
  }
}
