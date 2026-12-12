import { Injectable } from '@nestjs/common';
import { html, Mailable } from '@nestjs/mail';
import { UserRole } from '../entities/user.entity';

export interface AccountCreatedMailData {
  firstName: string;
  roles: UserRole[];
  setupPasswordUrl: string;
}

const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'Administrador',
  [UserRole.PROFESSOR]: 'Docente',
  [UserRole.STUDENT]: 'Alumno',
};

@Injectable()
export class AccountCreatedMail implements Mailable<AccountCreatedMailData> {
  render({ firstName, roles, setupPasswordUrl }: AccountCreatedMailData) {
    const rolesText = roles.map((role) => ROLE_LABELS[role]).join(', ');
    const roleLabel = roles.length === 1 ? 'Rol asignado' : 'Roles asignados';

    return {
      subject: 'Te damos la bienvenida: tu cuenta fue creada',
      html: html`
        <p>Hola ${firstName},</p>
        <p>
          Un administrador creó tu cuenta en la Plataforma de Proyectos Finales
          TUP. ${roleLabel}: <strong>${rolesText}</strong>.
        </p>
        <p>
          Para ingresar por primera vez, primero necesitás configurar tu
          contraseña desde el siguiente enlace:
        </p>
        <p><a href="${setupPasswordUrl}">Configurar mi contraseña</a></p>
      `,
    };
  }
}
