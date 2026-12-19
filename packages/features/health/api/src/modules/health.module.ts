import { Module, type DynamicModule, type FactoryProvider } from '@nestjs/common';
import { HealthController } from '../controllers/health.controller';
import {
  type DatabaseProbe,
  GetDetailedHealthUseCase,
  GetHealthUseCase,
  GetHealthUseCaseExecuter,
} from '../use-cases';

const DATABASE_PROBE = Symbol('DatabaseProbe');

@Module({ controllers: [HealthController] })
export class HealthModule {
  static register(
    probe: Pick<FactoryProvider<DatabaseProbe>, 'inject' | 'useFactory'>,
  ): DynamicModule {
    return {
      module: HealthModule,
      providers: [
        { provide: DATABASE_PROBE, ...probe },
        { provide: GetHealthUseCase, useClass: GetHealthUseCaseExecuter },
        {
          provide: GetDetailedHealthUseCase,
          inject: [DATABASE_PROBE],
          useFactory: (check: DatabaseProbe) => new GetDetailedHealthUseCase(check),
        },
      ],
    };
  }
}
