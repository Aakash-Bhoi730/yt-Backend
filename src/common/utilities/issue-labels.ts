import { EIssuePriority, EIssueState, EIssueType } from './db.utils';

/** Display names used in History messages, kept in step with the option lists in the frontend. */
export const STATE_LABELS: Record<EIssueState, string> = {
  [EIssueState.OPEN]: 'Open',
  [EIssueState.IN_PROGRESS]: 'In Progress',
  [EIssueState.IN_REVIEW]: 'In Review',
  [EIssueState.DONE]: 'Done',
};

export const PRIORITY_LABELS: Record<EIssuePriority, string> = {
  [EIssuePriority.CRITICAL]: 'Critical',
  [EIssuePriority.MAJOR]: 'Major',
  [EIssuePriority.NORMAL]: 'Normal',
  [EIssuePriority.MINOR]: 'Minor',
};

export const TYPE_LABELS: Record<EIssueType, string> = {
  [EIssueType.BUG]: 'Bug',
  [EIssueType.TASK]: 'Task',
  [EIssueType.FEATURE]: 'Feature',
  [EIssueType.IMPROVEMENT]: 'Improvement',
};
