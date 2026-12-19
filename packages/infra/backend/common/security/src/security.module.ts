import { DynamicModule, Global, Module, type ModuleMetadata } from '@nestjs/common';
import { JwtModule, type JwtSignOptions } from '@nestjs/jwt';
import { AccountPort } from '@piar/domain-models';
import { AdminGuard } from './guards/admin.guard';
import { JwtAuthGuard, LOAD_SESSION_ACCOUNT } from './guards/jwt-auth.guard';
import { JwtTokenService } from './jwt/jwt-token.service';

export interface SecurityModuleOptions {
  secret: string;
  expiresIn?: JwtSignOptions['expiresIn'];
}

@Global()
@Module({})
export class SecurityModule {
  static register(
    options: SecurityModuleOptions | (() => SecurityModuleOptions),
    imports: ModuleMetadata['imports'],
  ): DynamicModule {
    return {
      module: SecurityModule,
      imports: [
        ...(imports ?? []),
        JwtModule.registerAsync({
          useFactory: () => {
            const config = typeof options === 'function' ? options() : options;
            return {
              secret: config.secret,
              signOptions: { expiresIn: config.expiresIn ?? '1h', algorithm: 'HS256' },
            };
          },
        }),
      ],
      providers: [
        {
          provide: LOAD_SESSION_ACCOUNT,
          inject: [AccountPort],
          useFactory: (accounts: AccountPort) => accounts.getById.bind(accounts),
        },
        JwtTokenService,
        JwtAuthGuard,
        AdminGuard,
      ],
      exports: [LOAD_SESSION_ACCOUNT, JwtTokenService, JwtAuthGuard, AdminGuard, JwtModule],
    };
  }
}
