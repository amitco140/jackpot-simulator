import React from 'react';

interface GameInstructionsProps {
  game: 'crash' | 'blackjack' | 'dragon-tower' | 'plinko' | 'roulette' | 'mines';
}

const instructions = {
  crash: [
    'Place a bet before the round starts.',
    'Watch the multiplier increase.',
    'Cash out before the graph crashes!',
    'If you cash out in time, you win your bet multiplied by the current number.',
    'If the graph crashes before you cash out, you lose your bet.',
  ],
  blackjack: [
    'Place a bet to start.',
    'Try to get closer to 21 than the dealer without going over.',
    'Hit to take another card, Stand to keep your current hand.',
    'Face cards are worth 10, Aces are 1 or 11.',
    'Blackjack pays 3:2.',
  ],
  'dragon-tower': [
    'Choose a difficulty level.',
    'Reveal eggs to climb the tower.',
    'Avoid the dragon to keep winning.',
    'Cash out at any time or reach the top for the jackpot!',
  ],
  plinko: [
    'Choose a bet amount and risk level.',
    'Drop a ball from the top of the pyramid.',
    'Watch it bounce into a multiplier slot at the bottom.',
    'Higher risk levels have higher potential payouts but harder odds.',
  ],
  roulette: [
    'Place bets on numbers, colors, or ranges.',
    'The wheel spins and a ball lands on a number.',
    'If your bet covers the winning number, you win!',
    'Green (0) loses for standard color/even-odd bets.',
  ],
  mines: [
    'Choose how many mines to place on the 5x5 grid.',
    'Click tiles to reveal diamonds.',
    'Each diamond increases your multiplier.',
    'Avoid the bombs! If you hit one, you lose your bet.',
    'Cash out at any time to secure your winnings.',
  ],
};

export const GameInstructions: React.FC<GameInstructionsProps> = ({ game }) => {
  return (
    <div className='mx-auto mt-12 w-full max-w-4xl rounded-xl border border-slate-700 bg-slate-800 p-6'>
      <h3 className='mb-4 text-xl font-bold text-white'>How to Play</h3>
      <ul className='list-inside list-disc space-y-2 text-gray-400'>
        {instructions[game].map((step, index) => (
          <li key={index}>{step}</li>
        ))}
      </ul>
    </div>
  );
};
