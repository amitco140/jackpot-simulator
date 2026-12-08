import React, { useEffect, useRef } from 'react';
import { ImSpinner2 } from 'react-icons/im';
import LastWins from './LastWins';
import { useGameContext } from './PlinkoContext';
import PlinkoEngine from './PlinkoEngine';
import BinsRow from './BinsRow';
import { useUser } from '../../contexts/UserContext';
import { useSound } from '../../contexts/SoundContext';

const PlinkoGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { WIDTH, HEIGHT } = PlinkoEngine;

  const game = useGameContext();
  const { fetchBalance } = useUser();
  const { playTick, playWin } = useSound();

  useEffect(() => {
    if (canvasRef.current && game && game.plinkoEngine === null) {
      const engineInstance = new PlinkoEngine(canvasRef.current, game!, { playTick, playWin });
      game?.setPlinkoEngine(engineInstance);
      engineInstance.start();
    }
  }, [game, playTick, playWin]);

  useEffect(() => {
    console.log(game?.simulation);
  }, [game?.simulation]);

  useEffect(() => {
    if (
      Object.keys(
        game?.betAmountOfExistingBalls || { placeholder: 'placeholder' },
      ).length === 0
    ) {
      fetchBalance();
    }
  }, [game?.betAmountOfExistingBalls]);

  return (
    <div className='relative bg-gray-900'>
      <div
        className='mx-auto flex h-full flex-col px-4 pb-4'
        style={{ maxWidth: `${WIDTH}px` }}
      >
        <div
          className='relative w-full'
          style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
        >
          {game?.plinkoEngine === null && (
            <div className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'>
              <ImSpinner2 className='size-20 animate-spin text-slate-600' />
            </div>
          )}
          <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
            className='absolute inset-0 h-full w-full'
          />
        </div>
        <BinsRow
          plinkoEngine={game!.plinkoEngine!}
          rowCount={game!.rowCount}
          riskLevel={game!.riskLevel}
          winRecords={game?.winRecords || []}
        />
      </div>
      <div className='absolute right-[5%] top-1/2 -translate-y-1/2'>
        <LastWins winRecords={game?.winRecords || []} />
      </div>
    </div>
  );
};

export default PlinkoGame;
