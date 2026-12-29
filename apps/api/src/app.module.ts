import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { SeedModule } from './seed/seed.module';
import { AppMailModule } from './mail/mail.module';
import { ProjectsModule } from './projects/projects.module';
import { PublicationStatusesModule } from './publication-statuses/publication-statuses.module';
import { CategoriesModule } from './categories/categories.module';
import { TechnologiesModule } from './technologies/technologies.module';
import { MultimediaModule } from './multimedia/multimedia.module';
import { ReviewsModule } from './reviews/reviews.module';
import { StudentProjectsModule } from './student-projects/student-projects.module';
import { ProfilesModule } from './profiles/profiles.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        appKey: configService.get<string>('OBSERVE_APP_KEY') ?? 'YOUR_APP_KEY',
        appSecret:
          configService.get<string>('OBSERVE_APP_SECRET') ?? 'YOUR_APP_SECRET',
        serviceId: 'api',
      }),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: Number(configService.get<number>('DB_PORT')),
        username: configService.get<string>('POSTGRES_USER'),
        password: configService.get<string>('POSTGRES_PASSWORD'),
        database: configService.get<string>('POSTGRES_DB'),
        autoLoadEntities: true,
        synchronize: configService.get<string>('NODE_ENV') !== 'production',
      }),
    }),
    EventEmitterModule.forRoot(),
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        accessToken: {
          key: configService.getOrThrow<string>('JWT_SECRET'),
          issuer: 'platform-projects-api',
          audience: 'platform-projects-web',
          ttl: '15m',
        },
        passwordReset: {
          url: `${configService.get<string>('FRONTEND_URL')}/restablecer-contrasena`,
          ttl: '1h',
        },
      }),
    }),
    AuthorizationModule.forRoot(),
    UsersModule,
    AuthModule,
    SeedModule,
    AppMailModule,
    ProjectsModule,
    PublicationStatusesModule,
    CategoriesModule,
    TechnologiesModule,
    MultimediaModule,
    ReviewsModule,
    StudentProjectsModule,
    ProfilesModule,
    NotificationsModule,
    AuditLogsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
