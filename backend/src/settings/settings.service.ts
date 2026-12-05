import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../common/audit.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService, private audit: AuditService) {}

  async get() {
    return this.prisma.settings.findUnique({ where: { id: 'singleton' } });
  }

  async update(data: any, user: any, ip?: string, ua?: string) {
    const allowed = [
      'companyName', 'legalName', 'taxId', 'currency', 'currencySymbol',
      'defaultTaxPct', 'invoicePrefix', 'logoUrl',
      'allowNegativeStock', 'enforceWorkHours', 'workStart', 'workEnd',
      'maxLoginAttempts', 'lockMinutes', 'requireApproval', 'lowStockAlerts',
    ];
    const filtered: any = {};
    for (const k of allowed) if (k in data) filtered[k] = data[k];

    const settings = await this.prisma.settings.upsert({
      where: { id: 'singleton' },
      update: filtered,
      create: { id: 'singleton', ...filtered },
    });
    await this.audit.log({
      userId: user.id, action: 'SETTINGS_CHANGE', entity: 'Settings', entityId: 'singleton',
      description: `Configurações atualizadas: ${Object.keys(filtered).join(', ')}`,
      ip, userAgent: ua, metadata: filtered,
    });
    return settings;
  }
}
