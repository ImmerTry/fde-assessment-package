import type { WorkItemStatus } from '../../types';
import { STATUS_LABELS } from '../../types';

const STATUS_COLORS: Record<WorkItemStatus, string> = {
  DRAFT: 'bg-slate-500',
  ANALYZING: 'bg-violet-500',
  READY: 'bg-blue-500',
  IN_DEV: 'bg-amber-500',
  TESTING: 'bg-cyan-500',
  DONE: 'bg-green-500',
};

interface StatusBadgeProps {
  status: WorkItemStatus;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium text-white ${size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'}`}>
      <span className={`h-2 w-2 rounded-full ${STATUS_COLORS[status]}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}
