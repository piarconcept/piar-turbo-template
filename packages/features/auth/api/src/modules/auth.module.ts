import { DynamicModule, Module, ModuleMetadata, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { AuthRepository, resolveAuthConfig, type AuthConfig } from '@piar/auth-infra-backend';
import {
  JwtTokenService,
  SecurityModule,
  type JwtPayload,
} from '@piar/infra-backend-common-security';
import { AuthController } from '../controllers/auth.controller';
import {
  ForgotPasswordUseCase,
  ForgotPasswordUseCaseExecuter,
  LoginUseCase,
  LoginUseCaseExecuter,
  RefreshSessionUseCase,
  RefreshSessionUseCaseExecuter,
  RegisterUseCase,
  RegisterUseCaseExecuter,
  UpdateUserRoleUseCase,
  UpdateUserRoleUseCaseExecuter,
} from '../use-cases';
import { AccountPort } from '@piar/domain-models';
import { resolveJwtSecret } from '../security/resolve-jwt-secret';

const AUTH_CONFIG = Symbol('AuthConfig');

@Module({
  controllers: [AuthController],
})
export class AuthModule {
  static register(imports: ModuleMetadata['imports']): DynamicModule {
    return {
      module: AuthModule,
      imports: [
        ...(imports ?? []),
        SecurityModule.register(() => ({ secret: resolveJwtSecret() }), imports),
      ],
      providers: [
        { provide: AUTH_CONFIG, useFactory: () => resolveAuthConfig(process.env) },
        {
          provide: AuthRepository,
          scope: Scope.REQUEST,
          useFactory: (
            accountPort: AccountPort,
            tokenService: JwtTokenService,
            config: AuthConfig,
            request: { user?: JwtPayload },
          ) => new AuthRepository(accountPort, tokenService, config, () => request.user?.accountId),
          inject: [AccountPort, JwtTokenService, AUTH_CONFIG, REQUEST],
        },
        {
          provide: LoginUseCase,
          useFactory: (repository: AuthRepository) => new LoginUseCaseExecuter(repository),
          inject: [AuthRepository],
        },
        {
          provide: RefreshSessionUseCase,
          useFactory: (repository: AuthRepository) => new RefreshSessionUseCaseExecuter(repository),
          inject: [AuthRepository],
        },
        {
          provide: RegisterUseCase,
          useFactory: (repository: AuthRepository) => new RegisterUseCaseExecuter(repository),
          inject: [AuthRepository],
        },
        {
          provide: ForgotPasswordUseCase,
          useFactory: (repository: AuthRepository) => new ForgotPasswordUseCaseExecuter(repository),
          inject: [AuthRepository],
        },
        {
          provide: UpdateUserRoleUseCase,
          useFactory: (repository: AuthRepository) => new UpdateUserRoleUseCaseExecuter(repository),
          inject: [AuthRepository],
        },
      ],
      exports: [],
    };
  }
}
