import RouletteTable from '../components/roulette/RouletteTable';
import { RouletteWheel } from '../components/roulette/RouletteWheel';
import { GameInstructions } from '../components/GameInstructions';
import ChipsBar from '../components/chips/ChipsBar';
import { Badge } from '../components/ui/Badge';
import { useRouletteGame } from '../hooks/useRouletteGame';
import { PlayersListCard } from '../components/shared/PlayersListCard';
import { GameHistoryBar } from '../components/shared/GameHistoryBar';
import { ProvablyFairModal } from '../components/shared/ProvablyFairModal';
import { useSocket } from '../contexts/SocketContext';
import { useState, useEffect } from 'react';

export default function RoulettePage() {
  const [isFairModalOpen, setIsFairModalOpen] = useState(false);
  const {
    roll,
    history,
    players,
    bets,
    setBets,
    selected,
    setSelected,
    tempBalance,
    setTempBalance,
    data,
    showProfit,
  } = useRouletteGame();
  const socket = useSocket();

  useEffect(() => {
    socket.emit('join-game', 'roulette');
    return () => {
      socket.emit('leave-game', 'roulette');
    };
  }, [socket]);

  return (
    <div className='flex w-full relative max-w-7xl mx-auto flex-col items-center gap-6 p-4'>
      <div className='absolute right-4 top-4 z-50'>
        <button
          onClick={() => setIsFairModalOpen(true)}
          className='flex items-center gap-2 rounded-full border border-primary/50 bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary transition-all hover:bg-primary/20 hover:scale-105 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m9 12 2 2 4-4" /></svg>
          Seeds
        </button>
      </div>

      <ProvablyFairModal 
        isOpen={isFairModalOpen} 
        onClose={() => setIsFairModalOpen(false)} 
      />
      
      <div className='text-center animate-in fade-in slide-in-from-bottom-2 duration-700'>
        <h1 className='text-5xl font-extrabold text-white'>
          Roulette
        </h1>
      </div>

      {/* History Bar */}
      <GameHistoryBar
        history={history}
        className='max-w-[800px]'
        renderBadge={(h, i) => (
          <Badge
            key={i}
            variant={
              h === 0
                ? 'success'
                : [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(h as number)
                  ? 'danger'
                  : 'default'
            }
            className='min-w-[40px] justify-center text-sm shadow-sm'
          >
            {h as number}
          </Badge>
        )}
      />

      <div className='flex w-full justify-center'>
        <div className='w-full md:w-[85%]'>
          <RouletteWheel roll={roll} />
        </div>
      </div>
      <div className='flex justify-center pt-5 text-3xl font-bold animate-in zoom-in duration-300'>
        {data.gameState === 'BETTING' ? (
          <span className='text-primary drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]'>Place your bets</span>
        ) : data.gameState === 'ROLLING' ? (
          <span className='text-secondary drop-shadow-[0_0_10px_rgba(99,102,241,0.5)]'>Rolling...</span>
        ) : (
          <span className='text-blue-400'>Waiting...</span>
        )}{' '}
        <span className='text-text-muted ml-2'>({data.timer}s)</span>
      </div>

      <div className='flex w-full max-w-[1400px] flex-col items-center gap-8'>
        <div className='w-full overflow-x-auto pb-6 scrollbar-hide text-center'>
          <div className='inline-flex flex-col gap-5 text-left items-center px-4'>
            <RouletteTable
              betAmount={selected}
              bets={bets}
              setBets={setBets}
              tempBalance={tempBalance}
              setTempBalance={setTempBalance}
              enabled={data.gameState === 'BETTING'}
            />
            <div className='flex justify-center w-full'>
              <ChipsBar
                selected={selected}
                setSelected={setSelected}
                balance={tempBalance}
              />
            </div>
          </div>
        </div>

        {/* Players List */}
        <PlayersListCard 
          playersCount={players.length} 
          totalPool={players.reduce((a, b) => a + b.totalBet, 0)}
        >
          <div className='max-h-[400px] overflow-y-auto pr-2'>
            <table className='w-full text-left text-sm text-gray-400'>
              <thead className='sticky top-0 bg-slate-800 text-xs uppercase text-gray-500'>
                <tr>
                  <th className='pb-2 px-2'>User</th>
                  <th className='pb-2 px-2'>Bet Details</th>
                  <th className='pb-2 px-2 text-right'>Total Bet</th>
                  <th className='pb-2 px-2 text-right'>Profit</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-700'>
                {players.map((p, i) => (
                  <tr
                    key={i}
                    className='bg-slate-800/50 transition-colors hover:bg-slate-700'
                  >
                    <td className='max-w-[100px] truncate py-3 px-2 font-medium text-white'>
                      {p.username}
                    </td>
                    <td className='py-3 px-2 text-xs'>
                      <div className='flex flex-wrap gap-1'>
                        {p.bets ? (
                          Object.entries(p.bets).map(([target, amount]) => (
                            <span key={target} className='inline-block bg-slate-900/80 px-2 py-1 rounded text-gray-300'>
                              {target}: <span className='text-white font-bold'>${amount}</span>
                            </span>
                          ))
                        ) : (
                          <span className='text-gray-600'>Hidden</span>
                        )}
                      </div>
                    </td>
                    <td className='py-3 px-2 text-right font-bold text-white'>
                      ${p.totalBet.toFixed(2)}
                    </td>
                    <td className='py-3 px-2 text-right'>
                      {data.gameState !== 'BETTING' && showProfit && p.winAmount !== 0 ? (
                        <span
                          className={
                            p.winAmount > 0 ? 'text-green-400 font-bold' : 'text-red-500 font-bold'
                          }
                        >
                          {p.winAmount > 0 ? '+' : ''}${p.winAmount.toFixed(2)}
                        </span>
                      ) : (
                        <span className='text-gray-600'>-</span>
                      )}
                    </td>
                  </tr>
                ))}
                {players.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className='py-8 text-center italic text-gray-500'
                    >
                      No active bets
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </PlayersListCard>
      </div>
      <GameInstructions game='roulette' />
    </div>
  );
}
