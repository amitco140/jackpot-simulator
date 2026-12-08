import { Card } from '../ui/Card';
import { twMerge } from 'tailwind-merge';

interface GameHistoryBarProps {
  history: any[];
  renderBadge: (item: any, index: number) => React.ReactNode;
  className?: string;
}

export function GameHistoryBar({
  history,
  renderBadge,
  className,
}: GameHistoryBarProps) {
  return (
    <Card
      className={twMerge(
        'scrollbar-hide flex w-full items-center gap-2 overflow-x-auto p-3 shadow-inner bg-slate-800/40',
        className,
      )}
    >
      <span className='whitespace-nowrap text-sm font-bold text-text-muted mr-2'>
        History:
      </span>
      {[...history].reverse().map((h, i) => renderBadge(h, i))}
    </Card>
  );
}
