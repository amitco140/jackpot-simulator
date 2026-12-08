import { Link } from 'react-router-dom';
import { Card } from './ui/Card';
import { Badge } from './ui/Badge';

export function GameCard({
  title,
  description,
  image,
  path,
  wip = true,
  playersOnline,
}: {
  title: string;
  description: string;
  image: string;
  path: string;
  wip?: boolean;
  playersOnline?: number;
}) {
  return (
    <Link
      to={path}
      className={`block transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] ${
        wip ? 'pointer-events-none opacity-50' : ''
      }`}
    >
      <Card className='relative flex h-full flex-col items-center justify-center p-6 transition-colors hover:bg-slate-800/80'>
        {wip && (
          <Badge variant='danger' className='absolute right-3 top-3'>
            WIP
          </Badge>
        )}
        <div className='mb-4 flex h-32 w-32 items-center justify-center rounded-full bg-slate-800/50 p-4 shadow-inner'>
          <img
            src={image}
            alt={title}
            className='h-24 w-24 object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]'
          />
        </div>
        <h3 className='mb-2 text-2xl font-bold tracking-tight text-white'>
          {title}
        </h3>
        <p className='text-center text-sm text-text-muted mb-4'>{description}</p>
        
        {playersOnline !== undefined && !wip && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-bold text-emerald-500/80 uppercase tracking-widest">
              {playersOnline} Playing
            </span>
          </div>
        )}
      </Card>
    </Link>
  );
}
