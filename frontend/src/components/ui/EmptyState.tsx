import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  message?: string;
}

export function EmptyState({ message = '暂无数据' }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
      <Inbox className="h-8 w-8" />
      <p className="mt-3 text-sm">{message}</p>
    </div>
  );
}
