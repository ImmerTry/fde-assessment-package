import type { WorkItemStatus, WorkItemSummary } from '../../types';
import { STATUS_LABELS } from '../../types';
import { WorkItemCard } from './WorkItemCard';

const STATUS_COLORS: Record<WorkItemStatus, string> = {
  DRAFT: 'border-l-slate-400',
  ANALYZING: 'border-l-violet-500',
  READY: 'border-l-blue-500',
  IN_DEV: 'border-l-amber-500',
  TESTING: 'border-l-cyan-500',
  DONE: 'border-l-green-500',
};

interface KanbanColumnProps {
  status: WorkItemStatus;
  items: WorkItemSummary[];
  onSelectItem: (id: string) => void;
}

export function KanbanColumn({ status, items, onSelectItem }: KanbanColumnProps) {
  return (
    <div className="flex min-w-[260px] flex-1 flex-col rounded-lg border border-border bg-muted/50">
      <div className={`flex items-center gap-2 border-l-4 ${STATUS_COLORS[status]} rounded-t-lg bg-card px-3 py-2.5`}>
        <h3 className="text-sm font-semibold text-foreground">{STATUS_LABELS[status]}</h3>
        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{items.length}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-2" style={{ maxHeight: 'calc(100vh - 140px)' }}>
        {items.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">暂无工作项</p>
        ) : (
          items.map(item => (
            <WorkItemCard key={item.id} item={item} onClick={() => onSelectItem(item.id)} />
          ))
        )}
      </div>
    </div>
  );
}
