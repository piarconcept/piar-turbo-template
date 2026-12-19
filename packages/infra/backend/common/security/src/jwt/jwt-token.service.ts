import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import { isAccountRole } from '@piar/domain-models';
import type { JwtPayload } from '../types/jwt-payload';

const UUID = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

@Injectable()
export class JwtTokenService {
  constructor(@Inject(JwtService) private readonly jwtService: JwtService) {}

  sign(payload: JwtPayload, options?: Pick<JwtSignOptions, 'expiresIn'>): string {
    return this.jwtService.sign(payload, options);
  }

  async verify(token: string, expectedType: JwtPayload['tokenType']): Promise<JwtPayload> {
    let claims: Partial<JwtPayload> & { exp?: number };
    try {
      claims = await this.jwtService.verifyAsync(token, { algorithms: ['HS256'] });
    } catch {
      throw new UnauthorizedException();
    }

    if (
      claims?.tokenType !== expectedType ||
      typeof claims.accountId !== 'string' ||
      !UUID.test(claims.accountId) ||
      !isAccountRole(claims.role) ||
      typeof claims.exp !== 'number' ||
      !Number.isSafeInteger(claims.exp) ||
      claims.exp <= Date.now() / 1000 ||
      (claims.email !== undefined && typeof claims.email !== 'string')
    ) {
      throw new UnauthorizedException();
    }

    return {
      accountId: claims.accountId.toLowerCase(),
      role: claims.role,
      email: claims.email,
      tokenType: expectedType,
    };
  }
}
