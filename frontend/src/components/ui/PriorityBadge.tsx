import type { Priority } from '../../types';
import { PRIORITY_COLORS } from '../../types';

interface PriorityBadgeProps {
  priority: Priority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-semibold ${PRIORITY_COLORS[priority]}`}>
      {priority}
    </span>
  );
}
