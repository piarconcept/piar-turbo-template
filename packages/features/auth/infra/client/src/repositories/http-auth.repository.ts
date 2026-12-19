import type {
  AuthSession,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  IAuthRepository,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshSessionRequest,
  RefreshSessionResponse,
  UpdateUserRoleRequest,
  UpdateUserRoleResponse,
} from '@piar/auth-configuration';
import { AccountEntity, type AccountEntityProps } from '@piar/domain-models';
import { HttpClient } from '@piar/infra-client-common-http';

type AccountResponse = { account: AccountEntityProps };

export class HttpAuthRepository implements IAuthRepository {
  private readonly httpClient: HttpClient;

  constructor(
    baseUrl: string,
    private readonly accessToken?: string,
  ) {
    this.httpClient = new HttpClient(baseUrl);
    if (accessToken) this.httpClient.setBearerToken(accessToken);
  }

  async login(payload: LoginRequest): Promise<LoginResponse> {
    const { account, session } = await this.httpClient.post<
      AccountResponse & { session: AuthSession }
    >('/auth/login', payload);
    return { account: new AccountEntity(account), session };
  }

  async refresh(payload: RefreshSessionRequest): Promise<RefreshSessionResponse> {
    const { account, ...session } = await this.httpClient.post<AccountResponse & AuthSession>(
      '/auth/refresh',
      payload,
    );
    return { ...session, account: new AccountEntity(account) };
  }

  async register(payload: RegisterRequest): Promise<RegisterResponse> {
    const { account } = await this.httpClient.post<AccountResponse>('/auth/register', payload);
    return { account: new AccountEntity(account) };
  }

  forgotPassword(payload: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    return this.httpClient.post<ForgotPasswordResponse>('/auth/forgot-password', payload);
  }

  async updateUserRole({ userId, role }: UpdateUserRoleRequest): Promise<UpdateUserRoleResponse> {
    if (!this.accessToken) throw new Error('An administrator session is required.');
    const { account } = await this.httpClient.patch<AccountResponse>('/auth/roles', {
      userId,
      role,
    });
    return { account: new AccountEntity(account) };
  }
}
