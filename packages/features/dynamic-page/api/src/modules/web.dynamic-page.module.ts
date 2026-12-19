import { DynamicModule, Module, type ModuleMetadata } from '@nestjs/common';
import { DynamicPagePort } from '@piar/domain-models';
import { WebDynamicPageController } from '../controllers';
import { GetPublicDynamicPageBySlugUseCase } from '../use-cases';

@Module({
  controllers: [WebDynamicPageController],
})
export class WebDynamicPageModule {
  static register(imports: ModuleMetadata['imports']): DynamicModule {
    return {
      module: WebDynamicPageModule,
      imports,
      providers: [
        {
          provide: GetPublicDynamicPageBySlugUseCase,
          useFactory: (dynamicPagePort: DynamicPagePort) =>
            new GetPublicDynamicPageBySlugUseCase(dynamicPagePort),
          inject: [DynamicPagePort],
        },
      ],
      exports: [],
    };
  }
}
