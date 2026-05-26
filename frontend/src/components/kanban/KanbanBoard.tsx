import { useEffect } from 'react';
import { useAppStore } from '../../store';
import { STATUS_ORDER } from '../../types';
import { KanbanColumn } from './KanbanColumn';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { ErrorState } from '../ui/ErrorState';

export function KanbanBoard() {
  const { items, itemsLoading, itemsError, loadItems, selectItem } = useAppStore();

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  if (itemsLoading) return <LoadingSpinner text="加载工作项..." />;
  if (itemsError) return <ErrorState message={itemsError} onRetry={loadItems} />;

  return (
    <div className="flex gap-3 overflow-x-auto p-4">
      {STATUS_ORDER.map(status => (
        <KanbanColumn
          key={status}
          status={status}
          items={items.filter(i => i.status === status)}
          onSelectItem={selectItem}
        />
      ))}
    </div>
  );
}
