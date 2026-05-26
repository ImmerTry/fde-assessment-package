import { useAppStore } from '../../store';
import { STATUS_LABELS } from '../../types';
import { ArrowRight } from 'lucide-react';

const FORWARD_LABELS: Record<string, string> = {
  DRAFT: '开始分析',
  ANALYZING: '标记已准备',
  READY: '开始开发',
  IN_DEV: '提交测试',
  TESTING: '标记完成',
};

export function TransitionButtons() {
  const { selectedItem, transition } = useAppStore();
  if (!selectedItem) return null;

  const { status } = selectedItem;
  const forwardMap: Record<string, string> = {
    DRAFT: 'ANALYZING',
    ANALYZING: 'READY',
    READY: 'IN_DEV',
    IN_DEV: 'TESTING',
    TESTING: 'DONE',
  };

  const backwardMap: Record<string, string> = {
    ANALYZING: 'DRAFT',
    READY: 'ANALYZING',
    IN_DEV: 'READY',
    TESTING: 'IN_DEV',
  };

  const forward = forwardMap[status];
  const backward = backwardMap[status];

  return (
    <div className="flex flex-wrap gap-2">
      {forward && (
        <button
          onClick={() => transition(forward)}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <ArrowRight className="h-4 w-4" />
          {FORWARD_LABELS[status] || `流转到 ${STATUS_LABELS[forward as keyof typeof STATUS_LABELS]}`}
        </button>
      )}
      {backward && (
        <button
          onClick={() => transition(backward)}
          className="inline-flex items-center rounded-md border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted transition-colors"
        >
          退回 {STATUS_LABELS[backward as keyof typeof STATUS_LABELS]}
        </button>
      )}
      {status === 'DONE' && (
        <span className="inline-flex items-center rounded-md bg-green-50 px-3 py-1.5 text-sm text-green-700">
          已完成，不可变更
        </span>
      )}
    </div>
  );
}
