import { ChevronRight, Star } from 'lucide-react';
import { CELL_PCT, PLAYERS, SAFE_CELLS, TRACK } from '@/lib/constants';
import { tokenCoords } from '@/lib/gameLogic';

interface BoardProps {
  tokens: number[][];
  movable: number[];
  current: number;
  canChoose: boolean;
  onTapToken: (t: number) => void;
}

const QUAD_AREA = ['10 / 1 / 16 / 7', '1 / 1 / 7 / 7', '1 / 10 / 7 / 16', '10 / 10 / 16 / 16'];
const TRIANGLE = [
  'polygon(0% 100%, 100% 100%, 50% 50%)',
  'polygon(0% 0%, 0% 100%, 50% 50%)',
  'polygon(0% 0%, 100% 0%, 50% 50%)',
  'polygon(100% 0%, 100% 100%, 50% 50%)',
];
const ARROW_ROT = [90, 0, 90, 180];
const TRIANGLE_INDEX = [3, 1, 2, 0];

function Pip({ filled }: { filled: boolean }) {
  return (
    <span
      className={`block rounded-full ${filled ? 'bg-slate-800' : 'bg-transparent'}`}
      style={{ width: '55%', height: '55%' }}
    />
  );
}

export default function Board({ tokens, movable, current, canChoose, onTapToken }: BoardProps) {
  const grouped = new Map<string, { p: number; t: number; r: number; c: number }[]>();
  PLAYERS.forEach((P, p) =>
    tokens[p].forEach((pos, t) => {
      const [r, c] = tokenCoords(p, t, pos);
      const key = `${r},${c}`;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push({ p, t, r, c });
    })
  );

  return (
    <div
      dir="ltr"
      className="relative w-full max-w-[560px] mx-auto aspect-square rounded-2xl overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.45)] ring-4 ring-amber-200/60"
      style={{ background: '#fdf8ee' }}
    >
      <div
        className="absolute inset-0 grid"
        style={{ gridTemplateRows: 'repeat(15,1fr)', gridTemplateColumns: 'repeat(15,1fr)' }}
      >
        {/* Bases */}
        {PLAYERS.map((P, i) => (
          <div
            key={`base-${P.id}`}
            className="relative flex items-center justify-center p-[7%]"
            style={{ gridArea: QUAD_AREA[i], background: P.hex }}
          >
            <div className="w-full h-full bg-white/95 rounded-2xl shadow-inner grid grid-cols-2 grid-rows-2 place-items-center p-[12%]">
              {P.baseSlots.map((slot, k) => (
                <span
                  key={k}
                  className="w-[78%] aspect-square rounded-full"
                  style={{ background: P.light, border: `3px solid ${P.hex}` }}
                />
              ))}
            </div>
            <span
              dir="rtl"
              className="absolute bottom-[4%] left-1/2 -translate-x-1/2 text-white font-extrabold text-[11px] sm:text-sm drop-shadow"
              style={{ textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}
            >
              {P.name}
            </span>
          </div>
        ))}

        {/* Main track cells */}
        {TRACK.map(([r, c], i) => {
          const startP = PLAYERS.findIndex(P => P.startCell === i);
          const entryP = PLAYERS.findIndex(P => (P.startCell + 50) % 52 === i);
          let bg = '#ffffff';
          if (startP >= 0) bg = PLAYERS[startP].hex;
          else if (entryP >= 0) bg = PLAYERS[entryP].light;
          return (
            <div
              key={`cell-${i}`}
              className="flex items-center justify-center border border-slate-400/40"
              style={{ gridRow: r + 1, gridColumn: c + 1, background: bg }}
            >
              {startP >= 0 && <Star size={14} className="text-white drop-shadow" fill="currentColor" />}
              {startP < 0 && entryP < 0 && SAFE_CELLS.has(i) && (
                <Star size={12} className="text-amber-400" fill="currentColor" />
              )}
              {entryP >= 0 && (
                <ChevronRight
                  size={14}
                  className="drop-shadow"
                  style={{
                    transform: `rotate(${ARROW_ROT[entryP]}deg)`,
                    color: PLAYERS[entryP].dark,
                  }}
                />
              )}
            </div>
          );
        })}

        {/* Home columns */}
        {PLAYERS.map(P =>
          P.homePath.map(([r, c], k) => (
            <div
              key={`home-${P.id}-${k}`}
              className="border"
              style={{
                gridRow: r + 1,
                gridColumn: c + 1,
                background: P.light,
                borderColor: `${P.hex}66`,
              }}
            />
          ))
        )}

        {/* Center home triangles */}
        <div className="relative" style={{ gridArea: '7 / 7 / 10 / 10' }}>
          {PLAYERS.map((P, i) => (
            <div
              key={`tri-${P.id}`}
              className="absolute inset-0"
              style={{ background: P.hex, clipPath: TRIANGLE[TRIANGLE_INDEX[i]] }}
            />
          ))}
        </div>
      </div>

      {/* Tokens */}
      {Array.from(grouped.values())
        .flat()
        .map(({ p, t, r, c }, idx) => {
          const key = `${r},${c}`;
          const group = grouped.get(key)!;
          const gi = group.findIndex(g => g.p === p && g.t === t);
          const stackOffset = group.length > 1 ? (gi - (group.length - 1) / 2) * 0.18 : 0;
          const scale = group.length > 1 ? 0.72 : 1;
          const P = PLAYERS[p];
          const isMovable = canChoose && p === current && movable.includes(t);
          return (
            <button
              key={`tok-${p}-${t}-${idx}`}
              type="button"
              disabled={!isMovable}
              onClick={() => onTapToken(t)}
              aria-label={P.name}
              className={`absolute flex items-center justify-center transition-[left,top] duration-300 ease-out ${
                isMovable ? 'animate-token-bounce cursor-pointer' : ''
              }`}
              style={{
                width: `${CELL_PCT}%`,
                height: `${CELL_PCT}%`,
                left: `${(c + stackOffset) * CELL_PCT}%`,
                top: `${(r + stackOffset * 0.4) * CELL_PCT}%`,
                zIndex: isMovable ? 40 : 20 + Math.round(r),
              }}
            >
              <span
                className="relative block rounded-full"
                style={{
                  width: '78%',
                  height: '78%',
                  transform: `scale(${isMovable ? scale * 1.12 : scale})`,
                  background: `radial-gradient(circle at 32% 28%, #ffffff 0%, ${P.light} 28%, ${P.hex} 62%, ${P.dark} 100%)`,
                  border: '2.5px solid rgba(255,255,255,0.95)',
                  boxShadow: isMovable
                    ? `0 0 0 3px rgba(255,255,255,0.9), 0 0 14px 4px ${P.hex}, 0 3px 6px rgba(0,0,0,0.4)`
                    : '0 3px 5px rgba(0,0,0,0.4)',
                }}
              >
                {isMovable && (
                  <span
                    className="absolute inset-[-7px] rounded-full animate-ping opacity-60"
                    style={{ border: `2.5px solid ${P.hex}` }}
                  />
                )}
              </span>
            </button>
          );
        })}
    </div>
  );
}
