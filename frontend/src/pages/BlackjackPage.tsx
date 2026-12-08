import BlackjackControls from '../components/blackjack/Controls';
import { Card as PlayingCard } from '../components/blackjack/Card';
import { Card } from '../components/ui/Card';
import { twMerge } from 'tailwind-merge';
import { useBlackjack, evaluateHand } from '../hooks/useBlackjack';
import { ProvablyFairModal } from '../components/shared/ProvablyFairModal';
import { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';

export default function BlackjackPage() {
  const [isFairModalOpen, setIsFairModalOpen] = useState(false);
  const {
    setBet,
    dealerHand,
    playerHand,
    currentHand,
    gameActive,
    canSplit,
    canDouble,
    canHit,
    onHit,
    onStand,
    onSplit,
    onDouble,
    onBet,
    notification,
  } = useBlackjack();
  const socket = useSocket();

  useEffect(() => {
    socket.emit('join-game', 'blackjack');
    return () => {
      socket.emit('leave-game', 'blackjack');
    };
  }, [socket]);

  return (
    <div className='flex flex-col items-center justify-center p-4 max-w-7xl mx-auto relative'>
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
        <h1 className='pb-2 text-5xl font-extrabold text-white'>Blackjack</h1>
      </div>

      {notification && (
        <div
          className={twMerge(
            'animate-fade-in-down fixed right-5 top-20 z-50 transform rounded-lg px-6 py-3 shadow-lg transition-all backdrop-blur-md',
            notification.type === 'error'
              ? 'bg-accent/90 text-white'
              : 'bg-primary/90 text-white',
          )}
        >
          {notification.message}
        </div>
      )}

      {/* Immersive Casino Table */}
      <Card className='mb-8 mt-6 flex min-h-[500px] md:min-h-[600px] w-full max-w-5xl flex-col justify-between rounded-[60px] sm:rounded-[120px] p-6 sm:p-12 shadow-[0_0_80px_rgba(0,0,0,0.6)] border-[12px] border-slate-900 overflow-hidden relative isolate bg-green-900'>
        {/* Felt Textures & Lighting */}
        <div className='absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-600 to-green-950 opacity-90 pointer-events-none'></div>
        <div className='absolute inset-0 z-0 bg-black/30 rounded-[inherit] shadow-[inset_0_0_60px_rgba(0,0,0,0.9)] pointer-events-none'></div>
        
        {/* Decorative Table Outline */}
        <div className='absolute inset-4 z-0 rounded-[45px] sm:rounded-[105px] border-2 border-green-500/20 pointer-events-none'></div>

        <div className='z-10 flex flex-col items-center justify-start gap-4'>
          {/* Dealer's Region */}
          <div className='flex flex-col items-center'>
            <div
              className={`mb-4 rounded-full border px-6 py-1 text-sm font-bold tracking-widest backdrop-blur-md transition-colors ${
                dealerHand.length > 0 && evaluateHand(dealerHand) > 21
                  ? 'border-accent/50 bg-accent/20 text-accent'
                  : 'border-white/10 bg-black/40 text-emerald-400'
              }`}
            >
              DEALER {dealerHand.length > 0 && `- ${evaluateHand(dealerHand)}`}
            </div>
            
            <div className='flex items-center justify-center flex-wrap gap-2 md:gap-4'>
              {dealerHand.map((card, i) => (
                <div
                  key={i}
                  className='transform transition-all duration-500 hover:-translate-y-4 hover:z-20 animate-deal-card'
                  style={{ animationDelay: `${i * 150}ms`, animationFillMode: 'both' }}
                >
                  <PlayingCard {...card} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Player's Region */}
        <div className='z-10 flex flex-col items-center justify-end gap-6 mb-4'>
          <div className='flex flex-wrap justify-center gap-10 sm:gap-16'>
            {playerHand.map((hand, i) => {
              const total = evaluateHand(hand);
              const isActive = i === currentHand && gameActive;
              const isBust = total > 21;
              const isBlackjack = total === 21;

              return (
                <div
                  key={i}
                  className={`flex flex-col items-center transition-all duration-300 ${
                    isActive && playerHand.length > 1 ? 'scale-110 drop-shadow-[0_0_20px_rgba(16,185,129,0.3)]' : 'scale-100 opacity-90'
                  }`}
                >
                  <div className='flex items-center justify-center flex-wrap gap-2 md:gap-4 mb-4'>
                    {hand.map((card, j) => (
                      <div
                        key={j}
                        className='transform transition-all duration-300 hover:-translate-y-4 hover:z-20 animate-deal-card'
                        style={{
                          animationFillMode: 'both',
                          animationDelay: `${j * 100}ms`,
                        }}
                      >
                        <PlayingCard {...card} />
                      </div>
                    ))}
                  </div>

                  {hand.length > 0 && (
                    <div
                      className={`rounded-full border px-5 py-1 text-xs font-black uppercase tracking-widest backdrop-blur-md transition-colors animate-in fade-in zoom-in duration-300 ${
                        isBust
                          ? 'border-red-500/50 bg-red-500/20 text-red-400'
                          : isBlackjack
                            ? 'border-yellow-400/50 bg-yellow-400/20 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]'
                            : isActive
                              ? 'border-primary/50 bg-primary/20 text-primary'
                              : 'border-white/10 bg-black/40 text-gray-300'
                      }`}
                      style={{
                        animationFillMode: 'both',
                        animationDelay: `${hand.length * 100 + 200}ms`,
                      }}
                    >
                      {isBust ? 'Bust' : isBlackjack ? 'Blackjack' : total}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <BlackjackControls
        setBet={setBet}
        canHit={canHit}
        canStand={() => gameActive}
        canSplit={canSplit}
        canDouble={canDouble}
        gameActive={gameActive}
        onHit={onHit}
        onStand={onStand}
        onSplit={onSplit}
        onDouble={onDouble}
        onBet={onBet}
      />
    </div>
  );
}
