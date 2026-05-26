import { useState } from 'react';
import { useAppStore } from '../../store';
import { PRIORITY_COLORS } from '../../types';
import type { Clarification } from '../../types';
import { CheckCircle2, Circle, AlertTriangle } from 'lucide-react';

const SEVERITY_OPTIONS = [
  { value: 'P0', label: 'P0 - 严重' },
  { value: 'P1', label: 'P1 - 高' },
  { value: 'P2', label: 'P2 - 中' },
];

export function ClarificationPanel() {
  const { selectedItem, addClarification, resolveClarification, clarificationLoading } = useAppStore();
  const [newContent, setNewContent] = useState('');
  const [newSeverity, setNewSeverity] = useState('P2');
  const [showForm, setShowForm] = useState(false);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');

  if (!selectedItem) return null;

  const clarifications = selectedItem.clarifications;
  const openHighPriority = clarifications.filter(
    c => c.status === 'open' && (c.severity === 'P0' || c.severity === 'P1')
  );

  const handleSubmit = async () => {
    if (!newContent.trim()) return;
    await addClarification(newContent.trim(), newSeverity);
    setNewContent('');
    setShowForm(false);
  };

  const handleResolve = async (c: Clarification) => {
    if (resolvingId === c.id) {
      await resolveClarification(c.id, answer || undefined);
      setResolvingId(null);
      setAnswer('');
    } else {
      setResolvingId(c.id);
      setAnswer('');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">
          澄清问题
          {clarifications.length > 0 && (
            <span className="ml-2 text-xs text-muted-foreground">
              ({clarifications.filter(c => c.status === 'open').length} 待解决)
            </span>
          )}
        </h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-xs text-primary hover:underline"
        >
          {showForm ? '取消' : '+ 新增'}
        </button>
      </div>

      {/* Blocking warning */}
      {openHighPriority.length > 0 && (
        <div className="mt-2 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          存在 {openHighPriority.length} 个未解决的高优先级问题，将阻断状态流转
        </div>
      )}

      {/* New clarification form */}
      {showForm && (
        <div className="mt-3 rounded-md border border-border bg-muted/50 p-3">
          <textarea
            value={newContent}
            onChange={e => setNewContent(e.target.value)}
            placeholder="请输入需要澄清的问题..."
            className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            rows={3}
          />
          <div className="mt-2 flex items-center gap-2">
            <select
              value={newSeverity}
              onChange={e => setNewSeverity(e.target.value)}
              className="rounded-md border border-border bg-card px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {SEVERITY_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <button
              onClick={handleSubmit}
              disabled={!newContent.trim() || clarificationLoading}
              className="ml-auto rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {clarificationLoading ? '提交中...' : '提交'}
            </button>
          </div>
        </div>
      )}

      {/* Clarification list */}
      <div className="mt-3 space-y-2">
        {clarifications.length === 0 ? (
          <p className="text-xs text-muted-foreground">暂无澄清问题</p>
        ) : (
          clarifications.map(c => (
            <ClarificationItem
              key={c.id}
              item={c}
              isResolving={resolvingId === c.id}
              answer={answer}
              onAnswerChange={setAnswer}
              onResolve={() => handleResolve(c)}
              onCancelResolve={() => { setResolvingId(null); setAnswer(''); }}
            />
          ))
        )}
      </div>
    </div>
  );
}

function ClarificationItem({
  item,
  isResolving,
  answer,
  onAnswerChange,
  onResolve,
  onCancelResolve,
}: {
  item: Clarification;
  isResolving: boolean;
  answer: string;
  onAnswerChange: (v: string) => void;
  onResolve: () => void;
  onCancelResolve: () => void;
}) {
  const isOpen = item.status === 'open';
  const isHighPriority = (item.severity === 'P0' || item.severity === 'P1') && isOpen;

  return (
    <div className={`rounded-md border p-3 text-sm ${isHighPriority ? 'border-red-200 bg-red-50' : isOpen ? 'border-border bg-card' : 'border-border bg-muted/30'}`}>
      <div className="flex items-start gap-2">
        {isOpen ? (
          <Circle className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
        )}
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-semibold ${PRIORITY_COLORS[item.severity]}`}>
              {item.severity}
            </span>
            {isHighPriority && <span className="text-xs font-medium text-red-600">阻断流转</span>}
          </div>
          <p className={`mt-1 ${isOpen ? 'text-foreground' : 'text-muted-foreground line-through'}`}>
            {item.content}
          </p>
          {item.answer && (
            <p className="mt-1 text-xs text-green-700">回答: {item.answer}</p>
          )}
          {isOpen && (
            <div className="mt-2">
              {isResolving ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={answer}
                    onChange={e => onAnswerChange(e.target.value)}
                    placeholder="填写回答（可选）"
                    className="w-full rounded border border-border bg-card px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <div className="flex gap-2">
                    <button onClick={onResolve} className="rounded bg-primary px-2 py-1 text-xs text-primary-foreground hover:bg-primary/90">
                      确认解决
                    </button>
                    <button onClick={onCancelResolve} className="rounded border border-border px-2 py-1 text-xs text-muted-foreground hover:bg-muted">
                      取消
                    </button>
                  </div>
                </div>
              ) : (
                <button onClick={onResolve} className="text-xs text-primary hover:underline">
                  标记为已解决
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
