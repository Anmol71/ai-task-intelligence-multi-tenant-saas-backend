import 'dotenv/config';

import { ConsoleLogger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';

import { AppModule } from '@/app.module';
import { GlobalConfigOptions } from '@/config/global.config';
import helmet from 'helmet';
import { Environment } from './config/enums/environment.enum';
import { ApiExceptionFilter } from './filters/api-exception/api-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
    logger: new ConsoleLogger({
      prefix: process.env.APP_NAME ?? 'Nest',
    }),
  });

  // Core security headers
  app.use(helmet.xContentTypeOptions()); // X-Content-Type-Options: nosniff
  app.use(helmet.frameguard({ action: 'deny' })); // X-Frame-Options: DENY
  app.use(helmet.referrerPolicy({ policy: 'no-referrer' })); // Referrer-Policy: no-referrer

  const globalConfig = app.get(GlobalConfigOptions);
  if (globalConfig.NODE_ENV === Environment.Production) {
    app.use(
      helmet.hsts({
        maxAge: 31536000, // 1 year in seconds
        includeSubDomains: true,
        preload: false,
      }),
    );
  }
  // end security headers

  const exceptionFilter = await app.resolve(ApiExceptionFilter);

  app.useGlobalFilters(exceptionFilter);
  app.setGlobalPrefix('api');

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
    }),
  );

  app.use(cookieParser());

  if (globalConfig.CORS.ENABLED) {
    const allowedOrigins = globalConfig.CORS.ALLOWED_ORIGINS;

    app.enableCors({
      origin: allowedOrigins,
      methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
      credentials: true,
    });
  }

  const config = new DocumentBuilder()
    .setTitle(globalConfig.APP_NAME)
    .setDescription(
      'The NestJS boilerplate with all you need to build your new RESTful API.',
    )
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/docs', app, document);

  const port = globalConfig.PORT;
  await app.listen(port);
}
bootstrap();
