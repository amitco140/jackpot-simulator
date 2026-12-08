import { useEffect, useState, useRef } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { useUser } from '../contexts/UserContext';
import { useSound } from '../contexts/SoundContext';

export type GameState = 'IDLE' | 'BETTING' | 'GAME';

export type Player = {
  username: string;
  amount: number;
  cashedOutAt?: number;
  payout?: number;
};

export type ProvablyFairData = {
  hashedServerSeed?: string;
  serverSeed?: string;
  publicSeed?: string;
};

export function useCrashGame() {
  const [bet, setBet] = useState<number | undefined>(undefined);
  const socket = useSocket();
  const { user, fetchBalance } = useUser();
  const { playTick, playWin, playLoss, playCrash, playBet } = useSound();

  const [gameState, setGameState] = useState<GameState>('IDLE');
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [multiplier, setMultiplier] = useState<number>(1.0);
  const [data, setData] = useState<{ time: number; multiplier: number }[]>([
    { time: 0, multiplier: 1 },
  ]);
  const [history, setHistory] = useState<number[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [provablyFair, setProvablyFair] = useState<ProvablyFairData | null>(null);

  const [hasBet, setHasBet] = useState(false);
  const [hasCashedOut, setHasCashedOut] = useState(false);
  const [lastCrash, setLastCrash] = useState<number | null>(null);

  // Client-side animation ref
  const animationRef = useRef<number>();
  const startTimeRef = useRef<number | null>(null); // Timestamp when game started/synced

  // New state for visualizing cashouts
  const [cashoutEvents, setCashoutEvents] = useState<
    {
      id: string;
      username: string;
      multiplier: number;
      time: number;
      timestamp: number;
    }[]
  >([]);
  const prevPlayersRef = useRef<Player[]>([]);
  const hasPlayedResultSoundRef = useRef(false);

  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const onBet = () => {
    if (!bet) return;
    socket.emit('crash-bet', { bet }, (res: any) => {
      if (res.success) {
        setHasBet(true);
        fetchBalance();
        playBet();
        setNotification({
          message: 'Bet placed successfully!',
          type: 'success',
        });
      } else {
        console.error(res.error);
        setNotification({ message: res.error, type: 'error' });
      }
    });
  };

  const onCashout = () => {
    socket.emit('crash-cashout', {}, (res: any) => {
      if (res.success) {
        setHasCashedOut(true);
        fetchBalance();
        playWin();
        setNotification({
          message: `Cashed out at ${multiplier.toFixed(2)}x! Win: $${res.payout.toFixed(2)}`,
          type: 'success',
        });
      } else {
        console.error(res.error);
        setNotification({ message: res.error, type: 'error' });
      }
    });
  };

  const onCancel = () => {
    socket.emit('crash-cancel-bet', {}, (res: any) => {
      if (res.success) {
        setHasBet(false);
        fetchBalance();
        setNotification({
          message: 'Bet cancelled',
          type: 'info',
        });
      } else {
        console.error(res.error);
        setNotification({ message: res.error, type: 'error' });
      }
    });
  };

  useEffect(() => {
    // Room subscription for scoped real-time data
    socket.emit('join-game', 'crash');

    const handleCrashData = (data: any) => {
      setGameState(data.gameState);
      if (data.history) setHistory(data.history);
      if (data.players) {
        const newPlayers: Player[] = data.players;
        setPlayers(newPlayers);

        // Sync user state on rejoin
        if (user?.username) {
          const myPlayer = newPlayers.find((p) => p.username === user.username);
          if (myPlayer) {
            setHasBet(true);
            setHasCashedOut(!!myPlayer.cashedOutAt);
          }
        }

        // Detect new cashouts
        newPlayers.forEach((player) => {
          if (player.cashedOutAt) {
            const prevPlayer = prevPlayersRef.current.find(
              (p) => p.username === player.username,
            );
            // If player wasn't cashed out before, but is now
            if (prevPlayer && !prevPlayer.cashedOutAt) {
              setCashoutEvents((prev) => [
                ...prev,
                {
                  id: Math.random().toString(36).substr(2, 9),
                  username: player.username,
                  multiplier: player.cashedOutAt!,
                  time: data.time || 0, // Approximate time if not exact
                  timestamp: Date.now(),
                },
              ]);
            }
          }
        });
        prevPlayersRef.current = newPlayers;
      }

      if (data.gameState === 'BETTING') {
        cancelAnimationFrame(animationRef.current!);
        startTimeRef.current = null;
        setTimeLeft(data.time);
        if (gameState !== 'BETTING') {
          // Reset for new round
          setMultiplier(1.0);
          setData([{ time: 0, multiplier: 1 }]);
          setHasBet(false);
          setHasCashedOut(false);
          setLastCrash(null);
          setCashoutEvents([]); // Clear cashout events
          prevPlayersRef.current = []; // Reset prev players
          hasPlayedResultSoundRef.current = false; // Reset sound guard
        }
      } else if (data.gameState === 'GAME') {
        // Initialize start time if needed
        if (!startTimeRef.current && data.time) {
          startTimeRef.current = Date.now() - data.time * 1000;

          // Start animation loop
          const animate = () => {
            if (startTimeRef.current) {
              const now = Date.now();
              const elapsedSeconds = (now - startTimeRef.current) / 1000;
              // Formula: 1.01^(t * 10)
              const currentMult =
                Math.floor(Math.pow(1.01, elapsedSeconds * 10) * 100) / 100;
              
              setMultiplier((prev) => {
                 if (Math.floor(prev * 10) !== Math.floor(currentMult * 10)) {
                    playTick(); // Tick every 0.1x
                 }
                 return Math.max(prev, currentMult);
              });

              // Update chart data occasionally
              setData((prev) => {
                const time = parseFloat(elapsedSeconds.toFixed(1));
                if (prev.length > 0 && prev[prev.length - 1].time === time)
                  return prev;
                const graphMult = Math.pow(1.01, time * 10);
                return [...prev, { time, multiplier: graphMult }];
              });

              animationRef.current = requestAnimationFrame(animate);
            }
          };
          animationRef.current = requestAnimationFrame(animate);
        } else if (startTimeRef.current && data.time) {
          // Check for drift > 500ms
          const currentElapsed = (Date.now() - startTimeRef.current) / 1000;
          if (Math.abs(currentElapsed - data.time) > 2.0) {
            startTimeRef.current = Date.now() - data.time * 1000;
          }
        }
      } else if (data.gameState === 'IDLE') {
        cancelAnimationFrame(animationRef.current!);
        startTimeRef.current = null;
        if (data.crashed && !hasPlayedResultSoundRef.current) {
          hasPlayedResultSoundRef.current = true;
          playCrash();
          if (hasBet && !hasCashedOut) {
             playLoss();
          }
          setMultiplier(data.multiplier);
          setLastCrash(data.multiplier);
        }
      }

      if (data.hashedServerSeed || data.serverSeed || data.publicSeed) {
        setProvablyFair({
          hashedServerSeed: data.hashedServerSeed,
          serverSeed: data.serverSeed,
          publicSeed: data.publicSeed,
        });
      }
    };

    socket.on('crash', handleCrashData);

    return () => {
      socket.emit('leave-game', 'crash');
      socket.off('crash', handleCrashData);
    };
  }, [socket, gameState, user]);

  return {
    bet,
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
    provablyFair,
  };
}
