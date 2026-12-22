import { Injectable } from '@nestjs/common';
import { html, Mailable } from '@nestjs/mail';

export interface AccountApprovedMailData {
  firstName: string;
  loginUrl: string;
}

@Injectable()
export class AccountApprovedMail implements Mailable<AccountApprovedMailData> {
  render({ firstName, loginUrl }: AccountApprovedMailData) {
    return {
      subject: 'Tu cuenta fue aprobada',
      html: html`
        <p>Hola ${firstName},</p>
        <p>
          Tu solicitud de registro fue aprobada por un administrador. Ya podés
          ingresar a la plataforma con tu correo y contraseña.
        </p>
        <p><a href="${loginUrl}">Iniciar sesión</a></p>
      `,
    };
  }
}
