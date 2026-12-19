import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { AccountPort } from '@piar/domain-models';
import { JwtTokenService } from '../jwt/jwt-token.service';
import type { JwtPayload } from '../types/jwt-payload';

export const LOAD_SESSION_ACCOUNT = Symbol('LoadSessionAccount');

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(JwtTokenService) private readonly tokenService: JwtTokenService,
    @Inject(LOAD_SESSION_ACCOUNT) private readonly loadAccount: AccountPort['getById'],
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const header = request.headers?.authorization ?? request.headers?.Authorization;
    const token = typeof header === 'string' && /^Bearer (\S+)$/i.exec(header);
    if (!token) throw new UnauthorizedException();

    const payload = await this.tokenService.verify(token[1], 'access');
    const account = await this.loadAccount(payload.accountId);
    if (!account) throw new UnauthorizedException();

    request.user = {
      accountId: account.id,
      email: account.email,
      role: account.role ?? 'user',
      tokenType: 'access',
    } satisfies JwtPayload;
    return true;
  }
}
