import { useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { useUser } from '../../contexts/UserContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export default function DragonTowerControls({
  setBet,
  onBet,
  gameActive,
  onCashout,
  currentPayout,
  setDifficulty,
  difficulty,
  clearBoard,
  input,
}: {
  setBet: (
    bet:
      | number
      | undefined
      | ((prev: number | undefined) => number | undefined),
  ) => void;
  onBet: () => void;
  gameActive: boolean;
  onCashout: () => void;
  currentPayout: number;
  setDifficulty: React.Dispatch<
    React.SetStateAction<
      'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT' | 'MASTER' | 'MULTIPLIER'
    >
  >;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT' | 'MASTER' | 'MULTIPLIER';
  clearBoard: () => void;
  input: React.RefObject<HTMLInputElement>;
}) {
  const [displayBet, setDisplayBet] = useState<string | undefined>(undefined);

  const { user } = useUser();

  const isInvalid = () =>
    (user?.balance && parseFloat(displayBet || '0') > user.balance) ||
    difficulty === 'MULTIPLIER';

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
    <div className='flex w-full flex-col gap-4 mt-8 max-w-md mx-auto'>
      <div className={`flex gap-2 ${gameActive ? 'hidden' : ''}`}>
        <div className='relative w-full'>
          <span className='absolute left-3 top-1/2 -translate-y-1/2 transform font-bold text-primary z-10'>
            $
          </span>
          <Input
            ref={input}
            type='number'
            pattern='^\d*(\.\d{0,2})?$'
            className={twMerge(
              'pl-8 font-bold text-lg',
              isInvalid() &&
                difficulty !== 'MULTIPLIER' &&
                'border-accent ring-1 ring-accent'
            )}
            placeholder='Bet amount'
            value={displayBet || ''}
            onChange={(e) => setDisplayBet(e.target.value)}
          />
        </div>

        <Button
          variant='secondary'
          className='px-3 font-bold'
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
          className='px-3 font-bold'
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

      {/* Difficulties */}
      <div className={`grid grid-cols-5 gap-1 md:gap-2 ${gameActive ? 'opacity-50 pointer-events-none' : ''}`}>
        {['EASY', 'MEDIUM', 'HARD', 'EXPERT', 'MASTER'].map((diff) => (
          <Button
            key={diff}
            variant={diff === difficulty ? 'primary' : 'outline'}
            className='px-1 py-2 text-[10px] md:text-xs font-bold md:px-2'
            onClick={() => {
              setDifficulty(diff as any);
              clearBoard();
            }}
            disabled={gameActive}
          >
            {diff}
          </Button>
        ))}
      </div>

      <Button
        size='lg'
        variant={gameActive ? 'secondary' : 'primary'}
        disabled={isInvalid() || false}
        className='w-full py-6 text-xl font-bold uppercase tracking-wider'
        onClick={gameActive ? onCashout : onBet}
      >
        {gameActive ? 'Cashout' : 'Bet'}
        {gameActive && ` ($${currentPayout.toFixed(2)})`}
      </Button>

      {!gameActive && (
        <span
          className='cursor-pointer text-center text-sm text-text-muted hover:text-white transition-colors underline'
          onClick={() => {
            setDifficulty((prev) =>
              prev === 'MULTIPLIER' ? 'EASY' : 'MULTIPLIER'
            );
            clearBoard();
          }}
        >
          {difficulty === 'MULTIPLIER'
            ? 'Hide multipliers'
            : 'Show multipliers'}
        </span>
      )}
    </div>
  );
}
