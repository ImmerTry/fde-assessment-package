import { useAppStore } from '../../store';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

const ICONS = {
  success: <CheckCircle2 className="h-4 w-4 text-green-500" />,
  error: <XCircle className="h-4 w-4 text-red-500" />,
  info: <Info className="h-4 w-4 text-blue-500" />,
};

const BG_COLORS = {
  success: 'border-green-200 bg-green-50',
  error: 'border-red-200 bg-red-50',
  info: 'border-blue-200 bg-blue-50',
};

export function Toast() {
  const { toast, clearToast } = useAppStore();
  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] animate-in slide-in-from-bottom-2">
      <div className={`flex items-center gap-2 rounded-lg border px-4 py-3 shadow-lg ${BG_COLORS[toast.type]}`}>
        {ICONS[toast.type]}
        <span className="text-sm text-foreground">{toast.message}</span>
        <button onClick={clearToast} className="ml-2 rounded p-0.5 hover:bg-black/5">
          <X className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}
