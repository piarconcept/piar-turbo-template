import type {
  AuthSession,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  IAuthRepository,
  LoginRequest,
  LoginResponse,
  RefreshSessionRequest,
  RefreshSessionResponse,
  RegisterRequest,
  RegisterResponse,
  UpdateUserRoleRequest,
  UpdateUserRoleResponse,
} from '@piar/auth-configuration';
import {
  AccountEntity,
  authorizeAccountWrite,
  InvalidCredentialsError,
  NotFoundError,
  type AccountId,
  type AccountPort,
} from '@piar/domain-models';
import type { JwtTokenService } from '@piar/infra-backend-common-security';
import type { AuthConfig } from '../auth-config';

export class AuthRepository implements IAuthRepository {
  constructor(
    private readonly accountPort: AccountPort,
    private readonly tokenService: JwtTokenService,
    private readonly config: AuthConfig,
    private readonly getActorId: () => AccountId | undefined,
  ) {}

  async login(payload: LoginRequest): Promise<LoginResponse> {
    const account = await this.accountPort.authenticate(payload.email, payload.password);
    if (!account) {
      throw new InvalidCredentialsError(
        'Invalid email or password',
        undefined,
        'invalid_credentials',
      );
    }
    return { account, session: this.createSession(account, payload.rememberMe) };
  }

  async refresh(payload: RefreshSessionRequest): Promise<RefreshSessionResponse> {
    const decoded = await this.tokenService.verify(payload.refreshToken, 'refresh');
    const account = await this.accountPort.getById(decoded.accountId);
    if (!account) {
      throw new InvalidCredentialsError(
        'Invalid refresh token',
        undefined,
        'invalid_refresh_token',
      );
    }
    return { ...this.createSession(account, true), account };
  }

  async register(payload: RegisterRequest): Promise<RegisterResponse> {
    const account = await this.accountPort.create(
      new AccountEntity({ id: '', accountCode: payload.accountCode, email: payload.email }),
      payload.password,
      this.config.localBootstrap,
    );
    return { account };
  }

  async forgotPassword(_payload: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    return {
      success: true,
      message:
        'Request received. Recovery instructions depend on the configured delivery provider.',
    };
  }

  async updateUserRole({ userId, role }: UpdateUserRoleRequest): Promise<UpdateUserRoleResponse> {
    const actorId = authorizeAccountWrite(this.getActorId(), userId, 'update', role);
    const account = await this.accountPort.update(userId.toLowerCase(), { role }, { actorId });
    if (!account) throw new NotFoundError('Account', userId, 'account_not_found');
    return { account };
  }

  private createSession(account: AccountEntity, rememberMe = false): AuthSession {
    const iat = Math.floor(Date.now() / 1000);
    const claims = {
      accountId: account.id,
      email: account.email,
      role: account.role ?? 'user',
      iat,
    };
    const { accessSeconds, refreshSeconds } = this.config;
    const session: AuthSession = {
      token: this.tokenService.sign(
        { ...claims, tokenType: 'access' },
        { expiresIn: accessSeconds },
      ),
      expiresAt: new Date((iat + accessSeconds) * 1000).toISOString(),
    };
    if (rememberMe) {
      session.refreshToken = this.tokenService.sign(
        { ...claims, tokenType: 'refresh' },
        { expiresIn: refreshSeconds },
      );
      session.refreshExpiresAt = new Date((iat + refreshSeconds) * 1000).toISOString();
    }
    return session;
  }
}
