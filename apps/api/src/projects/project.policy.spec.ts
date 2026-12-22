import { UserRole, type SafeUser } from '../users/entities/user.entity';
import { ProjectPolicy } from './project.policy';

describe('ProjectPolicy', () => {
  let policy: ProjectPolicy;

  const userWithRoles = (...roles: UserRole[]) =>
    ({ roles }) as unknown as SafeUser;

  beforeEach(() => {
    policy = new ProjectPolicy();
  });

  it('debería estar definida', () => {
    expect(policy).toBeDefined();
  });

  describe('before', () => {
    it('debería permitir a un administrador', () => {
      expect(policy.before(userWithRoles(UserRole.ADMIN))).toBe(true);
    });

    it('debería permitir a un administrador aunque tenga otros roles', () => {
      expect(
        policy.before(
          userWithRoles(UserRole.STUDENT, UserRole.ADMIN, UserRole.PROFESSOR),
        ),
      ).toBe(true);
    });

    it('no debería decidir para usuarios sin rol administrador', () => {
      expect(policy.before(userWithRoles(UserRole.STUDENT))).toBeUndefined();
    });

    it('no debería decidir para un usuario anónimo', () => {
      expect(policy.before(null)).toBeUndefined();
    });
  });

  describe('viewAll', () => {
    it('debería denegar a usuarios no administradores', () => {
      expect(policy.viewAll(userWithRoles(UserRole.STUDENT))).toBe(false);
    });

    it('debería denegar a usuarios anónimos', () => {
      expect(policy.viewAll(null)).toBe(false);
    });
  });
});
