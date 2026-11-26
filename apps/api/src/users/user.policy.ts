import { Policy, type PolicyBefore } from '@nestjs/authorization';
import { UserRole, type User } from './entities/user.entity';

@Policy()
export class UserPolicy implements PolicyBefore<User> {
  before(user: User | null) {
    if (user?.role === UserRole.ADMIN) {
      return true;
    }
  }

  viewAll(_user: User | null) {
    return false;
  }

  viewPending(_user: User | null) {
    return false;
  }

  approve(_user: User | null) {
    return false;
  }

  delete(user: User | null, targetUserId: string) {
    return !!user && user.role === UserRole.ADMIN && user.id !== targetUserId;
  }

  view(user: User | null, targetUserId: string) {
    return !!user && user.id === targetUserId;
  }

  update(user: User | null, targetUserId: string) {
    return !!user && user.id === targetUserId;
  }
}
