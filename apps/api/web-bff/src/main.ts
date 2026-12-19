import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { loadConfigurationParams } from './config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const { port, origins, swagger } = app
    .get(ConfigService)
    .getOrThrow<ReturnType<typeof loadConfigurationParams>['app']>('app');

  app.useGlobalPipes(
    new ValidationPipe({
      forbidNonWhitelisted: true,
      transform: true,
      validationError: { target: false, value: false },
      whitelist: true,
    }),
  );

  // Enable CORS for web client
  app.enableCors({ origin: origins, credentials: true });

  if (swagger) {
    const config = new DocumentBuilder()
      .setTitle('Web BFF API')
      .setDescription('Backend for Frontend API for the web application')
      .setVersion('0.1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs', app, document);

    console.warn(`📚 Swagger documentation available at: http://localhost:${port}/api-docs`);
  }

  await app.listen(port);

  console.warn(`🚀 Web BFF is running on: http://localhost:${port}`);
}

bootstrap();
