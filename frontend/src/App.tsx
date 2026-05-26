import { Kanban } from 'lucide-react';
import { KanbanBoard } from './components/kanban/KanbanBoard';
import { DetailPanel } from './components/detail/DetailPanel';
import { Toast } from './components/ui/Toast';

function App() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="flex items-center gap-3 px-6 py-3">
          <Kanban className="h-6 w-6 text-primary" />
          <h1 className="text-lg font-semibold text-foreground">AI 辅助工作项看板</h1>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            研发工作项流转与需求澄清
          </span>
        </div>
      </header>
      <main>
        <KanbanBoard />
      </main>
      <DetailPanel />
      <Toast />
    </div>
  );
}

export default App;
