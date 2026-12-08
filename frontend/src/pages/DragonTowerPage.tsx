import { useEffect, useRef, useState } from 'react';
import DragonTowerControls from '../components/dragon-tower/DragonTowerControls';
import DragonTower from '../components/dragon-tower/DragonTower';
import { GameInstructions } from '../components/GameInstructions';
import { useSocket } from '../contexts/SocketContext';
import { useUser } from '../contexts/UserContext';
import { ProvablyFairModal } from '../components/shared/ProvablyFairModal';
import { useSound } from '../contexts/SoundContext';

type Cell = 'Empty' | 'Egg' | 'Skull';

const multiplier = {
  EASY: [1, 1.31, 1.74, 2.32, 3.1, 4.13, 5.51, 7.34, 9.79, 13.05],
  MEDIUM: [1, 1.47, 2.21, 3.31, 4.96, 7.44, 11.16, 16.74, 25.11, 37.67],
  HARD: [1, 1.96, 3.92, 7.84, 15.68, 31.36, 62.72, 125.44, 250.88, 501.76],
  EXPERT: [
    1, 2.94, 8.82, 26.46, 79.38, 238.14, 714.42, 2143.26, 6429.78, 19289.34,
  ],
  MASTER: [
    1, 3.92, 15.68, 62.72, 250.88, 1003.52, 4014.08, 16056.32, 64225.28,
    256901.12,
  ],
};

type ClickResponse = {
  success: boolean;
  players: number;
} & (
  | {
      lost: false;
      cell: Cell;
      x: number;
      y: number;
      board: Cell[][];
    }
  | {
      lost: true;
      board: Cell[][];
    }
);

export default function DragonTowerPage() {
  const [bet, setBet] = useState<number | undefined>(undefined);
  const [gameBet, setGameBet] = useState<number>(0);
  const [gameActive, setGameActive] = useState<boolean>(false);
  const [currentPayout, setCurrentPayout] = useState<number>(0);
  const [players, setPlayers] = useState<number>(0);
  const [isFairModalOpen, setIsFairModalOpen] = useState(false);

  const socket = useSocket();
  const { fetchBalance } = useUser();
  const { playDeal, playWin, playLoss, playBet } = useSound();

  const [difficulty, setDifficulty] = useState<
    'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT' | 'MASTER' | 'MULTIPLIER'
  >('EASY');
  const [cols, setCols] = useState<number>(4);

  const input = useRef<HTMLInputElement>(null);

  // Set the number of columns based on the difficulty
  useEffect(() => {
    switch (difficulty) {
      case 'EASY':
        setCols(4);
        break;
      case 'MEDIUM':
        setCols(3);
        break;
      case 'HARD':
        setCols(2);
        break;
      case 'EXPERT':
        setCols(3);
        break;
      case 'MASTER':
        setCols(4);
        break;
      case 'MULTIPLIER':
        setCols(5);
        break;
    }
  }, [difficulty]);

  const [board, setBoard] = useState<Cell[][]>(
    Array.from({ length: 9 }, () =>
      Array.from({ length: cols }, () => 'Empty'),
    ),
  );

  function clearBoard() {
    setBoard(
      Array.from({ length: 9 }, () =>
        Array.from({ length: cols }, () => 'Empty'),
      ),
    );
  }

  // Send the click event to the server
  const onClick = (row: number, col: number) => {
    console.log(row, col);
    socket.emit('dragontower-click', {
      x: col,
    });
  };

  // Start the game
  const onBet = () => {
    if (!input.current?.value) return;
    setup();
    socket.emit('dragontower-start', {
      bet,
      difficulty: difficulty,
    });
  };

  // Cashout the user.
  const onCashout = () => {
    socket.emit('dragontower-cashout');
  };

  function setup() {
    socket.removeAllListeners('dragontower-start');
    socket.removeAllListeners('dragontower-click');
    socket.removeAllListeners('dragontower-cashout');

    // Display the full board when the user cashes out
    socket.once(
      'dragontower-cashout',
      (data: {
        success: boolean;
        message?: string;
        board?: Cell[][];
        players: number;
      }) => {
        if (data.success && data.board) {
          playWin();
          setPlayers(data.players);
          setGameActive(false);
          const newBoard = [...data.board];
          newBoard.reverse();
          console.log('Cashout');
          setBoard(newBoard);
        } else {
          console.log(data.message);
          alert(data.message);
        }
        fetchBalance();
        setup();
      },
    );

    // Start the game when the user clicks on the start button
    socket.once(
      'dragontower-start',
      (data: { success: boolean; players: number }) => {
        if (data.success) {
          playBet();
          setPlayers(data.players);
          setGameBet(bet || 0);
          setGameActive(true);
          clearBoard();
          setCurrentPayout(0);
        }
      },
    );

    setupClick();
  }

  function setupClick() {
    socket.removeAllListeners('dragontower-click');
    socket.once('dragontower-click', (data: ClickResponse) => {
      if (data.success) {
        setPlayers(data.players);
        if (data.lost || (!data.lost && data.board?.length === 9)) {
          if (data.lost) playLoss();
          else playWin();

          // Display the full board when the user loses or wins
          const newBoard = [...data.board];
          newBoard.reverse();
          setBoard(newBoard);
          setGameActive(false);
          fetchBalance();
        } else {
          playDeal();
          // Update the board with the new cell
          setBoard((prev) => {
            const newBoard = [...prev];
            newBoard[data.y][data.x] = data.cell;
            return newBoard;
          });
          setupClick();
        }
      }
    });
  }

  // Update the current payout (placeholder) when the board changes
  useEffect(() => {
    const nonEmptyRows = board.filter((row) =>
      row.some((cell) => cell !== 'Empty'),
    );

    if (difficulty === 'MULTIPLIER') return;

    setCurrentPayout(
      gameBet * (multiplier[difficulty][nonEmptyRows.length] - 1),
    );
  }, [board]);

  useEffect(() => {
    socket.emit('dragontower-check');
    socket.emit('join-game', 'dragontower');

    socket.on(
      'dragontower-check',
      (data: {
        players: number;
        gameActive: boolean;
        board: Cell[][];
        bet: number;
        difficulty: string;
      }) => {
        setPlayers(data.players);
        if (data.gameActive) {
          setDifficulty(data.difficulty as any);
          setGameBet(data.bet);
          setGameActive(true);
          const newBoard = [...data.board];
          while (newBoard.length < 9) {
            newBoard.push(Array.from({ length: cols }, () => 'Empty'));
          }
          newBoard.reverse();
          setBoard(newBoard);

          setup();
        }
      },
    );

    return () => {
      socket.emit('leave-game', 'dragontower');
    };
  }, []);

  return (
    <div className='flex flex-col items-center justify-center relative'>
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
        extraParams={{ dtDifficulty: difficulty.toLowerCase() }}
      />

      <h1 className='pb-2 text-center text-4xl font-bold'>Dragon Tower</h1>
      <h2 className='pb-5 text-center text-xl font-bold'>
        {players} player{players !== 1 && 's'} {players !== 1 ? 'are' : 'is'}{' '}
        currently betting
      </h2>

      <DragonTower
        cols={cols}
        board={board}
        onClick={onClick}
        difficulty={difficulty}
        multipliers={multiplier}
      />

      <DragonTowerControls
        setBet={setBet}
        onBet={onBet}
        gameActive={gameActive}
        onCashout={onCashout}
        currentPayout={currentPayout}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        clearBoard={clearBoard}
        input={input}
      />

      <GameInstructions game='dragon-tower' />
    </div>
  );
}
