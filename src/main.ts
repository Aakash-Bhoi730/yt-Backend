import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { ThrottlerExceptionFilter } from './common/filter/throttler-exception.filter';
import { TransformInterceptor } from './interceptor/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({ origin: '*', methods: 'GET,POST,PUT,PATCH,DELETE,OPTIONS', credentials: true });
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.setGlobalPrefix('api');
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new ThrottlerExceptionFilter());

  // API docs at /apiDocs, left out of production builds
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder().setTitle('TrackFlow Endpoints').setDescription('API for TrackFlow').setVersion('1.0').addBearerAuth({ type: 'http', scheme: 'Bearer', bearerFormat: 'JWT', in: 'header' }, 'authorization').build();
    SwaggerModule.setup('apiDocs', app, SwaggerModule.createDocument(app, config));
  }

  app.use(helmet());
  app.disable('x-powered-by');

  await app.listen(process.env.PORT || 3000);
}
bootstrap();
