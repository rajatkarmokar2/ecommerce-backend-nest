import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.enableCors({
    origin: [configService.get<string>('CLIENT_URL')],
    credentials: true,
  });
  app.use(cookieParser());
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.use('/uploads', express.static('uploads'));

  const config = new DocumentBuilder()
    .setTitle('Ecommerce API')
    .setDescription('API documentation for ecommerce app')
    .setVersion('1.0')
    // .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/v1/docs', app, document);

  await app.listen(configService.get<number>('PORT') || 4000, () => {
    console.log(configService.get<string>('CLIENT_URL'));
    console.log(
      `Server is running on port ${configService.get<number>('PORT') || 4000}`,
    );
  });
}
bootstrap();
