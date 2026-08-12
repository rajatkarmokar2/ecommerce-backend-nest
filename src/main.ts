import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import bodyParser from 'body-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import * as fs from 'fs';
import { LoggingInterceptor } from './common/interceptors/logging/logging.interceptor';
import { ResponseInterceptor } from './common/interceptors/response/response.interceptor';
import { RetryTimeoutInterceptor } from './common/interceptors/timeout/retry.interceptor';
import helmet from 'helmet';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

/*
mg ip cs if

middleware
guard
interceptor before
pipe
controller
service
interceptor after
filter
*/

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.use(
    '/api/v1/payment/webhook',
    bodyParser.raw({ type: 'application/json' }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(
    express.urlencoded({
      extended: true,
      limit: '1mb',
    }),
  );
  app.use(cookieParser());
  app.use(helmet());
  app.use('/uploads', express.static('uploads'));

  app.enableCors({
    origin: ['http://localhost:3000', configService.get<string>('CLIENT_URL')],
    credentials: true,
  });

  app.setGlobalPrefix('api/v1');
  
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalInterceptors(
    new LoggingInterceptor(),
    new ResponseInterceptor(),
    new RetryTimeoutInterceptor(),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  const config = new DocumentBuilder()
    .setTitle('Ecommerce API')
    .setDescription('API documentation for ecommerce app')
    .setVersion('1.0')
    // .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: (_, methodKey) => methodKey,
  });

  SwaggerModule.setup('api/v1/docs', app, document);

  fs.writeFileSync('./swagger.json', JSON.stringify(document, null, 2));

  app.getHttpAdapter().get('/swagger.json', (_req, res) => {
    res.json(document);
  });

  await app.listen(configService.get<number>('PORT') || 4000, () => {
    console.log(`Server running`);
  });
}
bootstrap();
