type Value =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K'
  | 'Hidden';
type Suit = 'Clubs' | 'Diamonds' | 'Hearts' | 'Spades';

interface CardProps {
  value: Value;
  suit: Suit;
}

export type CardType = {
  value: Value;
  suit: Suit;
};

const suits: Record<Suit, string> = {
  Clubs: '♣',
  Diamonds: '♦',
  Hearts: '♥',
  Spades: '♠',
};

export function Card({ value, suit }: CardProps) {
  if (value === 'Hidden') {
    return (
      <div className='m-2 h-32 w-20 rounded-lg border-4 border-white bg-red-500 md:h-48 md:w-32'></div>
    );
  }

  return (
    <div
      className={`h-32 w-20 rounded-lg bg-white p-4 md:h-48 md:w-32 ${
        suit === 'Diamonds' || suit === 'Hearts' ? 'text-red-500' : 'text-black'
      } animate-card-spin select-none font-space font-bold`}
      style={{
        // rotate y 180deg
        transform: `rotateY(180deg)`,
      }}
    >
      <div
        className='flex flex-col items-center text-center'
        style={{
          // rotate y 180deg
          transform: `rotateY(180deg)`,
        }}
      >
        <span className='text-5xl md:text-6xl'>{value}</span>
        <span className='mt-[5px] text-5xl leading-none md:mt-[-10px] md:text-9xl'>
          {suits[suit]}
        </span>
      </div>
    </div>
  );
}
