import { ConfigService } from '@nestjs/config';
import {
  FileMailTransport,
  MailTransport,
  ResendTransport,
  SmtpTransport,
} from '@nestjs/mail';

export function createMailTransport(config: ConfigService): MailTransport {
  const transportType = config.get<string>('MAIL_TRANSPORT', 'file');

  switch (transportType) {
    case 'file':
      return new FileMailTransport({
        directory: config.get<string>('MAIL_FILE_DIRECTORY', 'var/mail'),
      });
    case 'smtp':
      return new SmtpTransport({
        url: config.getOrThrow<string>('MAIL_SMTP_URL'),
        startTls:
          config.get<string>('NODE_ENV') === 'production'
            ? 'required'
            : 'opportunistic',
      });
    case 'resend':
      return new ResendTransport({
        apiKey: config.getOrThrow<string>('MAIL_RESEND_API_KEY'),
      });
    default:
      throw new Error(`Transporte de correo no soportado: ${transportType}`);
  }
}
