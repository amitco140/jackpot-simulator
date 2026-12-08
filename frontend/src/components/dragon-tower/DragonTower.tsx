import { twMerge } from 'tailwind-merge';

type Cell = 'Empty' | 'Egg' | 'Skull';

export default function DragonTower({
  board,
  cols,
  onClick,
  difficulty,
  multipliers,
}: {
  board: Cell[][];
  cols: number;
  onClick: (row: number, col: number) => void;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT' | 'MASTER' | 'MULTIPLIER';
  multipliers: {
    [key: string]: number[];
  };
}) {
  return (
    <div
      className={`grid gap-2 pb-5 ${
        cols === 4
          ? 'grid-cols-4'
          : cols === 3
            ? 'grid-cols-3'
            : cols === 2
              ? 'grid-cols-2'
              : 'grid-cols-5'
      }`}
    >
      {Array.from({
        length: (difficulty === 'MULTIPLIER' ? 10 : 9) * cols,
      }).map((_, index) => (
        <button
          key={index}
          className={twMerge(
            `flex ${cols === 4 ? 'h-12 w-20' : 'h-12 w-28'} cursor-pointer items-center justify-center rounded border border-gray-400 bg-slate-800 hover:brightness-150 md:h-12 md:w-32`,
            difficulty !== 'MULTIPLIER' &&
              board[Math.floor(index / cols)][index % cols] === 'Skull' &&
              'border-4 border-rose-700 bg-rose-800',
            difficulty !== 'MULTIPLIER' &&
              board[Math.floor(index / cols)][index % cols] !== 'Empty' &&
              'pointer-events-none',
            difficulty !== 'MULTIPLIER' &&
              board[Math.floor(index / cols)].some(
                (cell) => cell !== 'Empty',
              ) &&
              'pointer-events-none',
            // Check if the row bellow is empty, if its empty, disable the button
            difficulty !== 'MULTIPLIER' &&
              Math.floor(index / cols) + 1 < 9 &&
              board[Math.floor(index / cols) + 1].every(
                (cell) => cell === 'Empty',
              ) &&
              'pointer-events-none',
          )}
          disabled={
            difficulty !== 'MULTIPLIER' &&
            board[Math.floor(index / cols)].some((cell) => cell !== 'Empty')
          }
          onClick={() => onClick(Math.floor(index / cols), index % cols)}
        >
          {difficulty === 'MULTIPLIER' ? (
            // Render the multipliers
            <div>
              {
                // If it's the first row, render the difficulty
                // Else render the multiplier
                Math.floor(index / cols) === 0 ? (
                  <span className='text-lg font-bold text-red-400'>
                    {
                      ['EASY', 'MEDIUM', 'HARD', 'EXPERT', 'MASTER'][
                        index % cols
                      ]
                    }
                  </span>
                ) : (
                  <span className='font-bold text-white'>
                    x
                    {
                      // Remove the first eleme
                      multipliers[
                        ['EASY', 'MEDIUM', 'HARD', 'EXPERT', 'MASTER'][
                          index % cols
                        ]
                      ][10 - Math.floor(index / cols)]
                    }
                  </span>
                )
              }
            </div>
          ) : (
            {
              Egg: (
                <img
                  src={`/assets/dragon/egg-${difficulty.toLocaleLowerCase()}.svg`}
                  alt='Egg'
                  className='h-14 w-14'
                />
              ),
              Skull: (
                <img
                  src={`/assets/dragon/skull-${difficulty.toLowerCase()}.svg`}
                  alt='Skull'
                  className='h-14 w-14'
                />
              ),
              Empty: null,
            }[board[Math.floor(index / cols)][index % cols]]
          )}
        </button>
      ))}
    </div>
  );
}
