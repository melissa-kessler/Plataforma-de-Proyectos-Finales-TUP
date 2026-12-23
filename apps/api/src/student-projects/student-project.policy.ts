import { Policy } from '@nestjs/authorization';
import { UserRole, type SafeUser } from '../users/entities/user.entity';

/** Permisos para que el alumno cargue y edite sus propios proyectos. */
@Policy()
export class StudentProjectPolicy {
  /** Crear, editar y enviar a revisión proyectos propios. */
  manageOwn(user: SafeUser | null) {
    return !!user && user.roles.includes(UserRole.STUDENT);
  }
}
