import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common/pipes/index.js';
import { AppModule, ObserveInstrument } from './app.module';
import { AuditLogsMiddleware } from './audit-logs/audit-logs.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api');
  const auditLogsMiddleware = app.get(AuditLogsMiddleware);
  app.use(auditLogsMiddleware.use.bind(auditLogsMiddleware));

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin:
      configService.get<string>('FRONTEND_URL') ?? 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  });

  await app.listen(Number(configService.get('PORT', 3001)), '0.0.0.0');
}
void bootstrap();
