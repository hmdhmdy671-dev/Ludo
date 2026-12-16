import { useEffect, useState } from 'react';

const FACE_ROT: Record<number, [number, number]> = {
  1: [0, 0],
  2: [90, 0],
  3: [0, -90],
  4: [0, 90],
  5: [-90, 0],
  6: [0, 180],
};

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

interface DiceProps {
  value: number;
  rolling: boolean;
  onRoll: () => void;
  disabled: boolean;
  accent: string;
}

export default function Dice({ value, rolling, onRoll, disabled, accent }: DiceProps) {
  const [spin, setSpin] = useState(0);
  const size = 72;

  useEffect(() => {
    if (!rolling) return;
    const iv = setInterval(() => setSpin(s => s + 143), 70);
    return () => clearInterval(iv);
  }, [rolling]);

  const [fx, fy] = FACE_ROT[value];
  const transform = rolling
    ? `rotateX(${spin}deg) rotateY(${spin * 0.7 + 40}deg)`
    : `rotateX(${fx}deg) rotateY(${fy}deg)`;

  const faces = [1, 2, 3, 4, 5, 6];
  const faceTransforms = [
    `translateZ(${size / 2}px)`,
    `rotateX(-90deg) translateZ(${size / 2}px)`,
    `rotateY(90deg) translateZ(${size / 2}px)`,
    `rotateY(-90deg) translateZ(${size / 2}px)`,
    `rotateX(90deg) translateZ(${size / 2}px)`,
    `rotateY(180deg) translateZ(${size / 2}px)`,
  ];

  return (
    <button
      type="button"
      onClick={onRoll}
      disabled={disabled}
      aria-label="ارمي النرد"
      className="relative flex flex-col items-center gap-2 outline-none disabled:opacity-60"
      style={{ perspective: 600 }}
    >
      <span
        className="absolute -inset-4 rounded-full opacity-40 blur-xl"
        style={{ background: accent }}
      />
      <span
        className="relative block transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.9,0.3,1)]"
        style={{
          width: size,
          height: size,
          transformStyle: 'preserve-3d',
          transform,
        }}
      >
        {faces.map((f, i) => (
          <span
            key={f}
            className="absolute inset-0 grid grid-cols-3 grid-rows-3 rounded-xl bg-white border border-slate-200 p-[14%] shadow-[inset_0_0_10px_rgba(0,0,0,0.08)]"
            style={{ transform: faceTransforms[i], backfaceVisibility: 'hidden' }}
          >
            {Array.from({ length: 9 }).map((_, k) => (
              <span key={k} className="flex items-center justify-center">
                {PIPS[f].includes(k) && (
                  <span className="block w-[70%] aspect-square rounded-full bg-slate-800" />
                )}
              </span>
            ))}
          </span>
        ))}
      </span>
    </button>
  );
}
