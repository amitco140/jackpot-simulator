import { twMerge } from 'tailwind-merge';

// The default image is gold colored

const filters: {
  [key: number]: string;
} = {
  5: 'hue-rotate-[310deg]',
  10: 'hue-rotate-[30deg]',
  25: 'grayscale brightness-50',
  50: 'hue-rotate-[200deg]',
  250: 'hue-rotate-180',
  500: 'hue-rotate-[320deg]',
  1000: 'sepia hue-rotate-[30deg]',
  2000: 'invert brightness-50',
  3000: 'hue-rotate-[200deg] invert',
  4000: 'hue-rotate-[300deg]',
  5000: 'hue-rotate-[114deg] invert',
  10_000: 'hue-rotate-[120deg]',
};

export function Chip({
  value,
  width = '50px',
  className,
  ...props
}: {
  value: number;
  width?: string;
  className?: string;
} & React.HTMLProps<HTMLDivElement>) {
  // Calculate the font-size based on the chip width and the length of the value + '$'
  const calculatedFontSize = parseInt(width) / value.toString().length;

  const maxFontSize = 20;

  return (
    <div
      className={twMerge('relative inline-block select-none', className)}
      {...props}
      style={{ width }}
    >
      <img
        src='/assets/chip.svg'
        alt={`Chip ${value}$`}
        width={width}
        className={filters[value]}
      />
      <div
        className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transform select-none font-bold text-white'
        style={{ fontSize: Math.min(calculatedFontSize, maxFontSize) }}
      >
        ${formatNumber(value)}
      </div>
    </div>
  );
}

function formatNumber(num: number) {
  return new Intl.NumberFormat('en', { notation: 'compact' }).format(num);
}
