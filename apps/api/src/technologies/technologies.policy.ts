import { Policy, type Ability, type PolicyBefore } from '@nestjs/authorization';
import { UserRole, type SafeUser } from '../users/entities/user.entity';

@Policy()
export class TechnologiesPolicy
  implements PolicyBefore<SafeUser, Ability<TechnologiesPolicy>>
{
  before(user: SafeUser | null) {
    if (!!user && user.roles.includes(UserRole.ADMIN)) {
      return true;
    }
  }

  create(_user: SafeUser | null) {
    return false;
  }

  update(_user: SafeUser | null) {
    return false;
  }

  remove(_user: SafeUser | null) {
    return false;
  }
}