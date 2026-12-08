import React, { useEffect, useRef, useState } from 'react';
import { binColorsByRowCount, binPayouts } from './constants';
import { RiskLevel, RowCount, WinRecord } from './types';
import PlinkoEngine from './PlinkoEngine';

type Props = {
  plinkoEngine: PlinkoEngine;
  rowCount: RowCount;
  riskLevel: RiskLevel;
  winRecords: WinRecord[];
};

export default function BinsRow({
  plinkoEngine,
  rowCount,
  riskLevel,
  winRecords,
}: Props) {
  const [animations, setAnimations] = useState<Animation[]>([]);
  const binsRef = useRef<HTMLDivElement[]>([]);

  // Track last win's bin index to trigger animation
  useEffect(() => {
    if (winRecords.length) {
      const lastWinBinIndex = winRecords[winRecords.length - 1].binIndex;
      playAnimation(lastWinBinIndex);
    }
  }, [winRecords]);

  // Initialize animations when components mount
  useEffect(() => {
    if (binsRef.current.length) {
      const newAnimations = binsRef.current.map((node) =>
        node.animate(
          [
            { transform: 'translateY(0)' },
            { transform: 'translateY(30%)' },
            { transform: 'translateY(0)' },
          ],
          {
            duration: 300,
            easing: 'cubic-bezier(0.18, 0.89, 0.32, 1.28)',
          },
        ),
      );
      newAnimations.forEach((animation) => animation.pause());
      setAnimations(newAnimations);
    }
  }, [binsRef.current, rowCount, binsRef.current.length]);

  const playAnimation = (binIndex: number) => {
    const animation = animations[binIndex];
    if (animation) {
      // animation.cancel(); // Reset for Safari compatibility
      animation.play();
    }
  };

  // Responsive width and font-size clamping, similar to the Svelte version
  const binsWidthPercentage = plinkoEngine?.binsWidthPercentage ?? 0;

  const currentBinPayouts = binPayouts[rowCount][riskLevel];

  return (
    <div className='flex h-[clamp(10px,0.352px+2.609vw,16px)] w-full justify-center lg:h-7'>
      {plinkoEngine && (
        <div
          className='flex gap-[1%]'
          style={{ width: `${binsWidthPercentage * 100}%` }}
        >
          {currentBinPayouts.map((payout: number, binIndex: number) => (
            <div
              key={binIndex}
              ref={(el) => (binsRef.current[binIndex] = el!)}
              className='flex min-w-0 flex-1 items-center justify-center rounded-sm text-[clamp(6px,2.784px+0.87vw,8px)] font-bold text-gray-950 shadow-[0_2px_var(--shadow-color)] lg:rounded-md lg:text-[clamp(10px,-16.944px+2.632vw,12px)] lg:shadow-[0_3px_var(--shadow-color)]'
              style={
                {
                  backgroundColor:
                    binColorsByRowCount[
                      rowCount as keyof typeof binColorsByRowCount
                    ]?.background[binIndex] || 'transparent',
                  '--shadow-color':
                    binColorsByRowCount[
                      rowCount as keyof typeof binColorsByRowCount
                    ]?.shadow[binIndex] || 'rgba(0,0,0,0.2)',
                } as React.CSSProperties
              }
            >
              {payout}
              {payout < 100 ? '×' : ''}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
