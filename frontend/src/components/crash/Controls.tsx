import { useEffect, useState } from 'react';
import { useUser } from '../../contexts/UserContext';
import { twMerge } from 'tailwind-merge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export default function CrashControls({
  setBet,
  onBet,
  onCashout,
  onCancel,
  canBet,
  canCashout,
  canCancel,
  isGameRunning,
  hasBet,
}: {
  setBet: (
    bet:
      | number
      | undefined
      | ((prev: number | undefined) => number | undefined),
  ) => void;
  onBet: () => void;
  onCashout: () => void;
  onCancel?: () => void;
  canBet: boolean;
  canCashout: boolean;
  canCancel?: boolean;
  isGameRunning: boolean;
  hasBet: boolean;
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

  // Determine button state
  const isButtonDisabled = !canBet && !canCashout && !canCancel;
  let buttonText = 'Wait';
  if (canBet) buttonText = 'Place Bet';
  else if (canCancel) buttonText = 'Cancel Bet';
  else if (canCashout) buttonText = 'Cash Out';
  else if (hasBet) buttonText = 'Bet Placed';

  const handleClick = () => {
    if (canBet) onBet();
    else if (canCancel && onCancel) onCancel();
    else if (canCashout) onCashout();
  };

  const inputsDisabled = hasBet || isGameRunning;

  let btnVariant: 'primary' | 'danger' | 'secondary' | 'outline' | 'ghost' = 'primary';
  if (canCancel) btnVariant = 'danger';
  if (canCashout) btnVariant = 'secondary';
  if (isButtonDisabled) btnVariant = 'outline';

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex gap-2 relative'>
        <span className='absolute left-3 top-1/2 -translate-y-1/2 transform font-bold text-primary z-10'>
          $
        </span>
        <Input
          type='number'
          pattern='^\d*(\.\d{0,2})?$'
          disabled={inputsDisabled}
          className={twMerge(
            'pl-8 font-bold text-lg',
            isInvalid() && 'border-accent ring-1 ring-accent'
          )}
          placeholder='Bet amount'
          value={displayBet || ''}
          onChange={(e) => setDisplayBet(e.target.value)}
        />
        <Button
          variant='secondary'
          disabled={inputsDisabled}
          className='px-3 font-bold'
          onClick={() =>
            setDisplayBet((prev) => {
              if (!prev) return;
              const bet = parseFloat(prev);
              if (bet) return (bet / 2).toString();
              return undefined;
            })
          }
        >
          ½
        </Button>
        <Button
          variant='secondary'
          disabled={inputsDisabled}
          className='px-3 font-bold'
          onClick={() =>
            setDisplayBet((prev) => {
              if (!prev) return;
              const bet = parseFloat(prev);
              if (bet) return (bet * 2).toString();
              return undefined;
            })
          }
        >
          2x
        </Button>
      </div>
      <Button
        size='lg'
        variant={btnVariant as any}
        onClick={handleClick}
        disabled={isButtonDisabled || (canBet && !!isInvalid())}
        className='w-full py-6 text-xl font-bold uppercase tracking-wider'
      >
        {buttonText}
      </Button>
    </div>
  );
}
