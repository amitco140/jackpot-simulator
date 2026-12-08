import { useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { useGameContext } from './PlinkoContext';
import { useUser } from '../../contexts/UserContext';
import { useSocket } from '../../contexts/SocketContext';

type ServerResponse = {
  success: boolean;
  x: number;
  provablyFair?: any;
};

export default function PlinkoSidebar() {
  const betModes = [
    { value: 'manual', label: 'Manual' },
    { value: 'auto', label: 'Auto' },
  ];

  const { user, fetchBalance, setUser } = useUser();
  const socket = useSocket();

  const [betMode, setBetMode] = useState<'manual' | 'auto'>('manual');
  const [autoBetInterval, setAutoBetInterval] = useState<ReturnType<
    typeof setInterval
  > | null>(null);
  const [autoBetAmount, setAutoBetAmount] = useState<number>(0);

  const [tempBet, setTempBet] = useState<number>(0);

  const game = useGameContext();

  const autoBetAmountRef = useRef(autoBetAmount);
  autoBetAmountRef.current = autoBetAmount; // Update the ref on every render

  const handleDrop = () => {
    if (betMode === 'manual') {
      if (!user || user.balance < tempBet) {
        alert('Insufficient balance');
        return;
      }

      // Speculatively decrement balance
      if (user) {
        setUser({ ...user, balance: user.balance - tempBet } as any);
      }

      socket.once('plinko-drop', (data: ServerResponse) => {
        if (!data.success) {
          // Revert balance on failure
          if (user) {
            fetchBalance(); // Fetch correct balance from server
          }
          return;
        }
        if (data.provablyFair) {
          game?.setProvablyFair(data.provablyFair);
        }
        game?.plinkoEngine?.dropBall(data.x);
      });

      socket.emit('plinko-drop', {
        bet: tempBet,
        rows: game?.rowCount,
        risk: game?.riskLevel,
      });
    } else {
      alert('Auto bet is disabled because of lag.');
      return;

      // if (autoBetInterval !== null) {
      //   clearInterval(autoBetInterval);
      //   setAutoBetInterval(null);
      // } else {
      //   setAutoBetInterval(
      //     setInterval(() => {
      //       if (autoBetAmountRef.current <= 0) {
      //         console.log(`Clearing interval ${autoBetInterval}`);
      //         if (autoBetInterval) clearInterval(autoBetInterval);
      //         setAutoBetInterval(null);
      //         return;
      //       }

      //       socket.once('plinko-drop', (data: ServerResponse) => {
      //         if (!data.success) return;
      //         game?.plinkoEngine?.dropBall(data.x);
      //       });

      //       socket.emit('plinko-drop', {
      //         bet: tempBet,
      //         rows: game?.rowCount,
      //         risk: game?.riskLevel,
      //       });

      //       setAutoBetAmount((prev) => prev - 1);
      //     }, 1),
      //   );
      // }
    }
  };

  return (
    <div className='flex flex-col gap-5 bg-slate-700 p-3 lg:max-w-80'>
      <div className='flex gap-1 rounded-full bg-slate-900 p-1'>
        {betModes.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setBetMode(value as any)}
            className={twMerge(
              'flex-1 rounded-full py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 hover:[&:not(:disabled)]:bg-slate-600 active:[&:not(:disabled)]:bg-slate-500',
              betMode === value && 'bg-slate-600',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className='relative'>
        <label
          htmlFor='betAmount'
          className='text-sm font-medium text-slate-300'
        >
          Bet Amount
        </label>
        <div className='flex'>
          <div className='relative flex-1'>
            <input
              id='betAmount'
              value={tempBet}
              onChange={(e) => {
                setTempBet(parseFloat(e.target.value));
              }}
              onBlur={() => {
                game?.setBetAmount(tempBet);
              }}
              disabled={autoBetInterval !== null}
              type='number'
              min='0'
              step='0.01'
              inputMode='decimal'
              className={twMerge(
                'w-full rounded-l-md border-2 border-slate-600 bg-slate-900 py-2 pl-7 pr-2 text-sm text-white transition-colors focus:border-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 hover:[&:not(:disabled)]:border-slate-500',
                ((game?.betAmount || 0) < 0 ||
                  (game?.betAmount || 0) > (user?.balance || 0)) &&
                  'border-red-500 focus:border-red-400 hover:[&:not(:disabled)]:border-red-400',
              )}
            />
            <div
              className='absolute left-3 top-2 select-none text-slate-500'
              aria-hidden
            >
              $
            </div>
          </div>
          <button
            disabled={autoBetInterval !== null}
            onClick={() => {
              const value = parseFloat((tempBet + 1).toFixed(2));
              setTempBet(value);
              game?.setBetAmount(value);
            }}
            className='touch-manipulation bg-slate-600 px-4 font-bold diagonal-fractions text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:[&:not(:disabled)]:bg-slate-500 active:[&:not(:disabled)]:bg-slate-400'
          >
            1/2
          </button>
          <button
            disabled={autoBetInterval !== null}
            onClick={() => {
              const value = parseFloat((tempBet * 2).toFixed(2));
              setTempBet(value);
              game?.setBetAmount(value);
            }}
            className="relative touch-manipulation rounded-r-md bg-slate-600 px-4 text-sm font-bold text-white transition-colors after:absolute after:left-0 after:inline-block after:h-1/2 after:w-[2px] after:bg-slate-800 after:content-[''] disabled:cursor-not-allowed disabled:opacity-50 hover:[&:not(:disabled)]:bg-slate-500 active:[&:not(:disabled)]:bg-slate-400"
          >
            2×
          </button>
        </div>
      </div>
      <div>
        <label
          htmlFor='riskLevel'
          className='text-sm font-medium text-slate-300'
        >
          Risk
        </label>
        {/* <Select
          id='riskLevel'
          bind:value={$riskLevel}
          items={riskLevels}
          disabled={hasOutstandingBalls || autoBetInterval !== null}
        /> */}
        <select
          id='riskLevel'
          value={game?.riskLevel}
          onChange={(e) => {
            game?.setRiskLevel(e.target.value as any);
          }}
          disabled={
            Object.keys(game?.betAmountOfExistingBalls || {}).length > 0 ||
            autoBetInterval !== null
          }
          className='w-full rounded-md border-2 border-slate-600 bg-slate-900 py-2 pl-2 pr-7 text-sm text-white transition-colors hover:cursor-pointer focus:border-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 hover:[&:not(:disabled)]:border-slate-500'
        >
          <option value='LOW'>Low</option>
          <option value='MEDIUM'>Medium</option>
          <option value='HIGH'>High</option>
        </select>
      </div>

      <div>
        <label
          htmlFor='rowCount'
          className='text-sm font-medium text-slate-300'
        >
          Rows
        </label>
        {/* <Select
          id='rowCount'
          bind:value={$rowCount}
          items={rowCounts}
          disabled={hasOutstandingBalls || autoBetInterval !== null}
        /> */}
        <select
          id='rowCount'
          value={game?.rowCount}
          onChange={(e) => {
            game?.setRowCount(
              parseInt(e.target.value) as
                | 8
                | 9
                | 10
                | 11
                | 12
                | 13
                | 14
                | 15
                | 16,
            );
          }}
          disabled={
            Object.keys(game?.betAmountOfExistingBalls || {}).length > 0 ||
            autoBetInterval !== null
          }
          className='w-full rounded-md border-2 border-slate-600 bg-slate-900 py-2 pl-2 pr-7 text-sm text-white transition-colors hover:cursor-pointer focus:border-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 hover:[&:not(:disabled)]:border-slate-500'
        >
          <option value='8'>8</option>
          <option value='9'>9</option>
          <option value='10'>10</option>
          <option value='11'>11</option>
          <option value='12'>12</option>
          <option value='13'>13</option>
          <option value='14'>14</option>
          <option value='15'>15</option>
          <option value='16'>16</option>
        </select>
      </div>
      {betMode === 'auto' && (
        <div>
          <div className='flex items-center gap-1'>
            <label
              htmlFor='autoBetInput'
              className='text-sm font-medium text-slate-300'
            >
              Number of Bets
            </label>
          </div>
          <div className='relative'>
            <input
              id='autoBetInput'
              value={autoBetAmount}
              disabled={autoBetInterval !== null}
              onBlur={() => {
                // handleAutoBetInputFocusOut logic here
              }}
              onChange={(e) => {
                setAutoBetAmount(parseInt(e.target.value));
              }}
              type='number'
              min='0'
              inputMode='numeric'
              className={twMerge(
                'w-full rounded-md border-2 border-slate-600 bg-slate-900 py-2 pl-3 pr-8 text-sm text-white transition-colors focus:border-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 hover:[&:not(:disabled)]:border-slate-500',
                tempBet < 0 &&
                  'border-red-500 hover:border-red-400 focus:border-red-400',
              )}
            />
            {tempBet === 0 && (
              <span className='absolute right-3 top-3 size-4 font-bold text-slate-400'>
                ∞
              </span>
            )}
          </div>
          {tempBet < 0 && (
            <p className='text-xs leading-5 text-red-400'>
              This must be greater than or equal to 0.
            </p>
          )}
        </div>
      )}

      <button
        onClick={() => {
          handleDrop();
        }}
        // disabled={autoBetInterval !== null}
        className={twMerge(
          'touch-manipulation rounded-md bg-green-500 py-3 font-semibold text-slate-900 transition-colors hover:bg-green-400 active:bg-green-600 disabled:bg-neutral-600 disabled:text-neutral-400',
          autoBetInterval !== null &&
            'bg-yellow-500 hover:bg-yellow-400 active:bg-yellow-600',
        )}
      >
        {betMode === 'manual'
          ? 'Drop Ball'
          : autoBetInterval === null
            ? 'Start Autobet'
            : 'Stop Autobet'}
      </button>
    </div>
  );
}
