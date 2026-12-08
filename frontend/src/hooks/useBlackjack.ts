import { useEffect, useState } from 'react';
import { CardType } from '../components/blackjack/Card';
import { useSocket } from '../contexts/SocketContext';
import { useUser } from '../contexts/UserContext';
import { useSound } from '../contexts/SoundContext';

export function evaluateHand(hand: CardType[]) {
  let total = 0;
  let aces = 0;

  for (const card of hand) {
    if (card.value === 'Hidden') {
      continue;
    } else if (card.value === 'A') {
      aces++;
      total += 11;
    } else if (card.value === 'J' || card.value === 'Q' || card.value === 'K') {
      total += 10;
    } else {
      total += parseInt(card.value);
    }
  }

  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }

  return total;
}

export function useBlackjack() {
  const [bet, setBet] = useState<number | undefined>(undefined);
  const socket = useSocket();
  const { fetchBalance } = useUser();
  const { playDeal, playWin, playLoss, playBet } = useSound();

  const [dealerHand, setDealerHand] = useState<CardType[]>([]);
  const [playerHand, setPlayerHand] = useState<CardType[][]>([[]]);
  const [currentHand, setCurrentHand] = useState<number>(0);
  const [gameActive, setGameActive] = useState<boolean>(false);
  const [provablyFair, setProvablyFair] = useState<any>(null);

  const [notification, setNotification] = useState<{message: string; type: string} | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  function getValue(value: string) {
    if (value === 'A') return 11;
    if (value === 'J' || value === 'Q' || value === 'K') return 10;
    return parseInt(value);
  }

  const canSplit = () =>
    gameActive &&
    playerHand[currentHand].length === 2 &&
    getValue(playerHand[currentHand][0]?.value) === getValue(playerHand[currentHand][1]?.value);

  const canDouble = () =>
    gameActive &&
    playerHand[currentHand].length === 2 &&
    evaluateHand(playerHand[currentHand]) !== 21 &&
    playerHand.length === 1;

  const canHit = () => gameActive && evaluateHand(playerHand[currentHand]) < 21;

  const onHit = () => {
    playDeal();
    socket.emit('blackjack-action', { action: 'hit', hand: currentHand });
  };

  const onStand = () => {
    socket.emit('blackjack-action', { action: 'stand', hand: currentHand });
    if (currentHand + 1 < playerHand.length) {
      setCurrentHand(currentHand + 1);
    } else {
      setGameActive(false);
    }
  };

  const onSplit = () => {
    playDeal();
    socket.emit('blackjack-action', { action: 'split', hand: currentHand });
  };

  const onDouble = () => {
    socket.emit('blackjack-action', { action: 'double', hand: currentHand });
    setGameActive(false);
  };

  const onBet = () => {
    if (!bet) return;
    socket.once('blackjack-start', (data: any) => {
      if (data.success) {
        setPlayerHand(data.playerHand);
        setGameActive(true);
        setCurrentHand(0);
        fetchBalance();
        playBet();
        // Stagger the dealer's initial cards by 400ms mimicking a real deal
        setTimeout(() => {
          setDealerHand(data.dealerHand);
          playDeal();
        }, 400);

        if (data.results) {
           if (data.results.some((r: any) => r === 'WIN' || r === 'BLACKJACK')) playWin();
           else if (data.results.some((r: any) => r === 'LOSE')) playLoss();
        }

        if (data.provablyFair) {
          setProvablyFair(data.provablyFair);
        }
      } else {
        if (data.message) {
          setNotification({ message: data.message, type: 'error' });
        }
      }
    });

    socket.emit('blackjack-start', { bet });
  };

  useEffect(() => {
    const handleAction = (data: any) => {
      if (!data.success) return;
      setPlayerHand((prev) => data.playerHand || prev);
      
      if (data.lost) {
        playLoss();
        // If the player busted, wait 800ms for the drawn card to slide in before revealing the dealer and ending
        setTimeout(() => {
          setDealerHand((prev) => data.dealerHand || prev);
          setGameActive(false);
          fetchBalance();
        }, 800);
      } else {
        setDealerHand((prev) => data.dealerHand || prev);
        if (data.results) {
           if (data.results.some((r: any) => r === 'WIN' || r === 'BLACKJACK')) playWin();
           else if (data.results.some((r: any) => r === 'LOSE')) playLoss();
        }
      }
    };
    socket.on('blackjack-action', handleAction);
    return () => {
      socket.off('blackjack-action', handleAction);
    };
  }, [socket, fetchBalance]);

  useEffect(() => {
    socket.once('blackjack-check', (data: any) => {
      if (data.gameActive) {
        setDealerHand(data.dealerHand);
        setPlayerHand(data.playerHand);
        setGameActive(true);
        setCurrentHand(0);

        if (data.provablyFair) {
          setProvablyFair(data.provablyFair);
        }
      }
    });

    socket.emit('blackjack-check');

    socket.emit('join-game', 'blackjack');
    return () => {
      socket.emit('leave-game', 'blackjack');
    };
  }, [socket]);

  useEffect(() => {
    fetchBalance();
  }, [gameActive, fetchBalance]);

  useEffect(() => {
    if (evaluateHand(playerHand[currentHand]) >= 21) {
      setTimeout(() => {
        if (currentHand + 1 < playerHand.length) {
          setCurrentHand(currentHand + 1);
        } else {
          setGameActive(false);
        }
      }, 700);
    }
  }, [playerHand, currentHand]);

  return {
    bet, setBet,
    dealerHand, playerHand, currentHand, gameActive,
    canSplit, canDouble, canHit,
    onHit, onStand, onSplit, onDouble, onBet,
    notification, provablyFair
  };
}
