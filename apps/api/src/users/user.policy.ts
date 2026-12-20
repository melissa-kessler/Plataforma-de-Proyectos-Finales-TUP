import { Policy, type Ability, type PolicyBefore } from '@nestjs/authorization';
import { UserRole, type SafeUser } from './entities/user.entity';

const hasRole = (user: SafeUser | null, role: UserRole): boolean =>
  !!user && user.roles.includes(role);

@Policy()
export class UserPolicy implements PolicyBefore<SafeUser, Ability<UserPolicy>> {
  before(user: SafeUser | null, ability: Ability<UserPolicy>) {
    if (ability === 'suspend' || ability === 'updateRoles') {
      return;
    }

    if (hasRole(user, UserRole.ADMIN)) {
      return true;
    }
  }

  viewAll(_user: SafeUser | null) {
    return false;
  }

  viewPending(_user: SafeUser | null) {
    return false;
  }

  create(_user: SafeUser | null) {
    return false;
  }

  approve(_user: SafeUser | null) {
    return false;
  }

  reject(_user: SafeUser | null) {
    return false;
  }

  reactivate(_user: SafeUser | null) {
    return false;
  }

  updateRoles(user: SafeUser | null, targetUserId: string) {
    return !!user && hasRole(user, UserRole.ADMIN) && user.id !== targetUserId;
  }

  suspend(user: SafeUser | null, targetUserId: string) {
    return !!user && hasRole(user, UserRole.ADMIN) && user.id !== targetUserId;
  }

  view(user: SafeUser | null, targetUserId: string) {
    return !!user && user.id === targetUserId;
  }

  update(user: SafeUser | null, targetUserId: string) {
    return !!user && user.id === targetUserId;
  }
}
