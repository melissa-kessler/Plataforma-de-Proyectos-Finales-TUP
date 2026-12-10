import { Policy, type Ability, type PolicyBefore } from '@nestjs/authorization';
import { UserRole, type SafeUser } from '../users/entities/user.entity';

const hasRole = (user: SafeUser | null, role: UserRole): boolean =>
  !!user && user.roles.includes(role);

/** Permisos del flujo de revisión de proyectos (RF-008). */
@Policy()
export class ReviewPolicy
  implements PolicyBefore<SafeUser, Ability<ReviewPolicy>>
{
  /** El admin puede todo. */
  before(user: SafeUser | null) {
    if (hasRole(user, UserRole.ADMIN)) {
      return true;
    }
  }

  /** Ver la bandeja de proyectos a revisar. */
  viewQueue(user: SafeUser | null) {
    return hasRole(user, UserRole.PROFESSOR);
  }

  /** Aprobar, observar o rechazar un proyecto. */
  decide(user: SafeUser | null) {
    return hasRole(user, UserRole.PROFESSOR);
  }

  /** Ver los proyectos propios y sus observaciones (dashboard del alumno). */
  viewOwn(user: SafeUser | null) {
    return hasRole(user, UserRole.STUDENT);
  }

}