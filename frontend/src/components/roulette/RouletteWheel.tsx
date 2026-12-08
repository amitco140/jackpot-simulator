import { useEffect, useRef } from 'react';

const cards: { value: string; color: string }[] = [
  { value: '0', color: 'green' },
  { value: '32', color: 'red' },
  { value: '15', color: 'black' },
  { value: '19', color: 'red' },
  { value: '4', color: 'black' },
  { value: '21', color: 'red' },
  { value: '2', color: 'black' },
  { value: '25', color: 'red' },
  { value: '17', color: 'black' },
  { value: '34', color: 'red' },
  { value: '6', color: 'black' },
  { value: '27', color: 'red' },
  { value: '13', color: 'black' },
  { value: '36', color: 'red' },
  { value: '11', color: 'black' },
  { value: '30', color: 'red' },
  { value: '8', color: 'black' },
  { value: '23', color: 'red' },
  { value: '10', color: 'black' },
  { value: '5', color: 'red' },
  { value: '24', color: 'black' },
  { value: '16', color: 'red' },
  { value: '33', color: 'black' },
  { value: '1', color: 'red' },
  { value: '20', color: 'black' },
  { value: '14', color: 'red' },
  { value: '31', color: 'black' },
  { value: '9', color: 'red' },
  { value: '22', color: 'black' },
  { value: '18', color: 'red' },
  { value: '29', color: 'black' },
  { value: '7', color: 'red' },
  { value: '28', color: 'black' },
  { value: '12', color: 'red' },
  { value: '35', color: 'black' },
  { value: '3', color: 'red' },
  { value: '26', color: 'black' },
];

export function RouletteWheel({ roll }: { roll: number }) {
  const wheelRef = useRef<HTMLDivElement>(null);

  const spinWheel = (roll: number) => {
    const $wheel = wheelRef.current;

    if (!$wheel) return;

    const order = cards.map((card) => parseInt(card.value));
    const position = order.indexOf(roll);

    // Determine position where to land
    const rows = 12;
    const card = 75 + 3 * 2; // Assuming 75 is the width of the card
    const landingPosition = rows * 15 * card + (position - 13) * card;

    const object = {
      x: Math.floor(Math.random() * 50) / 100,
      y: Math.floor(Math.random() * 20) / 100,
    };

    $wheel.style.transitionTimingFunction = `cubic-bezier(0, ${object.x}, ${object.y}, 1)`;
    $wheel.style.transitionDuration = '6s';
    $wheel.style.transform = `translate3d(-${landingPosition}px, 0px, 0px)`;

    setTimeout(() => {
      $wheel.style.transitionTimingFunction = '';
      $wheel.style.transitionDuration = '';

      const resetTo = -(position * card) - 19 * card;
      $wheel.style.transform = `translate3d(${resetTo}px, 0px, 0px)`;
    }, 6000); // 6 seconds
  };

  // Effect to run when the roll changes
  useEffect(() => {
    if (roll !== null) {
      spinWheel(roll);
    }
  }, [roll]);

  return (
    // Wrapper
    <div className='relative m-0 mx-auto flex w-full justify-center overflow-hidden'>
      {/* Selector */}
      <div className='absolute left-1/2 z-20 h-full w-[3px] -translate-x-1/2 transform bg-gray-500'></div>
      <div className='flex' ref={wheelRef}>
        {Array.from({ length: 29 }).map((_, index) => (
          <div className='flex' key={index}>
            {cards.map((card, index2) => (
              <div
                key={index * 29 + index2}
                className={`${
                  card.color === 'red'
                    ? 'bg-[#F95146]'
                    : card.color === 'black'
                      ? 'bg-[#2D3035]'
                      : 'bg-[#00C74D]'
                } m-[3px] flex h-[75px] w-[75px] select-none items-center justify-center rounded-lg border-b-2 border-b-black/20 text-[1.5em] text-white`}
              >
                {card.value}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
