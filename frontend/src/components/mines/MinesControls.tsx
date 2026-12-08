import { useState, useEffect } from 'react';
import { twMerge } from 'tailwind-merge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useUser } from '../../contexts/UserContext';

interface MinesControlsProps {
  bet: number;
  setBet: (bet: number) => void;
  mineCount: number;
  setMineCount: (count: number) => void;
  onStart: () => void;
  onCashout: () => void;
  gameActive: boolean;
  multiplier: number;
  picks: number;
  onPickRandom: () => void;
}

export default function MinesControls({
  bet,
  setBet,
  mineCount,
  setMineCount,
  onStart,
  onCashout,
  gameActive,
  multiplier,
  picks,
  onPickRandom
}: MinesControlsProps) {
  const [displayBet, setDisplayBet] = useState<string>(bet.toString());
  const { user } = useUser();

  const isInvalid = () =>
    (user?.balance && parseFloat(displayBet || '0') > user.balance) || parseFloat(displayBet || '0') <= 0;

  useEffect(() => {
    const num = parseFloat(displayBet);
    if (!isNaN(num) && num >= 0) {
      setBet(num);
    }
  }, [displayBet, setBet]);

  return (
    <div className='flex w-full flex-col gap-6 p-6 bg-slate-900/50 rounded-3xl border border-slate-700/50 shadow-2xl backdrop-blur-md'>
      {/* Bet Input Section */}
      <div className={`flex flex-col gap-3 ${gameActive ? 'opacity-50 pointer-events-none' : ''}`}>
        <label className='text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1'>
          Bet Amount
        </label>
        <div className='relative'>
          <span className='absolute left-4 top-1/2 -translate-y-1/2 transform font-bold text-primary z-10 text-lg'>
            $
          </span>
          <Input
            type='number'
            className={twMerge(
              'pl-10 h-14 font-black text-xl bg-slate-950 border-slate-800 focus:border-primary/50 transition-all rounded-2xl',
              isInvalid() && 'border-accent ring-1 ring-accent'
            )}
            placeholder='0.00'
            value={displayBet}
            onChange={(e) => setDisplayBet(e.target.value)}
            disabled={gameActive}
          />
        </div>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            className='flex-1 py-3 font-bold border-slate-800 hover:bg-slate-800 transition-all rounded-xl'
            onClick={() => setDisplayBet((prev) => (parseFloat(prev || '0') / 2).toString())}
            disabled={gameActive}
          >
            ½
          </Button>
          <Button
            variant='outline'
            className='flex-1 py-3 font-bold border-slate-800 hover:bg-slate-800 transition-all rounded-xl'
            onClick={() => setDisplayBet((prev) => (parseFloat(prev || '0') * 2).toString())}
            disabled={gameActive}
          >
            2x
          </Button>
          <Button
            variant='outline'
            className='flex-1 py-3 font-bold border-slate-800 hover:bg-slate-800 transition-all rounded-xl text-xs px-1'
            onClick={() => setDisplayBet((user?.balance || 0).toString())}
            disabled={gameActive}
          >
            MAX
          </Button>
        </div>
      </div>

      <hr className="border-slate-800/50 mx-2" />

      {/* Configuration Section (Mines & Gems) */}
      <div className={`flex flex-col gap-4 ${gameActive ? 'opacity-50 pointer-events-none' : ''}`}>
        <div className='flex flex-col gap-3'>
          <label className='text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1'>
            Mines (Bombs)
          </label>
          <select 
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3 px-4 text-sm font-black text-white focus:outline-none focus:border-primary/50 transition-all cursor-pointer h-12"
            value={mineCount}
            onChange={(e) => setMineCount(parseInt(e.target.value))}
            disabled={gameActive}
          >
            {Array.from({length: 24}).map((_, i) => (
               <option key={i+1} value={i+1}>{i+1} Mines</option>
            ))}
          </select>
        </div>
        
        <div className='flex flex-col gap-3'>
          <label className='text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-1'>
            Diamonds (Safe)
          </label>
          <div className="relative">
            <Input 
              value={25 - mineCount} 
              disabled 
              className="bg-slate-950/50 border-slate-800/50 font-black text-xl text-emerald-400 opacity-100 cursor-default h-12 text-center rounded-2xl" 
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500/30">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L4.5 9L12 22L19.5 9L12 2Z"/></svg>
            </div>
          </div>
        </div>
      </div>

      {/* Main Action Button */}
      <div className='flex flex-col gap-3 mt-4'>
        {gameActive && picks > 0 && (
          <div className='flex flex-col gap-1 p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 animate-in zoom-in-95'>
            <div className='flex justify-between items-center'>
                <span className='text-[10px] font-black uppercase tracking-widest text-emerald-500/60'>Active Profit</span>
                <span className='text-[10px] font-bold text-emerald-500/60'>{multiplier.toFixed(2)}x</span>
            </div>
            <span className='text-emerald-400 font-black text-2xl'>${(bet * multiplier).toFixed(2)}</span>
          </div>
        )}
        
        <Button
          size='lg'
          variant={gameActive ? (picks === 0 ? 'secondary' : 'primary') : 'primary'}
          disabled={!gameActive && isInvalid()}
          className={twMerge(
            'w-full py-8 text-xl font-black uppercase tracking-[0.2em] rounded-2xl transition-all duration-300',
            gameActive && picks > 0 && 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-[0_0_30px_rgba(16,185,129,0.4)]'
          )}
          onClick={gameActive ? onCashout : onStart}
        >
          {gameActive ? (picks === 0 ? 'Pick a Tile' : 'Cashout') : 'Play Game'}
        </Button>

        {gameActive && (
          <Button
            variant="outline"
            className="w-full border-slate-800 font-bold py-4 text-slate-400 hover:text-white transition-all rounded-xl mt-2 flex items-center justify-center gap-2"
            onClick={onPickRandom}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3h7v7H3z"/><path d="M14 3h7v7h-7z"/><path d="M14 14h7v7h-7z"/><path d="M3 14h7v7H3z"/></svg>
            Pick Random
          </Button>
        )}
      </div>
    </div>
  );
}
