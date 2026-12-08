import { useEffect, useState } from 'react';
import MinesGrid from '../components/mines/MinesGrid';
import MinesControls from '../components/mines/MinesControls';
import { GameInstructions } from '../components/GameInstructions';
import { useSocket } from '../contexts/SocketContext';
import { useUser } from '../contexts/UserContext';
import { ProvablyFairModal } from '../components/shared/ProvablyFairModal';
import { useSound } from '../contexts/SoundContext';

export default function MinesPage() {
  const [bet, setBet] = useState<number>(1);
  const [mineCount, setMineCount] = useState<number>(3);
  const [gameActive, setGameActive] = useState<boolean>(false);
  const [multiplier, setMultiplier] = useState<number>(1);
  const [picks, setPicks] = useState<number>(0);
  const [board, setBoard] = useState<(0 | 1 | null)[]>(new Array(25).fill(null));
  const [revealed, setRevealed] = useState<boolean[]>(new Array(25).fill(false));
  const [lost, setLost] = useState<boolean>(false);
  const [finished, setFinished] = useState<boolean>(false);
  const [isFairModalOpen, setIsFairModalOpen] = useState(false);

  const socket = useSocket();
  const { fetchBalance } = useUser();
  const { playDeal, playWin, playLoss, playBet } = useSound();

  useEffect(() => {
    socket.emit('join-game', 'mines');
    socket.emit('mines-check');

    const handleCheck = (data: any) => {
      if (data.gameActive) {
        setBet(data.bet);
        setMineCount(data.mineCount);
        setGameActive(true);
        setPicks(data.picks);
        setRevealed(data.revealed);
        setMultiplier(data.multiplier);
        setBoard(new Array(25).fill(null)); // Hidden until end
      }
    };

    const handleStart = (data: any) => {
      if (data.success) {
        playBet();
        setGameActive(true);
        setLost(false);
        setFinished(false);
        setPicks(0);
        setMultiplier(1);
        setBoard(new Array(25).fill(null));
        setRevealed(new Array(25).fill(false));
        fetchBalance();
      } else {
        alert(data.message || 'Failed to start game');
      }
    };

    const handleClick = (data: any) => {
      if (data.success) {
        if (data.lost) {
          playLoss();
          setLost(true);
          setGameActive(false);
          setBoard(data.board);
          setRevealed(new Array(25).fill(true)); 
        } else {
          playDeal();
          setRevealed(prev => {
            const next = [...prev];
            next[data.index] = true;
            return next;
          });
          setPicks(data.picks);
          setMultiplier(data.multiplier);

          if (data.finished) {
            playWin();
            setFinished(true);
            setGameActive(false);
            setBoard(data.board);
            setRevealed(new Array(25).fill(true));
          }
        }
        fetchBalance();
      }
    };

    const handleCashout = (data: any) => {
      if (data.success) {
        playWin();
        setFinished(true);
        setGameActive(false);
        setBoard(data.board);
        setRevealed(new Array(25).fill(true));
        fetchBalance();
      }
    };

    socket.on('mines-check', handleCheck);
    socket.on('mines-start', handleStart);
    socket.on('mines-click', handleClick);
    socket.on('mines-cashout', handleCashout);

    return () => {
      socket.off('mines-check', handleCheck);
      socket.off('mines-start', handleStart);
      socket.off('mines-click', handleClick);
      socket.off('mines-cashout', handleCashout);
      socket.emit('leave-game', 'mines');
    };
  }, [socket, fetchBalance, playBet, playWin, playLoss, playDeal]);

  const onStart = () => {
    socket.emit('mines-start', { bet, mineCount });
  };

  const onTileClick = (index: number) => {
    if (!gameActive || revealed[index] || finished) return;
    socket.emit('mines-click', { index });
  };

  const onCashout = () => {
    socket.emit('mines-cashout');
  };

  const onPickRandom = () => {
    if (!gameActive || finished) return;
    const unrevealedIdx: number[] = [];
    revealed.forEach((isRev, idx) => {
      if (!isRev) unrevealedIdx.push(idx);
    });
    if (unrevealedIdx.length > 0) {
      const randomIdx = unrevealedIdx[Math.floor(Math.random() * unrevealedIdx.length)];
      onTileClick(randomIdx);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 py-8 relative">
      <div className="absolute right-4 top-4 z-50">
        <button
          onClick={() => setIsFairModalOpen(true)}
          className="flex items-center gap-2 rounded-full border border-emerald-500/50 bg-emerald-500/10 px-4 py-1.5 text-sm font-bold text-emerald-400 transition-all hover:bg-emerald-500/20 hover:scale-105 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m9 12 2 2 4-4" /></svg>
          Seeds
        </button>
      </div>

      <ProvablyFairModal
        isOpen={isFairModalOpen}
        onClose={() => setIsFairModalOpen(false)}
        extraParams={{ game: 'mines' }}
      />

      <div className="mb-8 text-center animate-in fade-in slide-in-from-bottom-2 duration-700">
        <h1 className="text-5xl font-black text-white mb-2 tracking-tighter uppercase italic">
          Mines
        </h1>
        <p className="text-slate-400 font-medium">Avoid the bombs, find the diamonds</p>
      </div>

      <div className="flex flex-col lg:flex-row w-full max-w-[1400px] gap-12 justify-center items-center lg:items-start px-4">
        {/* Controls Column */}
        <div className="w-full lg:w-[350px] shrink-0 lg:sticky lg:top-24">
          <MinesControls
             bet={bet}
             setBet={setBet}
             mineCount={mineCount}
             setMineCount={setMineCount}
             onStart={onStart}
             onCashout={onCashout}
             gameActive={gameActive}
             multiplier={multiplier}
             picks={picks}
             onPickRandom={onPickRandom}
           />
        </div>

        {/* Board Column - Centered */}
        <div className="flex-1 flex flex-col items-center gap-6 w-full max-w-[600px]">
           <MinesGrid
            board={board}
            revealed={revealed}
            onTileClick={onTileClick}
            gameActive={gameActive}
            lost={lost}
            finished={finished}
          />
          
          {finished && !lost && (
            <div className="w-full p-6 bg-emerald-500/20 border border-emerald-500/50 rounded-2xl text-center animate-in fade-in slide-in-from-top-4 duration-500">
              <p className="text-emerald-400 font-bold text-xl uppercase tracking-widest">
                Win! Payout: ${(bet * multiplier).toFixed(2)}
              </p>
              <p className="text-emerald-500/60 text-sm font-bold mt-1">({multiplier.toFixed(2)}x Multiplier)</p>
            </div>
          )}
          
          {lost && (
            <div className="w-full p-6 bg-rose-500/20 border border-rose-500/50 rounded-2xl text-center animate-in fade-in slide-in-from-top-4 duration-500">
              <p className="text-rose-400 font-bold text-xl uppercase tracking-widest">KABOOM! You hit a mine.</p>
            </div>
          )}
        </div>

        {/* Right Spacer for Desktop Balance */}
        <div className="hidden lg:block lg:w-[350px] shrink-0" />
      </div>

      <div className="mt-16 w-full max-w-4xl">
        <GameInstructions game="mines" />
      </div>
    </div>
  );
}
