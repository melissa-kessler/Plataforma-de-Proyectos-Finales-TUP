import { UserRole, type SafeUser } from '../users/entities/user.entity';
import { AuditLogsPolicy } from './audit-logs.policy';

describe('AuditLogsPolicy', () => {
  const policy = new AuditLogsPolicy();

  it('grants the audit log ability only to administrators', () => {
    const admin = { roles: [UserRole.ADMIN] } as SafeUser;
    const student = { roles: [UserRole.STUDENT] } as SafeUser;

    expect(policy.before(admin)).toBe(true);
    expect(policy.before(student)).toBeUndefined();
    expect(policy.before(null)).toBeUndefined();
    expect(policy.viewAll(student)).toBe(false);
    expect(policy.viewAll(null)).toBe(false);
  });
});
