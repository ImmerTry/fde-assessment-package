import { BookOpen, Bug, Wrench } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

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

export interface WorkItemSummary extends Omit<WorkItem, 'clarifications'> {
  clarificationCount: number;
}

export interface AIAnalysisResult {
  summary: string;
  suggestedAcceptanceCriteria: string[];
  risks: string[];
  suggestedClarifications: string[];
  taskBreakdown: string[];
}

export const STATUS_LABELS: Record<WorkItemStatus, string> = {
  DRAFT: '草稿',
  ANALYZING: '分析中',
  READY: '已准备',
  IN_DEV: '开发中',
  TESTING: '测试中',
  DONE: '已完成',
};

export const STATUS_ORDER: WorkItemStatus[] = ['DRAFT', 'ANALYZING', 'READY', 'IN_DEV', 'TESTING', 'DONE'];

export const PRIORITY_COLORS: Record<Priority, string> = {
  P0: 'bg-red-100 text-red-700',
  P1: 'bg-orange-100 text-orange-700',
  P2: 'bg-blue-100 text-blue-700',
};

export const TYPE_LABELS: Record<WorkItemType, string> = {
  story: '需求',
  bug: '缺陷',
  task: '任务',
};

export const TYPE_ICONS: Record<WorkItemType, LucideIcon> = {
  story: BookOpen,
  bug: Bug,
  task: Wrench,
};
