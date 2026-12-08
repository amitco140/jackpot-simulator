import { twMerge } from 'tailwind-merge';

interface MinesGridProps {
  board: (0 | 1 | null)[]; // null = hidden, 0 = safe (diamond), 1 = mine (bomb)
  revealed: boolean[];
  onTileClick: (index: number) => void;
  gameActive: boolean;
  lost: boolean;
  finished: boolean;
}

export default function MinesGrid({
  board,
  revealed,
  onTileClick,
  gameActive,
  lost,
  finished
}: MinesGridProps) {
  return (
    <div className="grid grid-cols-5 gap-3 max-w-[600px] w-full aspect-square p-4 bg-slate-900/50 rounded-xl shadow-2xl">
      {Array.from({ length: 25 }).map((_, index) => {
        const isRevealed = revealed[index];
        const tileValue = board[index];
        const isMine = tileValue === 1;
        
        return (
          <button
            key={index}
            disabled={!gameActive || isRevealed || finished}
            onClick={() => onTileClick(index)}
            className={twMerge(
              "relative aspect-square rounded-lg border-2 border-slate-700 bg-slate-800 transition-all duration-300 transform active:scale-95",
              gameActive && !isRevealed && !finished && "hover:bg-slate-700 hover:border-slate-500 cursor-pointer",
              isRevealed && isMine && "bg-rose-900/40 border-rose-500",
              isRevealed && !isMine && "bg-emerald-900/40 border-emerald-500",
              !isRevealed && (lost || finished) && "opacity-50 grayscale-[0.5]"
            )}
          >
            {isRevealed && (
              <div className="absolute inset-0 flex items-center justify-center p-2 animate-in zoom-in duration-300">
                <img
                  src={isMine ? "/assets/bomb.svg" : "/assets/diamond.svg"}
                  alt={isMine ? "Bomb" : "Diamond"}
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            
            {/* Show hidden mines/diamonds after game ends */}
            {!isRevealed && (lost || finished) && tileValue !== null && (
              <div className="absolute inset-0 flex items-center justify-center p-2 opacity-40">
                <img
                   src={tileValue === 1 ? "/assets/bomb.svg" : "/assets/diamond.svg"}
                   alt={tileValue === 1 ? "Bomb" : "Diamond"}
                   className="w-full h-full object-contain grayscale"
                />
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
