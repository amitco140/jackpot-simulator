import { useEffect, useState, useRef } from 'react';
import { useUser } from '../contexts/UserContext';
import { useSocket } from '../contexts/SocketContext';
import { useSound } from '../contexts/SoundContext';

export type Player = {
  username: string;
  totalBet: number;
  winAmount: number;
  bets?: { [key: string]: number };
};

export type ServerMessage = (
  | {
      gameState: 'ROLLING';
      roll: number;
      history: number[];
    }
  | {
      gameState: 'BETTING' | 'WAITING';
      history?: number[];
    }
) & {
  timer: number;
  players: Player[];
  hashedServerSeed?: string;
  serverSeed?: string;
  publicSeed?: string;
};

export type ProvablyFairData = {
  hashedServerSeed?: string;
  serverSeed?: string;
  publicSeed?: string;
};

export function useRouletteGame() {
  const { user, fetchProfile } = useUser();
  const { playWin, playLoss, playSpin } = useSound();
  const userRef = useRef(user);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const [roll, setRoll] = useState<number>(0);
  const [history, setHistory] = useState<number[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [bets, setBets] = useState<{
    [key: string]: number;
  }>({});
  const [selected, setSelected] = useState<number>(1);
  const [tempBalance, setTempBalance] = useState<number>(user?.balance || 0);

  const socket = useSocket();

  const [data, setData] = useState<ServerMessage>({
    gameState: 'WAITING',
    timer: 0,
    players: [],
  });
  const isRollingRef = useRef(false);
  const [showProfit, setShowProfit] = useState(true);
  const [provablyFair, setProvablyFair] = useState<ProvablyFairData | null>(
    null,
  );

  useEffect(() => {
    socket.emit('join-game', 'roulette');

    const handleRoulette = (incomingData: ServerMessage) => {
      setData(incomingData);

      if (incomingData.gameState === 'ROLLING') {
        if (!isRollingRef.current) {
          isRollingRef.current = true;
          setRoll(incomingData.roll);
          setShowProfit(false);
          setPlayers(
            Array.isArray(incomingData.players) ? incomingData.players : [],
          );
          playSpin(6000); // 6 second spin sound
        }
      } else if (incomingData.gameState === 'WAITING' || incomingData.gameState === 'BETTING') {
        if (isRollingRef.current) {
          // Just finished rolling
          const myPlayer = incomingData.players.find(p => p.username === userRef.current?.username);
          if (myPlayer) {
            if (myPlayer.winAmount > 0) playWin();
            else if (myPlayer.totalBet > 0) playLoss();
          }
        }
        isRollingRef.current = false;
        setShowProfit(true);
        setPlayers(
          Array.isArray(incomingData.players) ? incomingData.players : [],
        );
        if (incomingData.history) setHistory(incomingData.history);
      }

      if (
        incomingData.hashedServerSeed ||
        incomingData.serverSeed ||
        incomingData.publicSeed
      ) {
        setProvablyFair({
          hashedServerSeed: incomingData.hashedServerSeed,
          serverSeed: incomingData.serverSeed,
          publicSeed: incomingData.publicSeed,
        });
      }
    };

    socket.on('roulette', handleRoulette);
    return () => {
      socket.emit('leave-game', 'roulette');
      socket.off('roulette', handleRoulette);
    };
  }, [socket]);

  useEffect(() => {
    if (data.gameState !== 'BETTING') return;
    socket.emit('roulette-bet', {
      bets,
    });
  }, [bets, socket, data.gameState]);

  useEffect(() => {
    if (data.gameState === 'WAITING') {
      setBets({});
      fetchProfile();
    }
  }, [data.gameState, fetchProfile]);

  return {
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
    provablyFair,
  };
}
