import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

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
    }),
  );
  const port = configService.getOrThrow('PORT');
  const app_name = configService.getOrThrow('APP_NAME');
  await app.listen(port);

  console.log(`Application ${app_name} is running on : ${port}`);
}
void bootstrap();
