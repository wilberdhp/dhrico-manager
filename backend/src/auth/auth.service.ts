import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { AuditService } from '../common/audit.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private config: ConfigService,
    private audit: AuditService,
  ) {}

  async login(dto: LoginDto, ip: string, userAgent: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    if (!user) {
      await this.audit.log({
        action: 'FAILED_LOGIN',
        entity: 'User',
        description: `Tentativa de login falhou para email não cadastrado: ${dto.email}`,
        ip, userAgent,
        metadata: { email: dto.email },
      });
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (!user.approved) {
      await this.audit.log({
        userId: user.id, action: 'FAILED_LOGIN', entity: 'User',
        description: 'Conta ainda não aprovada pelo administrador',
        ip, userAgent,
      });
      throw new UnauthorizedException('Conta não aprovada');
    }

    if (!user.active) {
      await this.audit.log({
        userId: user.id, action: 'FAILED_LOGIN', entity: 'User',
        description: 'Conta desativada', ip, userAgent,
      });
      throw new UnauthorizedException('Conta desativada');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await this.audit.log({
        userId: user.id, action: 'LOCK_ACCOUNT', entity: 'User',
        description: `Tentativa de login em conta bloqueada até ${user.lockedUntil.toISOString()}`,
        ip, userAgent,
      });
      throw new UnauthorizedException('Conta bloqueada. Tente novamente mais tarde.');
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      const settings = await this.prisma.settings.findUnique({ where: { id: 'singleton' } });
      const maxAttempts = settings?.maxLoginAttempts ?? 5;
      const lockMinutes = settings?.lockMinutes ?? 15;
      const failed = user.failedLoginCount + 1;
      const shouldLock = failed >= maxAttempts;

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginCount: failed,
          lockedUntil: shouldLock ? new Date(Date.now() + lockMinutes * 60_000) : null,
        },
      });

      await this.audit.log({
        userId: user.id,
        action: shouldLock ? 'LOCK_ACCOUNT' : 'FAILED_LOGIN',
        entity: 'User',
        description: shouldLock
          ? `Conta bloqueada após ${failed} tentativas falhas`
          : `Senha incorreta (${failed}/${maxAttempts})`,
        ip, userAgent,
      });
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Reset failed login and update last login info
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
        lastLoginIp: ip,
        lastUserAgent: userAgent,
      },
    });

    await this.audit.log({
      userId: user.id, action: 'LOGIN', entity: 'User',
      description: `Login bem-sucedido - papel: ${user.role}`,
      ip, userAgent,
    });

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      branchId: user.branchId,
    };
    const token = this.jwtService.sign(payload);

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        branchId: user.branchId,
      },
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { branch: true },
    });
    if (!user) throw new UnauthorizedException();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...result } = user;
    return result;
  }
}
