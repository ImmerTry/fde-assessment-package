import { useEffect } from 'react';
import { useAppStore } from '../../store';
import { X } from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';
import { PriorityBadge } from '../ui/PriorityBadge';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { ErrorState } from '../ui/ErrorState';
import { TransitionButtons } from './TransitionButtons';
import { ClarificationPanel } from '../clarification/ClarificationPanel';
import { AIPanel } from '../ai/AIPanel';
import { TYPE_LABELS, TYPE_ICONS } from '../../types';

export function DetailPanel() {
  const { selectedItemId, selectedItem, detailLoading, detailError, clearSelection, selectItem } = useAppStore();

  useEffect(() => {
    if (selectedItemId) {
      selectItem(selectedItemId);
    }
  }, [selectedItemId]);

  if (!selectedItemId) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20" onClick={clearSelection} />
      {/* Panel */}
      <div className="relative ml-auto w-full max-w-xl overflow-y-auto border-l border-border bg-card shadow-xl">
        {detailLoading ? (
          <LoadingSpinner text="加载详情..." />
        ) : detailError ? (
          <ErrorState message={detailError} onRetry={() => selectItem(selectedItemId)} />
        ) : selectedItem ? (() => {
          const TypeIcon = TYPE_ICONS[selectedItem.type];
          return (
          <div className="p-6">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground">{selectedItem.id}</p>
                <h2 className="mt-1 text-lg font-semibold text-foreground">{selectedItem.title}</h2>
              </div>
              <button onClick={clearSelection} className="rounded-md p-1 hover:bg-muted">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            {/* Meta */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <StatusBadge status={selectedItem.status} size="md" />
              <PriorityBadge priority={selectedItem.priority} />
              <span className="text-sm text-muted-foreground">
                <TypeIcon className="inline h-4 w-4" /> {TYPE_LABELS[selectedItem.type]}
              </span>
              <span className="text-sm text-muted-foreground">
                负责人: {selectedItem.assignee}
              </span>
            </div>

            {/* Description */}
            <section className="mt-5">
              <h3 className="text-sm font-medium text-foreground">描述</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{selectedItem.description}</p>
            </section>

            {/* Acceptance Criteria */}
            {selectedItem.acceptanceCriteria.length > 0 && (
              <section className="mt-4">
                <h3 className="text-sm font-medium text-foreground">验收标准</h3>
                <ul className="mt-1 space-y-1">
                  {selectedItem.acceptanceCriteria.map((ac, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                      {ac}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Tags */}
            {selectedItem.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {selectedItem.tags.map(tag => (
                  <span key={tag} className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Transition Buttons */}
            <section className="mt-5 border-t border-border pt-4">
              <h3 className="mb-2 text-sm font-medium text-foreground">状态流转</h3>
              <TransitionButtons />
            </section>

            {/* Clarifications */}
            <section className="mt-5 border-t border-border pt-4">
              <ClarificationPanel />
            </section>

            {/* AI Analysis */}
            <section className="mt-5 border-t border-border pt-4">
              <AIPanel />
            </section>

            {/* Status History */}
            {selectedItem.statusHistory.length > 0 && (
              <section className="mt-5 border-t border-border pt-4">
                <h3 className="text-sm font-medium text-foreground">状态历史</h3>
                <div className="mt-2 space-y-1.5">
                  {selectedItem.statusHistory.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{h.from}</span>
                      <span>→</span>
                      <span>{h.to}</span>
                      <span className="ml-auto">{new Date(h.timestamp).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) })() : null}
      </div>
    </div>
  );
}
