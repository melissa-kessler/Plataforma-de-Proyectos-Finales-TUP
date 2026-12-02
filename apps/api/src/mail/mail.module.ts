import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailModule } from '@nestjs/mail';
import { createMailTransport } from './mail.transport';

@Module({
  imports: [
    MailModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config) => ({
        transport: createMailTransport(config),
        from: config.get(
          'MAIL_FROM',
          'Plataforma de Proyectos <no-reply@plataforma.com>',
        ),
      }),
    }),
  ],
  providers: [],
  exports: [],
})
export class AppMailModule {}
