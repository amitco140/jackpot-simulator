import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Customized,
} from 'recharts';
import CrashControls from '../components/crash/Controls';
import { GameInstructions } from '../components/GameInstructions';
import { twMerge } from 'tailwind-merge';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useCrashGame } from '../hooks/useCrashGame';
import { PlayersListCard } from '../components/shared/PlayersListCard';
import { ProvablyFairModal } from '../components/shared/ProvablyFairModal';
import { GameHistoryBar } from '../components/shared/GameHistoryBar';
import { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';

export default function CrashPage() {
  const [isFairModalOpen, setIsFairModalOpen] = useState(false);
  const {
    setBet,
    gameState,
    timeLeft,
    multiplier,
    data,
    history,
    players,
    hasBet,
    hasCashedOut,
    lastCrash,
    cashoutEvents,
    onBet,
    onCashout,
    onCancel,
    notification,
  } = useCrashGame();
  const socket = useSocket();

  useEffect(() => {
    socket.emit('join-game', 'crash');
    return () => {
      socket.emit('leave-game', 'crash');
    };
  }, [socket]);

  return (
    <div className='relative flex h-full w-full flex-col gap-4 p-4'>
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
      {/* Notification Toast */}
      {notification && (
        <div
          className={twMerge(
            'animate-fade-in-down fixed right-5 top-20 z-50 transform rounded-lg px-6 py-3 shadow-lg transition-all backdrop-blur-md',
            notification.type === 'success'
              ? 'bg-primary/90 text-white'
              : notification.type === 'error'
                ? 'bg-accent/90 text-white'
                : 'bg-secondary/90 text-white',
          )}
        >
          {notification.message}
        </div>
      )}

      {/* History Bar */}
      <GameHistoryBar
        history={history}
        renderBadge={(h, i) => (
          <Badge
            key={i}
            variant={h >= 2.0 ? 'success' : 'danger'}
            className='min-w-[50px] justify-center text-sm shadow-sm'
          >
            {h.toFixed(2)}x
          </Badge>
        )}
      />

      {/* Game Area */}
      <Card className='relative flex h-[450px] w-full flex-col overflow-hidden bg-slate-900/80 shadow-2xl border-slate-700/50'>
        {/* Multiplier / State Overlay */}
        <div className='pointer-events-none absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-2'>
          {gameState === 'BETTING' && (
            <div className='text-center animate-in zoom-in duration-300'>
              <div className='text-2xl font-bold text-text-muted'>
                Starting in
              </div>
              <div className='text-6xl font-black text-white drop-shadow-lg'>
                {timeLeft.toFixed(1)}s
              </div>
            </div>
          )}
          {gameState === 'GAME' && (
            <div className='text-8xl font-black text-white drop-shadow-[0_0_25px_rgba(16,185,129,0.6)] animate-in zoom-in duration-300'>
              {multiplier.toFixed(2)}x
            </div>
          )}
          {gameState === 'IDLE' && lastCrash !== null && (
            <div className='text-center animate-in slide-in-from-bottom-5 duration-500'>
              <div className='text-2xl font-bold text-accent'>CRASHED</div>
              <div className='text-8xl font-black text-accent drop-shadow-[0_0_25px_rgba(244,63,94,0.6)]'>
                {lastCrash.toFixed(2)}x
              </div>
            </div>
          )}
        </div>

        {/* Chart */}
        <div className='absolute inset-0 h-full w-full'>
          <ResponsiveContainer width='100%' height='100%'>
            <AreaChart data={data}>
              <defs>
                <linearGradient
                  id='colorMultiplier'
                  x1='0'
                  y1='0'
                  x2='0'
                  y2='1'
                >
                  <stop offset='5%' stopColor='#22c55e' stopOpacity={0.6} />
                  <stop offset='95%' stopColor='#22c55e' stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray='3 3'
                opacity={0.1}
                vertical={true}
                horizontal={true}
              />
              <XAxis
                dataKey='time'
                hide
                type='number'
                domain={['auto', 'auto']}
              />
              <YAxis domain={['auto', 'auto']} hide type='number' />
              <Area
                type='monotone'
                dataKey='multiplier'
                stroke='#22c55e'
                strokeWidth={3}
                fillOpacity={1}
                fill='url(#colorMultiplier)'
                isAnimationActive={false}
              />
              <Customized
                component={(props: any) => {
                  const { xAxisMap, yAxisMap } = props;
                  if (!xAxisMap || !yAxisMap) return null;

                  // Recharts exposes axis configuration objects. The scale function is usually .scale
                  // If standard recharts version, try .scale. If that fails, it might be the function itself (unlikely)
                  const xScale = xAxisMap[0]?.scale;
                  const yScale = yAxisMap[0]?.scale;

                  if (!xScale || !yScale) return null;

                  const activeEvents = cashoutEvents;

                  return (
                    <g>
                      {activeEvents.map((event) => {
                        const x = xScale(event.time);
                        const y = yScale(event.multiplier);

                        // If coordinates are invalid, skip
                        if (isNaN(x) || isNaN(y)) return null;

                        return (
                          <g key={event.id} transform={`translate(${x},${y})`}>
                            <circle r='4' fill='#22c55e' />
                            <text
                              x='8'
                              y='4'
                              fill='#22c55e'
                              fontSize='14'
                              fontWeight='bold'
                              style={{
                                textShadow: '0px 0px 4px rgba(0,0,0,0.8)',
                                pointerEvents: 'none',
                              }}
                            >
                              {event.username} @ {event.multiplier.toFixed(2)}x
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Controls Container */}
      <Card className='w-full p-6 shadow-xl border-slate-700/50 bg-slate-800/40'>
        <div className='flex flex-col items-start gap-8 md:flex-row'>
          <div className='w-full flex-1'>
            <h2 className='mb-4 text-2xl font-bold text-white'>Place Bet</h2>
            <CrashControls
              setBet={setBet}
              onBet={onBet}
              onCashout={onCashout}
              onCancel={onCancel}
              canBet={gameState === 'BETTING' && !hasBet}
              canCashout={gameState === 'GAME' && hasBet && !hasCashedOut}
              canCancel={gameState === 'BETTING' && hasBet}
              isGameRunning={gameState === 'GAME'}
              hasBet={hasBet}
            />
          </div>

          {/* Players Table - New Section */}
          <div className='w-full flex-1 border-l border-slate-600 pl-8'>
            <PlayersListCard 
              playersCount={players.length} 
              totalPool={players.reduce((a, b) => a + b.amount, 0)}
            >
              <div className='h-[200px] overflow-y-auto pr-2'>
                <table className='w-full text-left text-sm text-gray-400'>
                  <thead className='sticky top-0 bg-slate-800 text-xs uppercase text-gray-500'>
                    <tr>
                      <th className='pb-2'>User</th>
                      <th className='pb-2'>Bet</th>
                      <th className='pb-2'>Result</th>
                      <th className='pb-2 text-right'>Profit</th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-slate-700'>
                    {players.map((p, i) => (
                      <tr
                        key={i}
                        className='bg-slate-800/50 transition-colors hover:bg-slate-700'
                      >
                        <td className='py-2 font-medium text-white'>
                          {p.username}
                        </td>
                        <td className='py-2'>${p.amount.toFixed(2)}</td>
                        <td className='py-2'>
                          {p.cashedOutAt ? (
                            <span className='font-bold text-green-400'>
                              {p.cashedOutAt.toFixed(2)}x
                            </span>
                          ) : gameState === 'IDLE' ? (
                            <span className='font-bold text-red-500'>0.00x</span>
                          ) : (
                            <span className='text-gray-600'>-</span>
                          )}
                        </td>
                        <td className='py-2 text-right'>
                          {p.payout ? (
                            <span className='font-bold text-green-400'>
                              +${(p.payout - p.amount).toFixed(2)}
                            </span>
                          ) : gameState === 'IDLE' ? (
                            <span className='font-bold text-red-500'>
                              -${p.amount.toFixed(2)}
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
                          className='py-4 text-center italic text-gray-500'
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
        </div>
      </Card>

      <GameInstructions game='crash' />
    </div>
  );
}
