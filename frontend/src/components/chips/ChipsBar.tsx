import { Chip } from './Chip';

const chips = [
  1, 5, 10, 25, 50, 100, 250, 500, 1000, 2000, 3000, 4000, 5000, 10000, 50000,
  100000,
  // 1, 5, 10, 25, 50, 100, 500,
];

export default function ChipsBar({
  selected,
  setSelected,
  balance,
}: {
  selected: number;
  setSelected: (value: number) => void;
  balance: number;
}) {
  return (
    <div className='flex justify-center gap-2 rounded-xl bg-slate-800 p-3'>
      {chips.map((chip, index) => (
        <Chip
          key={index}
          value={chip}
          width='70px'
          className={`cursor-pointer ${
            selected === chip ? 'rounded-xl ring ring-green-500' : ''
          } ${balance < chip ? 'cursor-not-allowed opacity-50' : ''}`}
          onClick={() => balance >= chip && setSelected(chip)}
          disabled={balance < chip}
        />
      ))}
    </div>
  );
}
