import { GameProvider, useGameContext } from '../components/plinko/PlinkoContext';
import PlinkoGame from '../components/plinko/PlinkoGame';
import PlinkoSidebar from '../components/plinko/PlinkoSidebar';
import { GameInstructions } from '../components/GameInstructions'; // Add Import
import { useState, useEffect } from 'react';
import { ProvablyFairModal } from '../components/shared/ProvablyFairModal';
import { useSocket } from '../contexts/SocketContext';

function PlinkoHeader() {
  const [isFairModalOpen, setIsFairModalOpen] = useState(false);
  const gameContext = useGameContext();
  
  return (
    <>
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
        extraParams={{
          plinkoRows: gameContext?.rowCount || 8,
          plinkoRisk: gameContext?.riskLevel || 'MEDIUM'
        }}
      />
    </>
  );
}

export default function PlinkoPage() {
  const socket = useSocket();

  useEffect(() => {
    socket.emit('join-game', 'plinko');
    return () => {
      socket.emit('leave-game', 'plinko');
    };
  }, [socket]);

  return (
    <GameProvider>
      <div className='relative'>
        <PlinkoHeader />
        <h1 className='mt-2 pb-2 text-center text-4xl font-bold'>Plinko</h1>
        <div className='flex-1 px-5'>
          <div className='mx-auto mt-5 min-w-[300px] max-w-xl drop-shadow-xl md:mt-10 lg:max-w-7xl'>
            <div className='flex flex-col-reverse overflow-hidden rounded-lg lg:w-full lg:flex-row'>
              <PlinkoSidebar />
              <div className='flex-1'>
                <PlinkoGame />
              </div>
            </div>
          </div>
        </div>
        <GameInstructions game='plinko' />
      </div>
    </GameProvider>
  );
}
