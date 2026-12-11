import { UserRole, type SafeUser } from '../users/entities/user.entity';
import { TechnologiesPolicy } from './technologies.policy';

describe('TechnologiesPolicy', () => {
  let policy: TechnologiesPolicy;

  const userWithRoles = (...roles: UserRole[]) =>
    ({ roles }) as unknown as SafeUser;

  const otherRoles = Object.values(UserRole).filter(
    (role) => role !== UserRole.ADMIN,
  );

  beforeEach(() => {
    policy = new TechnologiesPolicy();
  });

  it('should be defined', () => {
    expect(policy).toBeDefined();
  });

  describe('before', () => {
    it('should allow an admin', () => {
      expect(policy.before(userWithRoles(UserRole.ADMIN))).toBe(true);
    });

    it('should allow a user with admin among other roles', () => {
      const user = userWithRoles(...otherRoles, UserRole.ADMIN);

      expect(policy.before(user)).toBe(true);
    });

    it('should not decide for a user without roles', () => {
      expect(policy.before(userWithRoles())).toBeUndefined();
    });

    it('should not decide for a user with other roles', () => {
      expect(policy.before(userWithRoles(...otherRoles))).toBeUndefined();
    });

    it('should not decide for an anonymous user', () => {
      expect(policy.before(null)).toBeUndefined();
    });
  });

  describe.each(['create', 'update', 'remove'] as const)('%s', (ability) => {
    it('should deny a non admin user', () => {
      expect(policy[ability](userWithRoles(...otherRoles))).toBe(false);
    });

    it('should deny an anonymous user', () => {
      expect(policy[ability](null)).toBe(false);
    });
  });
});