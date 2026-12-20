import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(
  app: INestApplication,
  configService: ConfigService,
): void {
  const appName = configService.getOrThrow<string>('APP_NAME');

  const config = new DocumentBuilder()
    .setTitle(appName)
    .setDescription('مستندات API سرویس احراز هویت')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        in: 'header',
      },
      'access-token',
    )
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, documentFactory, {
    customSiteTitle: `${appName} api`,
    swaggerUrl: '/api-json',
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}
