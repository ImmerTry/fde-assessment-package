import { useAppStore } from '../../store';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Sparkles, AlertTriangle, CheckSquare, HelpCircle, Layers } from 'lucide-react';

export function AIPanel() {
  const { selectedItem, aiResult, aiLoading, aiError, runAIAnalysis, clearAIResult } = useAppStore();

  if (!selectedItem) return null;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">AI 辅助分析</h3>
        {aiResult && (
          <button onClick={clearAIResult} className="text-xs text-primary hover:underline">
            清除
          </button>
        )}
      </div>

      {!aiResult && !aiLoading && (
        <button
          onClick={runAIAnalysis}
          className="mt-2 inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-violet-500 to-purple-500 px-4 py-2 text-sm font-medium text-white shadow hover:from-violet-600 hover:to-purple-600 transition-all"
        >
          <Sparkles className="h-4 w-4" />
          AI 分析需求
        </button>
      )}

      {aiLoading && <LoadingSpinner text="AI 分析中..." />}

      {aiError && (
        <div className="mt-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {aiError}
        </div>
      )}

      {aiResult && (
        <div className="mt-3 space-y-4">
          {/* Summary */}
          <AnalysisSection icon={<Sparkles className="h-4 w-4 text-violet-500" />} title="需求摘要">
            <p className="text-sm text-muted-foreground">{aiResult.summary}</p>
          </AnalysisSection>

          {/* Suggested acceptance criteria */}
          <AnalysisSection icon={<CheckSquare className="h-4 w-4 text-blue-500" />} title="建议验收标准">
            <ul className="space-y-1">
              {aiResult.suggestedAcceptanceCriteria.map((ac, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-blue-400" />
                  {ac}
                </li>
              ))}
            </ul>
          </AnalysisSection>

          {/* Risks */}
          <AnalysisSection icon={<AlertTriangle className="h-4 w-4 text-amber-500" />} title="风险点">
            <ul className="space-y-1">
              {aiResult.risks.map((risk, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-400" />
                  {risk}
                </li>
              ))}
            </ul>
          </AnalysisSection>

          {/* Suggested clarifications */}
          <AnalysisSection icon={<HelpCircle className="h-4 w-4 text-cyan-500" />} title="建议澄清问题">
            <ul className="space-y-1">
              {aiResult.suggestedClarifications.map((q, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-cyan-400" />
                  {q}
                </li>
              ))}
            </ul>
          </AnalysisSection>

          {/* Task breakdown */}
          <AnalysisSection icon={<Layers className="h-4 w-4 text-green-500" />} title="任务拆解建议">
            <ul className="space-y-1">
              {aiResult.taskBreakdown.map((task, i) => (
                <li key={i} className="text-sm text-muted-foreground">{task}</li>
              ))}
            </ul>
          </AnalysisSection>
        </div>
      )}
    </div>
  );
}

function AnalysisSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-md border border-border bg-muted/30 p-3">
      <div className="mb-2 flex items-center gap-1.5">
        {icon}
        <span className="text-xs font-medium text-foreground">{title}</span>
      </div>
      {children}
    </div>
  );
}
