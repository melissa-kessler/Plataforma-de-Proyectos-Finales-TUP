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

  it('debería estar definido', () => {
    expect(policy).toBeDefined();
  });

  describe('before', () => {
    it('debería permitir a un administrador', () => {
      expect(policy.before(userWithRoles(UserRole.ADMIN))).toBe(true);
    });

    it('debería permitir a un usuario con el rol administrador entre otros roles', () => {
      const user = userWithRoles(...otherRoles, UserRole.ADMIN);

      expect(policy.before(user)).toBe(true);
    });

    it('no debería decidir para un usuario sin roles', () => {
      expect(policy.before(userWithRoles())).toBeUndefined();
    });

    it('no debería decidir para un usuario con otros roles', () => {
      expect(policy.before(userWithRoles(...otherRoles))).toBeUndefined();
    });

    it('no debería decidir para un usuario anónimo', () => {
      expect(policy.before(null)).toBeUndefined();
    });
  });

  describe.each(['create', 'update', 'remove'] as const)('%s', (ability) => {
    it('debería denegar a un usuario que no es administrador', () => {
      expect(policy[ability](userWithRoles(...otherRoles))).toBe(false);
    });

    it('debería denegar a un usuario anónimo', () => {
      expect(policy[ability](null)).toBe(false);
    });
  });
});