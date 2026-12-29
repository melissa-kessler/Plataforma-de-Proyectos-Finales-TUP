import { Policy, type Ability, type PolicyBefore } from '@nestjs/authorization';
import { UserRole, type SafeUser } from '../users/entities/user.entity';

@Policy()
export class AuditLogsPolicy
  implements PolicyBefore<SafeUser, Ability<AuditLogsPolicy>>
{
  before(user: SafeUser | null) {
    if (user?.roles.includes(UserRole.ADMIN)) {
      return true;
    }
  }

  viewAll(_user: SafeUser | null) {
    return false;
  }
}
