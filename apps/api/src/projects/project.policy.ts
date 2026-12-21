import { Policy, type Ability, type PolicyBefore } from '@nestjs/authorization';
import { UserRole, type SafeUser } from '../users/entities/user.entity';

const hasRole = (user: SafeUser | null, role: UserRole): boolean =>
  !!user && user.roles.includes(role);

@Policy()
export class ProjectPolicy
  implements PolicyBefore<SafeUser, Ability<ProjectPolicy>>
{
  before(user: SafeUser | null) {
    if (hasRole(user, UserRole.ADMIN)) {
      return true;
    }
  }

  viewAll(_user: SafeUser | null) {
    return false;
  }
}