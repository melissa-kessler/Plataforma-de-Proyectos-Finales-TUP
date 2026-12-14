import { UserPolicy } from './user.policy';
import { UserRole, UserStatus, type SafeUser } from './entities/user.entity';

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

describe('UserPolicy', () => {
  let policy: UserPolicy;

  beforeEach(() => {
    policy = new UserPolicy();
  });

  describe('before', () => {
    it.each([
      'viewAll',
      'viewPending',
      'create',
      'approve',
      'reject',
      'reactivate',
      'view',
      'update',
    ] as const)('deberia habilitar a un admin para la habilidad %s', (ability) => {
      const admin = makeUser({ roles: [UserRole.ADMIN] });
      const result = policy.before(admin, ability);
      expect(result).toBe(true);
    });

    it('deberia habilitar a un usuario con multiples roles incluyendo admin en habilidades generales', () => {
      const admin = makeUser({ roles: [UserRole.STUDENT, UserRole.ADMIN] });
      const result = policy.before(admin, 'viewAll');
      expect(result).toBe(true);
    });

    it('deberia delegar la validacion cuando un admin intenta suspender', () => {
      const admin = makeUser({ roles: [UserRole.ADMIN] });
      const result = policy.before(admin, 'suspend');
      expect(result).toBeUndefined();
    });

    it('deberia delegar la validacion cuando un admin intenta cambiar roles', () => {
      const admin = makeUser({ roles: [UserRole.ADMIN] });
      const result = policy.before(admin, 'updateRoles');
      expect(result).toBeUndefined();
    });

    it('deberia no habilitar directamente a un student en habilidades generales', () => {
      const student = makeUser({ roles: [UserRole.STUDENT] });
      const result = policy.before(student, 'viewAll');
      expect(result).toBeUndefined();
    });

    it('deberia no habilitar directamente a un professor en habilidades generales', () => {
      const professor = makeUser({ roles: [UserRole.PROFESSOR] });
      const result = policy.before(professor, 'viewAll');
      expect(result).toBeUndefined();
    });

    it('deberia no habilitar directamente a un usuario no autenticado en habilidades generales', () => {
      const result = policy.before(null, 'viewAll');
      expect(result).toBeUndefined();
    });
  });

  describe('viewAll', () => {
    it('deberia no permitir a un student listar todos los usuarios', () => {
      const student = makeUser({ roles: [UserRole.STUDENT] });
      const result = policy.viewAll(student);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un professor listar todos los usuarios', () => {
      const professor = makeUser({ roles: [UserRole.PROFESSOR] });
      const result = policy.viewAll(professor);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado listar todos los usuarios', () => {
      const result = policy.viewAll(null);
      expect(result).toBe(false);
    });
  });

  describe('viewPending', () => {
    it('deberia no permitir a un student listar usuarios pendientes', () => {
      const student = makeUser({ roles: [UserRole.STUDENT] });
      const result = policy.viewPending(student);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un professor listar usuarios pendientes', () => {
      const professor = makeUser({ roles: [UserRole.PROFESSOR] });
      const result = policy.viewPending(professor);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado listar usuarios pendientes', () => {
      const result = policy.viewPending(null);
      expect(result).toBe(false);
    });
  });

  describe('create', () => {
    it('deberia no permitir a un student crear cuentas', () => {
      const student = makeUser({ roles: [UserRole.STUDENT] });
      const result = policy.create(student);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un professor crear cuentas', () => {
      const professor = makeUser({ roles: [UserRole.PROFESSOR] });
      const result = policy.create(professor);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado crear cuentas', () => {
      const result = policy.create(null);
      expect(result).toBe(false);
    });
  });

  describe('approve', () => {
    it('deberia no permitir a un student aprobar usuarios', () => {
      const student = makeUser({ roles: [UserRole.STUDENT] });
      const result = policy.approve(student);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un professor aprobar usuarios', () => {
      const professor = makeUser({ roles: [UserRole.PROFESSOR] });
      const result = policy.approve(professor);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado aprobar usuarios', () => {
      const result = policy.approve(null);
      expect(result).toBe(false);
    });
  });

  describe('reject', () => {
    it('deberia no permitir a un student rechazar usuarios', () => {
      const student = makeUser({ roles: [UserRole.STUDENT] });
      const result = policy.reject(student);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un professor rechazar usuarios', () => {
      const professor = makeUser({ roles: [UserRole.PROFESSOR] });
      const result = policy.reject(professor);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado rechazar usuarios', () => {
      const result = policy.reject(null);
      expect(result).toBe(false);
    });
  });

  describe('reactivate', () => {
    it('deberia no permitir a un student reactivar usuarios', () => {
      const student = makeUser({ roles: [UserRole.STUDENT] });
      const result = policy.reactivate(student);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un professor reactivar usuarios', () => {
      const professor = makeUser({ roles: [UserRole.PROFESSOR] });
      const result = policy.reactivate(professor);
      expect(result).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado reactivar usuarios', () => {
      const result = policy.reactivate(null);
      expect(result).toBe(false);
    });
  });

  describe('view', () => {
    it('deberia permitir a un usuario ver su propio perfil', () => {
      const user = makeUser({ id: 'user-1' });
      const result = policy.view(user, 'user-1');
      expect(result).toBe(true);
    });

    it('deberia no permitir a un usuario ver el perfil de otro usuario', () => {
      const user = makeUser({ id: 'user-1' });
      const result = policy.view(user, 'user-2');
      expect(result).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado ver un perfil', () => {
      const result = policy.view(null, 'user-2');
      expect(result).toBe(false);
    });
  });

  describe('update', () => {
    it('deberia permitir a un usuario actualizar su propio perfil', () => {
      const user = makeUser({ id: 'user-1' });
      const result = policy.update(user, 'user-1');
      expect(result).toBe(true);
    });

    it('deberia no permitir a un usuario actualizar el perfil de otro usuario', () => {
      const user = makeUser({ id: 'user-1' });
      const result = policy.update(user, 'user-2');
      expect(result).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado actualizar un perfil', () => {
      const result = policy.update(null, 'user-2');
      expect(result).toBe(false);
    });
  });

  describe('updateRoles', () => {
    it('deberia permitir a un admin cambiar los roles de otro usuario', () => {
      const admin = makeUser({ id: 'admin-1', roles: [UserRole.ADMIN] });
      const result = policy.updateRoles(admin, 'user-2');
      expect(result).toBe(true);
    });

    it('deberia no permitir a un admin cambiar sus propios roles', () => {
      const admin = makeUser({ id: 'admin-1', roles: [UserRole.ADMIN] });
      const result = policy.updateRoles(admin, 'admin-1');
      expect(result).toBe(false);
    });

    it('deberia no permitir a un student cambiar roles', () => {
      const student = makeUser({ id: 'student-1', roles: [UserRole.STUDENT] });
      const result = policy.updateRoles(student, 'user-2');
      expect(result).toBe(false);
    });

    it('deberia no permitir a un professor cambiar roles', () => {
      const professor = makeUser({
        id: 'professor-1',
        roles: [UserRole.PROFESSOR],
      });
      const result = policy.updateRoles(professor, 'user-2');
      expect(result).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado cambiar roles', () => {
      const result = policy.updateRoles(null, 'user-2');
      expect(result).toBe(false);
    });
  });

  describe('suspend', () => {
    it('deberia permitir a un admin suspender a otro usuario', () => {
      const admin = makeUser({ id: 'admin-1', roles: [UserRole.ADMIN] });
      const result = policy.suspend(admin, 'user-2');
      expect(result).toBe(true);
    });

    it('deberia no permitir a un admin auto-suspenderse', () => {
      const admin = makeUser({ id: 'admin-1', roles: [UserRole.ADMIN] });
      const result = policy.suspend(admin, 'admin-1');
      expect(result).toBe(false);
    });

    it('deberia no permitir a un student suspender a otro usuario', () => {
      const student = makeUser({ id: 'student-1', roles: [UserRole.STUDENT] });
      const result = policy.suspend(student, 'user-2');
      expect(result).toBe(false);
    });

    it('deberia no permitir a un professor suspender a otro usuario', () => {
      const professor = makeUser({
        id: 'professor-1',
        roles: [UserRole.PROFESSOR],
      });
      const result = policy.suspend(professor, 'user-2');
      expect(result).toBe(false);
    });

    it('deberia no permitir a un usuario no autenticado suspender', () => {
      const result = policy.suspend(null, 'user-2');
      expect(result).toBe(false);
    });
  });
});
