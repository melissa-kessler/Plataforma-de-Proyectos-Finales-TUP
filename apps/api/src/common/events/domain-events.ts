export const DOMAIN_EVENTS = {
  USER_PENDING: 'user.pending',
  USER_APPROVED: 'user.approved',
  PROJECT_SUBMITTED: 'project.submitted',
  PROJECT_APPROVED: 'project.approved',
  PROJECT_REJECTED: 'project.rejected',
  PROJECT_OBSERVED: 'project.observed',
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

export class ProjectSubmittedEvent {
  constructor(
    public readonly projectId: number,
    public readonly projectTitle: string,
    public readonly creatorName: string,
    public readonly reviewerId: string,
  ) {}
}

export class ProjectApprovedEvent {
  constructor(
    public readonly projectId: number,
    public readonly projectTitle: string,
    public readonly studentIds: string[],
  ) {}
}

export class ProjectRejectedEvent {
  constructor(
    public readonly projectId: number,
    public readonly projectTitle: string,
    public readonly studentIds: string[],
    public readonly reviewComments: string | null = null,
  ) {}
}

export class ProjectObservedEvent {
  constructor(
    public readonly projectId: number,
    public readonly projectTitle: string,
    public readonly studentIds: string[],
    public readonly reviewComments: string | null = null,
  ) {}
}
