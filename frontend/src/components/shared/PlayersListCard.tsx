import { Card } from '../ui/Card';

interface PlayersListCardProps {
  playersCount: number;
  totalPool: number;
  children: React.ReactNode;
}

export function PlayersListCard({
  playersCount,
  totalPool,
  children,
}: PlayersListCardProps) {
  return (
    <Card className='w-full p-4 shadow-xl bg-slate-800/40 border-slate-700/50 mb-10 xl:mb-0'>
      <div className='mb-3 flex items-center justify-between'>
        <h3 className='text-lg font-bold text-gray-300'>
          Players ({playersCount})
        </h3>
        <div className='text-xs text-gray-400'>
          Total Pool: ${totalPool.toFixed(2)}
        </div>
      </div>
      {children}
    </Card>
  );
}
