export type WorkItemType = 'story' | 'bug' | 'task';
export type Priority = 'P0' | 'P1' | 'P2';
export type WorkItemStatus = 'DRAFT' | 'ANALYZING' | 'READY' | 'IN_DEV' | 'TESTING' | 'DONE';
export type ClarificationStatus = 'open' | 'resolved';

export interface Clarification {
  id: string;
  workItemId: string;
  content: string;
  severity: Priority;
  status: ClarificationStatus;
  answer?: string;
  createdAt: string;
}

export interface StatusHistoryEntry {
  from: WorkItemStatus;
  to: WorkItemStatus;
  timestamp: string;
}

export interface WorkItem {
  id: string;
  title: string;
  description: string;
  type: WorkItemType;
  priority: Priority;
  status: WorkItemStatus;
  assignee: string;
  tags: string[];
  acceptanceCriteria: string[];
  riskLevel?: string;
  clarifications: Clarification[];
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
}

export interface AIAnalysisResult {
  summary: string;
  suggestedAcceptanceCriteria: string[];
  risks: string[];
  suggestedClarifications: string[];
  taskBreakdown: string[];
}
