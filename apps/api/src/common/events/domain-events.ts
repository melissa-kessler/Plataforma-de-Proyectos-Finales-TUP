export const DOMAIN_EVENTS = {
  USER_PENDING: 'user.pending',
  USER_APPROVED: 'user.approved',
  // PROJECT_SUBMITTED: 'project.submitted',
  // PROJECT_APPROVED: 'project.approved',
  // PROJECT_REJECTED: 'project.rejected',
} as const;

export class UserPendingEvent {
  constructor(
    public readonly userId: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly email: string,
  ) {}
}

export class UserApprovedEvent {
  constructor(
    public readonly userId: string,
    public readonly firstName: string,
  ) {}
}
