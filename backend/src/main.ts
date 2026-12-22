import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import type { Express } from 'express';
import { AppModule } from './app.module';
import * as qs from 'qs';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true, // required for Calendly webhook HMAC signature verification
  });
  const httpAdapter = app.getHttpAdapter();
  const instance = httpAdapter.getInstance() as Express;
  instance.set('trust proxy', 1);

  //* enable cors //
  app.enableCors({
    origin: true,
    allowedHeaders: [
      'Origin',
      'Content-Type',
      'Accept',
      'Observe',
      'Authorization',
      'Request-From',
      'Device-Id',
      'X-Requested-With',
      'X-HTTP-Method-Override',
      'Credentials',
      'x-api-key',
    ],
    methods: ['GET', 'PUT', 'POST', 'DELETE', 'UPDATE', 'OPTIONS', 'PATCH'],
    //* Allow credentials (cookies, authorization headers, etc.)
    credentials: true,
  });

  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector), {
      excludeExtraneousValues: true,
    }),
  );

  instance.set('query parser', (query: string) => qs.parse(query));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.setGlobalPrefix('api');
  await app.listen(process.env.PORT ?? 3001);
}
void bootstrap();
