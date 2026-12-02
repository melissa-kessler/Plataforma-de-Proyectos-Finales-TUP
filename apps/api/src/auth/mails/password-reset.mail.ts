import { PasswordResetLink } from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { html, Mailable } from '@nestjs/mail';

@Injectable()
export class PasswordResetMail implements Mailable<PasswordResetLink> {
  render({ url }: PasswordResetLink) {
    return {
      subject: 'Restablecer contraseña',
      html: html`
        <p>Recibimos una solicitud para restablecer tu contraseña.</p>
        <p><a href="${url}">Elegir una nueva contraseña</a></p>
        <p>
          Este enlace funciona una sola vez. Si no fuiste vos, ignorá este
          correo.
        </p>
      `,
    };
  }
}
