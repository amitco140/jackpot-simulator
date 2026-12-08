import React, { useMemo } from 'react';
import { binColorsByRowCount } from './constants';

// Define props for the LastWins component
interface LastWinsProps {
  winCount?: number;
  winRecords: {
    binIndex: number;
    rowCount: 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16;
    payout: { multiplier: number };
  }[]; // Adjust based on your store setup
}

const LastWins: React.FC<LastWinsProps> = ({ winCount = 4, winRecords }) => {
  // Compute last wins based on winCount
  const lastWins = useMemo(() => {
    return winRecords.slice(-winCount).reverse();
  }, [winRecords, winCount]);

  return (
    <div
      className='flex w-[clamp(1.5rem,0.893rem+2.857vw,2rem)] flex-col overflow-hidden rounded-sm text-[clamp(8px,5.568px+0.714vw,10px)] md:rounded-md lg:w-12 lg:text-sm'
      style={{ aspectRatio: `1 / ${winCount}` }}
    >
      {lastWins.map(
        (
          {
            binIndex,
            rowCount,
            payout: { multiplier },
          }: {
            binIndex: number;
            rowCount: 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16;
            payout: { multiplier: number };
          },
          idx,
        ) => (
          <div
            key={idx}
            className='flex aspect-square items-center justify-center font-bold text-gray-950'
            style={{
              backgroundColor:
                binColorsByRowCount[rowCount]?.background[binIndex] ||
                'transparent',
            }}
          >
            {multiplier}
            {multiplier < 100 ? '×' : ''}
          </div>
        ),
      )}
    </div>
  );
};

export default LastWins;
