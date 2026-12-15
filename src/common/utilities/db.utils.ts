export enum EUserRole {
  ADMIN = 'admin',
  MEMBER = 'member',
}

export enum EUserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum EIssueState {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  IN_REVIEW = 'in_review',
  DONE = 'done',
}

export enum EIssuePriority {
  CRITICAL = 'critical',
  MAJOR = 'major',
  NORMAL = 'normal',
  MINOR = 'minor',
}

export enum EIssueType {
  BUG = 'bug',
  TASK = 'task',
  FEATURE = 'feature',
  IMPROVEMENT = 'improvement',
}

export enum EFieldKind {
  ENVIRONMENT = 'environment',
  MODULE = 'module',
}
