import { useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Chip } from '../chips/Chip';
import { FaUndo } from 'react-icons/fa';
import { useUser } from '../../contexts/UserContext';

const numbers = [
  { value: 0, color: 'row-3 green' },
  { value: 3, color: 'red' },
  { value: 6, color: 'black' },
  { value: 9, color: 'red' },
  { value: 12, color: 'red' },
  { value: 15, color: 'black' },
  { value: 18, color: 'red' },
  { value: 21, color: 'red' },
  { value: 24, color: 'black' },
  { value: 27, color: 'red' },
  { value: 30, color: 'red' },
  { value: 33, color: 'black' },
  { value: 36, color: 'red' },
  { value: '1st', color: 'transparent' },
  { value: 2, color: 'black' },
  { value: 5, color: 'red' },
  { value: 8, color: 'black' },
  { value: 11, color: 'black' },
  { value: 14, color: 'red' },
  { value: 17, color: 'black' },
  { value: 20, color: 'black' },
  { value: 23, color: 'red' },
  { value: 26, color: 'black' },
  { value: 29, color: 'black' },
  { value: 32, color: 'red' },
  { value: 35, color: 'black' },
  { value: '2nd', color: 'transparent' },
  { value: 1, color: 'red' },
  { value: 4, color: 'black' },
  { value: 7, color: 'red' },
  { value: 10, color: 'black' },
  { value: 13, color: 'black' },
  { value: 16, color: 'red' },
  { value: 19, color: 'red' },
  { value: 22, color: 'black' },
  { value: 25, color: 'red' },
  { value: 28, color: 'black' },
  { value: 31, color: 'black' },
  { value: 34, color: 'red' },
  { value: '3rd', color: 'transparent' },
  { empty: true },
  { value: '1 to 12', color: 'transparent col-span-4' },
  { value: '13 to 24', color: 'transparent col-span-4' },
  { value: '25 to 36', color: 'transparent col-span-4' },
  { empty: true },
  { empty: true },
  { value: '1 to 18', color: 'transparent col-span-2' },
  { value: 'Even', color: 'transparent col-span-2' },
  { value: 'Red', color: 'red col-span-2' },
  { value: 'Black', color: 'black col-span-2' },
  { value: 'Odd', color: 'transparent col-span-2' },
  { value: '19 to 36', color: 'transparent col-span-2' },
];

function RouletteTable({
  betAmount,
  bets,
  setBets,
  tempBalance,
  setTempBalance,
  enabled,
}: {
  betAmount: number;
  bets: { [key: string]: number };
  setBets: React.Dispatch<React.SetStateAction<{ [key: string]: number }>>;
  tempBalance: number;
  setTempBalance: React.Dispatch<React.SetStateAction<number>>;
  enabled: boolean;
}) {
  const [hover, setHover] = useState<any[]>([]);

  const { user } = useUser();

  // Handle hover effect
  const handleHover = (value: string | number) => {
    if (typeof value === 'number') {
      setHover([value]);
      return;
    }

    if (value === 'Red') {
      setHover(
        numbers
          .filter((number) => number.color?.includes('red'))
          .map((number) => number.value),
      );
      return;
    }

    if (value === 'Black') {
      setHover(
        numbers
          .filter((number) => number.color?.includes('black'))
          .map((number) => number.value),
      );
      return;
    }

    if (value === 'Even') {
      setHover([
        'Even',
        ...numbers
          .filter(
            (number) =>
              typeof number.value === 'number' &&
              number.value % 2 === 0 &&
              number.value !== 0,
          )
          .map((number) => number.value),
      ]);
      return;
    }

    if (value === 'Odd') {
      setHover([
        'Odd',
        ...numbers
          .filter(
            (number) =>
              typeof number.value === 'number' &&
              number.value % 2 !== 0 &&
              number.value !== 0,
          )
          .map((number) => number.value),
      ]);
      return;
    }

    if (value.includes('to')) {
      const [start, end] = value.split(' to ').map(Number);
      setHover([
        value,
        ...numbers
          .filter(
            (number) =>
              typeof number.value === 'number' &&
              number.value >= start &&
              number.value <= end,
          )
          .map((number) => number.value),
      ]);
      return;
    }

    // 1st - 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36
    if (value === '1st') {
      setHover([
        '1st',
        ...numbers
          .filter(
            (number) =>
              typeof number.value === 'number' &&
              number.value % 3 === 0 &&
              number.value !== 0,
          )
          .map((number) => number.value),
      ]);
      return;
    }

    // 2nd - 2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35
    if (value === '2nd') {
      setHover([
        '2nd',
        ...numbers
          .filter(
            (number) =>
              typeof number.value === 'number' &&
              number.value % 3 === 2 &&
              number.value !== 0,
          )
          .map((number) => number.value),
      ]);
      return;
    }

    // 3rd - 1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34
    if (value === '3rd') {
      setHover([
        '3rd',
        ...numbers
          .filter(
            (number) =>
              typeof number.value === 'number' &&
              number.value % 3 === 1 &&
              number.value !== 0,
          )
          .map((number) => number.value),
      ]);
      return;
    }
  };

  useEffect(() => {
    console.log(tempBalance);
  }, [tempBalance]);

  // On place bet
  const handleClick = (value: number | string) => {
    if (!enabled) return;

    // Bet already exists
    if (bets[value]) {
      setBets((prev) => {
        const newBets = { ...prev };
        // Remove the bet if it's the same amount
        if (betAmount === newBets[value]) {
          delete newBets[value];
          return newBets;
        }

        // Check if the user has enough balance to place the bet (includes the old bet)
        if (tempBalance + newBets[value] < betAmount) return newBets;

        // Else, replace the bet with the new amount
        return { ...newBets, [value]: betAmount };
      });
    } else {
      if (tempBalance < betAmount) return;
      setBets((prev) => {
        return { ...prev, [value]: betAmount };
      });
    }
  };

  // Update the temp balance when the bets change or the user balance changes
  useEffect(() => {
    const total = Object.values(bets).reduce((acc, curr) => acc + curr, 0);
    setTempBalance(user?.balance! - total);
  }, [bets, user?.balance]);

  return (
    <div>
      <div className='mt-[50px] grid grid-cols-roulette-table grid-rows-roulette-table gap-[3px]'>
        {numbers.map((number, index) =>
          number.empty ? (
            <div key={index}></div>
          ) : (
            <button
              key={index}
              onMouseEnter={() =>
                number.value !== undefined && handleHover(number.value)
              }
              onMouseLeave={() => setHover([])}
              onClick={() =>
                number.value !== undefined && handleClick(number.value)
              }
              className={twMerge(
                `relative m-[3px] box-border flex h-[75px] w-[75px] cursor-pointer select-none items-center justify-center rounded-lg border-none text-[1.5em] text-white`,
                number.color?.includes('red')
                  ? 'bg-[#f95146]'
                  : number.color?.includes('black')
                    ? 'bg-[#2d3035]'
                    : number.color?.includes('green')
                      ? 'bg-[#00c74d]'
                      : 'border-[1px] border-solid border-[#83b4ff] bg-transparent',
                number.color?.includes('row-3')
                  ? 'row-span-3 h-[calc(75px*3+6px)]'
                  : number.color?.includes('col-span-2')
                    ? 'col-span-2 w-[calc(75px*2+3px)]'
                    : number.color?.includes('col-span-4')
                      ? 'col-span-4 w-[calc(75px*4+9px)]'
                      : '',
                hover.includes(number.value) ? 'opacity-50' : '',
              )}
            >
              {Object.keys(bets).includes(String(number.value)) ? (
                <Chip value={bets[number.value!]} width='50px' />
              ) : (
                number.value
              )}
            </button>
          ),
        )}
      </div>
      <div
        className={`flex justify-end ${
          Object.keys(bets).length === 0 || !enabled
            ? 'cursor-not-allowed opacity-50'
            : 'cursor-pointer'
        }`}
        onClick={() => {
          if (!enabled) return;
          if (Object.keys(bets).length === 0) return;
          // setTempBalance((prev) => prev + bets[Object.keys(bets)[0]]);
          setBets((prev) => {
            const newBets = { ...prev };
            delete newBets[Object.keys(bets)[0]];
            return newBets;
          });
        }}
      >
        <FaUndo size={22} />
      </div>
    </div>
  );
}

export default RouletteTable;
