import { WorkItemStatus } from '../types.js';

const TRANSITIONS: Record<WorkItemStatus, WorkItemStatus[]> = {
  DRAFT: ['ANALYZING'],
  ANALYZING: ['DRAFT', 'READY'],
  READY: ['ANALYZING', 'IN_DEV'],
  IN_DEV: ['READY', 'TESTING'],
  TESTING: ['IN_DEV', 'DONE'],
  DONE: [],
};

export function isValidTransition(from: WorkItemStatus, to: WorkItemStatus): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

export function getAvailableTransitions(status: WorkItemStatus): WorkItemStatus[] {
  return TRANSITIONS[status] ?? [];
}
