import { ReviewPolicy } from './review.policy';
import { UserRole, UserStatus, type SafeUser } from '../users/entities/user.entity';

const makeUser = (overrides: Partial<SafeUser> = {}): SafeUser => ({
  id: 'user-1',
  firstName: 'Test',
  lastName: 'User',
  email: 'test@utn.edu.ar',
  roles: [UserRole.STUDENT],
  status: UserStatus.ACTIVE,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe('ReviewPolicy', () => {
  let policy: ReviewPolicy;

  beforeEach(() => {
    policy = new ReviewPolicy();
  });

  describe('before', () => {
    it('deberia habilitar siempre a un admin', () => {
      const admin = makeUser({ roles: [UserRole.ADMIN] });
      expect(policy.before(admin)).toBe(true);
    });

    it('deberia delegar la validacion para un professor', () => {
      const professor = makeUser({ roles: [UserRole.PROFESSOR] });
      expect(policy.before(professor)).toBeUndefined();
    });

    it('deberia delegar la validacion para un usuario no autenticado', () => {
      expect(policy.before(null)).toBeUndefined();
    });
  });
  
  describe.each(['viewQueue', 'decide'] as const)('%s', (ability) => {
    it('deberia permitir a un professor', () => {
      const professor = makeUser({ roles: [UserRole.PROFESSOR] });
      expect(policy[ability](professor)).toBe(true);
    });

    it('deberia no permitir a un student', () => {
      const student = makeUser({ roles: [UserRole.STUDENT] });
      expect(policy[ability](student)).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado', () => {
      expect(policy[ability](null)).toBe(false);
    });
  });

  describe('viewOwn', () => {
    it('deberia permitir a un student', () => {
      const student = makeUser({ roles: [UserRole.STUDENT] });
      expect(policy.viewOwn(student)).toBe(true);
    });

    it('deberia no permitir a un professor', () => {
      const professor = makeUser({ roles: [UserRole.PROFESSOR] });
      expect(policy.viewOwn(professor)).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado', () => {
      expect(policy.viewOwn(null)).toBe(false);
    });
  });
});