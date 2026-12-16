import { useMemo } from 'react';

const COLORS = ['#e23b3b', '#f2b417', '#2fa24a', '#2a7de1', '#ffffff', '#f97316', '#ec4899'];

interface Piece {
  left: number;
  delay: number;
  dur: number;
  size: number;
  color: string;
  drift: number;
  rot: number;
  round: boolean;
}

export default function Confetti({ count = 140 }: { count?: number }) {
  const pieces = useMemo<Piece[]>(
    () =>
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        delay: Math.random() * 2.5,
        dur: 2.8 + Math.random() * 2.6,
        size: 7 + Math.random() * 9,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        drift: (Math.random() - 0.5) * 160,
        rot: Math.random() * 720 - 360,
        round: Math.random() > 0.6,
      })),
    [count]
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute top-[-6%] animate-confetti-fall"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * (p.round ? 1 : 1.6),
            background: p.color,
            borderRadius: p.round ? '50%' : 2,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            ['--confetti-drift' as string]: `${p.drift}px`,
            ['--confetti-rot' as string]: `${p.rot}deg`,
          }}
        />
      ))}
    </div>
  );
}
