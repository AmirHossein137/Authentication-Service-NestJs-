import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TransformResponseInterceptor } from './common/interceptor/transform-response.interceptor';
import { createValidationException } from './common/filters';
import { setupSwagger } from './config/swagger.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Enable Validation For DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      stopAtFirstError: true,
      exceptionFactory: createValidationException,
    }),
  );

  // Transform Response Interceptor
  app.useGlobalInterceptors(new TransformResponseInterceptor());

  setupSwagger(app, configService);

  const port = configService.getOrThrow('PORT');
  const app_name = configService.getOrThrow('APP_NAME');
  await app.listen(port);

  console.log(`Application ${app_name} is running on : ${port}`);
}
void bootstrap();
