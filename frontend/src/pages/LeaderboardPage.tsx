import { useEffect, useState } from 'react';
import { useUser } from '../contexts/UserContext';
import { Card } from '../components/ui/Card';
import { twMerge } from 'tailwind-merge';

type Leaderboard = {
  username: string;
  balance: number;
}[];

export default function LeaderboardPage() {
  const [data, setData] = useState<Leaderboard>([]);

  const { fetchBalance } = useUser();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch('/api/users/leaderboard', {
          method: 'GET',
        });
        const data = await response.json();
        if (response.ok) {
          setData(data);
        }
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      }
    };

    fetchLeaderboard();
    fetchBalance();
  }, [fetchBalance]);

  return (
    <div className='flex flex-col items-center justify-center p-4 max-w-4xl mx-auto'>
      <h1 className='pb-8 text-center text-4xl font-extrabold animate-in fade-in slide-in-from-bottom-2 duration-700 text-white'>
        Leaderboard
      </h1>
      
      <Card className='w-full p-2 md:p-6 bg-slate-800/40 border-slate-700/50 shadow-2xl animate-in fade-in duration-500'>
        <div className='space-y-3'>
          {data.map((user, index) => (
            <div
              key={index}
              className={twMerge(
                'flex items-center justify-between rounded-xl px-6 py-4 transition-all hover:bg-slate-700/50',
                index === 0 && 'bg-gradient-to-r from-yellow-500/20 to-transparent border border-yellow-500/30',
                index === 1 && 'bg-gradient-to-r from-slate-300/20 to-transparent border border-slate-300/30',
                index === 2 && 'bg-gradient-to-r from-orange-400/20 to-transparent border border-orange-400/30',
                index > 2 && 'bg-slate-800/60'
              )}
            >
              <div className='flex items-center gap-4'>
                <span className={twMerge(
                  'font-black text-xl md:text-2xl w-8',
                  index === 0 && 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]',
                  index === 1 && 'text-slate-300 drop-shadow-[0_0_8px_rgba(203,213,225,0.5)]',
                  index === 2 && 'text-orange-400 drop-shadow-[0_0_8px_rgba(251,146,60,0.5)]',
                  index > 2 && 'text-slate-500'
                )}>
                  #{index + 1}
                </span>
                <span className={twMerge(
                  'font-bold text-lg md:text-xl',
                  index <= 2 ? 'text-white' : 'text-slate-300'
                )}>
                  {user.username}
                </span>
              </div>
              <div className='font-mono text-lg md:text-xl font-bold'>
                <span className='text-primary mr-1'>$</span>
                {new Intl.NumberFormat().format(user.balance)}
              </div>
            </div>
          ))}
          {data.length === 0 && (
            <div className='text-center py-8 text-text-muted'>
              No users on the leaderboard yet.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
