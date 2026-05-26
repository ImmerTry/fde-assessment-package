import type { WorkItemSummary } from '../../types';
import { TYPE_ICONS } from '../../types';
import { PriorityBadge } from '../ui/PriorityBadge';

interface WorkItemCardProps {
  item: WorkItemSummary;
  onClick: () => void;
}

export function WorkItemCard({ item, onClick }: WorkItemCardProps) {
  const TypeIcon = TYPE_ICONS[item.type];
  return (
    <button
      onClick={onClick}
      className="w-full rounded-lg border border-border bg-card p-3 text-left transition-all hover:shadow-md hover:border-primary/30 focus:outline-none focus:ring-2 focus:ring-ring"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs text-muted-foreground">{item.id}</span>
        <PriorityBadge priority={item.priority} />
      </div>
      <p className="mt-1.5 text-sm font-medium leading-snug text-foreground">{item.title}</p>
      <div className="mt-2 flex items-center gap-2 flex-wrap">
        <TypeIcon className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">{item.assignee}</span>
        {item.clarificationCount > 0 && (
          <span className="inline-flex items-center rounded-full bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">
            {item.clarificationCount} 待澄清
          </span>
        )}
      </div>
      {item.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {item.tags.map(tag => (
            <span key={tag} className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
              {tag}
            </span>
          ))}
        </div>
      )}
    </button>
  );
}
