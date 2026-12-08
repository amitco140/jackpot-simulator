import { useEffect, useState } from 'react';
import { DoubleIcon, HitIcon, SplitIcon, StandIcon } from './icons';
import { useUser } from '../../contexts/UserContext';
import { twMerge } from 'tailwind-merge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';

export default function BlackjackControls({
  setBet,
  canHit,
  canStand,
  canSplit,
  canDouble,
  gameActive,
  onHit,
  onStand,
  onSplit,
  onDouble,
  onBet,
}: {
  setBet: (
    bet:
      | number
      | undefined
      | ((prev: number | undefined) => number | undefined),
  ) => void;
  canHit: () => boolean;
  canStand: () => boolean;
  canSplit: () => boolean;
  canDouble: () => boolean;
  gameActive: boolean;
  onHit: () => void;
  onStand: () => void;
  onSplit: () => void;
  onDouble: () => void;
  onBet: () => void;
}) {
  const [displayBet, setDisplayBet] = useState<string | undefined>(undefined);

  const { user } = useUser();

  const isInvalid = () =>
    user?.balance && displayBet && parseFloat(displayBet) > user.balance;

  useEffect(() => {
    if (displayBet) {
      const bet = parseFloat(displayBet);
      if (bet) {
        setBet(bet);
      } else {
        setBet(undefined);
      }
    }
  }, [displayBet, setBet]);

  return (
    <Card className='mt-8 w-full max-w-2xl mx-auto p-4 sm:p-6 bg-slate-900/60 border-slate-700/50 shadow-2xl backdrop-blur-xl'>
      {!gameActive ? (
        <div className='flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-4 duration-500'>
          <div className='text-center'>
            <h3 className='text-xl font-bold text-white mb-1'>Place Your Bet</h3>
            <p className='text-sm text-gray-400'>Select your wager to start the next hand</p>
          </div>
          
          <div className='flex gap-3 relative'>
            <span className='absolute left-4 top-1/2 -translate-y-1/2 transform font-bold text-primary z-10 text-xl'>
              $
            </span>
            <Input
              type='number'
              pattern='^\d*(\.\d{0,2})?$'
              className={twMerge(
                'pl-10 font-bold text-xl h-14 bg-slate-950/50 border-slate-600 focus:border-primary',
                isInvalid() && 'border-accent ring-1 ring-accent focus:border-accent',
              )}
              placeholder='0.00'
              value={displayBet || ''}
              onChange={(e) => setDisplayBet(e.target.value)}
            />
            <Button
              variant='secondary'
              className='px-4 font-bold h-14 bg-slate-800 hover:bg-slate-700 transition-colors'
              onClick={() =>
                setDisplayBet((prev) => {
                  if (!prev) return undefined;
                  const bet = parseFloat(prev);
                  return bet ? (bet / 2).toString() : undefined;
                })
              }
            >
              ½
            </Button>
            <Button
              variant='secondary'
              className='px-4 font-bold h-14 bg-slate-800 hover:bg-slate-700 transition-colors'
              onClick={() =>
                setDisplayBet((prev) => {
                  if (!prev) return undefined;
                  const bet = parseFloat(prev);
                  return bet ? (bet * 2).toString() : undefined;
                })
              }
            >
              2x
            </Button>
          </div>
          
          <Button
            size='lg'
            variant='primary'
            disabled={isInvalid() || !displayBet}
            className='w-full h-16 text-2xl font-black uppercase tracking-widest shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transition-shadow'
            onClick={onBet}
          >
            DEAL CARDS
          </Button>
        </div>
      ) : (
        <div className='grid grid-cols-2 md:grid-cols-4 gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500'>
          <Button
            variant='primary'
            disabled={!canHit()}
            className={twMerge(
              'flex flex-col items-center justify-center gap-2 font-bold text-lg h-24 transition-transform active:scale-95',
              !canHit() && 'opacity-50 grayscale'
            )}
            onClick={onHit}
          >
            <HitIcon />
            <span>Hit</span>
          </Button>
          
          <Button
            variant='outline'
            disabled={!canStand()}
            className={twMerge(
              'flex flex-col items-center justify-center gap-2 font-bold text-lg h-24 border-2 transition-transform active:scale-95',
              !canStand() && 'opacity-50 grayscale'
            )}
            onClick={onStand}
          >
            <StandIcon />
            <span>Stand</span>
          </Button>
          
          <Button
            variant='secondary'
            disabled={!canSplit()}
            className={twMerge(
              'flex flex-col items-center justify-center gap-2 font-bold text-lg h-24 bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 hover:text-blue-300 border border-blue-600/50 transition-transform active:scale-95',
              !canSplit() && 'opacity-50 grayscale bg-slate-800/50 text-gray-500 border-transparent'
            )}
            onClick={onSplit}
          >
            <SplitIcon />
            <span>Split</span>
          </Button>
          
          <Button
            variant='secondary'
            disabled={!canDouble()}
            className={twMerge(
              'flex flex-col items-center justify-center gap-2 font-bold text-lg h-24 bg-yellow-600/20 text-yellow-400 hover:bg-yellow-600/30 hover:text-yellow-300 border border-yellow-600/50 transition-transform active:scale-95',
              !canDouble() && 'opacity-50 grayscale bg-slate-800/50 text-gray-500 border-transparent'
            )}
            onClick={onDouble}
          >
            <DoubleIcon />
            <span>Double</span>
          </Button>
        </div>
      )}
    </Card>
  );
}
