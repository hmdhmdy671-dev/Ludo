import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Crown, RotateCcw, Trophy, Volume2, VolumeX, Dice5 } from 'lucide-react';
import Board from '@/components/Board';
import Dice from '@/components/Dice';
import Confetti from '@/components/Confetti';
import { PLAYERS } from '@/lib/constants';
import { getMovable, globalCell } from '@/lib/gameLogic';
import { setSoundEnabled, sounds } from '@/lib/sounds';
import { useScores } from '@/hooks/useScores';

type Phase = 'roll' | 'rolling' | 'choose' | 'moving' | 'over';

interface LogEntry {
  id: number;
  text: string;
  color: string;
}

const STEP_MS = 160;

export default function Game() {
  const [tokens, setTokens] = useState<number[][]>(() => PLAYERS.map(() => [-1, -1, -1, -1]));
  const [current, setCurrent] = useState(0);
  const [dice, setDice] = useState(1);
  const [phase, setPhase] = useState<Phase>('roll');
  const [sixStreak, setSixStreak] = useState(0);
  const [winner, setWinner] = useState<number | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [sound, setSound] = useState(true);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const logId = useRef(0);
  const { scores, addWin } = useScores();

  useEffect(() => setSoundEnabled(sound), [sound]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    []
  );

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  const pushLog = useCallback((text: string, color: string) => {
    setLog(prev => [{ id: logId.current++, text, color }, ...prev].slice(0, 25));
  }, []);

  const startTurn = useCallback((p: number, streak: number) => {
    setCurrent(p);
    setSixStreak(streak);
    setPhase('roll');
  }, []);

  const finishGame = useCallback(
    (p: number) => {
      setPhase('over');
      setWinner(p);
      sounds.win();
      addWin(PLAYERS[p].name);
    },
    [addWin]
  );

  const endTurn = useCallback(
    (p: number, streak: number, keepTurn: boolean) => {
      if (keepTurn) {
        setSixStreak(streak);
        setPhase('roll');
      } else {
        startTurn((p + 1) % 4, 0);
      }
    },
    [startTurn]
  );

  const movable = useMemo(
    () => (phase === 'choose' ? getMovable(tokens, current, dice) : []),
    [phase, tokens, current, dice]
  );

  const handleToken = useCallback(
    (t: number) => {
      if (phase !== 'choose' || !movable.includes(t)) return;
      setPhase('moving');
      const p = current;
      const steps = dice;
      const streakBefore = sixStreak;
      const from = tokens[p][t];
      const finalPos = from === -1 ? 0 : from + steps;
      const P = PLAYERS[p];

      // Pre-compute the final board including any captures.
      const finalBoard = tokens.map(arr => [...arr]);
      finalBoard[p][t] = finalPos;
      let captured = false;
      if (finalPos >= 0 && finalPos <= 50) {
        const cell = globalCell(p, finalPos)!;
        PLAYERS.forEach((Q, q) => {
          if (q === p) return;
          finalBoard[q].forEach((qp, qt) => {
            if (qp < 0 || qp > 50) return;
            const qCell = globalCell(q, qp);
            if (qCell !== cell) return;
            if (qCell === PLAYERS[q].startCell || qCell === P.startCell) return;
            finalBoard[q][qt] = -1;
            captured = true;
          });
        });
      }

      let pos = from;
      const stepFn = () => {
        pos = pos === -1 ? 0 : pos + 1;
        setTokens(prev => {
          const next = prev.map(arr => [...arr]);
          next[p][t] = pos;
          return next;
        });
        sounds.step();
        if (pos < finalPos) {
          later(stepFn, STEP_MS);
          return;
        }

        // landed — apply captures, then resolve the turn
        if (captured) {
          later(() => setTokens(finalBoard.map(arr => [...arr])), 60);
          sounds.capture();
          pushLog(`${P.name} أكل قطعة! رجعت للقاعدة`, P.hex);
          later(() => endTurn(p, 0, true), 450);
          return;
        }

        if (finalPos === 56) {
          sounds.reachHome();
          pushLog(`${P.name} أوصلت قطعة للبيت!`, P.hex);
          if (finalBoard[p].every(x => x === 56)) {
            later(() => finishGame(p), 450);
          } else {
            later(() => endTurn(p, 0, true), 450);
          }
          return;
        }

        if (from === -1) pushLog(`${P.name} خرجت قطعة للملعب`, P.hex);
        const keep = steps === 6;
        later(() => endTurn(p, keep ? streakBefore + 1 : 0, keep), 450);
      };
      later(stepFn, 120);
    },
    [phase, movable, current, dice, sixStreak, tokens, later, pushLog, endTurn, finishGame]
  );

  const roll = useCallback(() => {
    if (phase !== 'roll') return;
    setPhase('rolling');
    sounds.diceRoll();
    later(() => {
      const v = 1 + Math.floor(Math.random() * 6);
      setDice(v);
      if (v === 6) sounds.six();

      if (v === 6 && sixStreak >= 2) {
        pushLog(`${PLAYERS[current].name} رميت 6 ثلاث مرات، ضاعت الدورة!`, '#94a3b8');
        later(() => startTurn((current + 1) % 4, 0), 800);
        return;
      }

      later(() => {
        const m = getMovable(tokens, current, v);
        if (m.length === 0) {
          pushLog(`${PLAYERS[current].name} لا توجد حركة متاحة`, '#94a3b8');
          setPhase('moving');
          later(() => endTurn(current, v === 6 ? sixStreak + 1 : 0, v === 6), 400);
        } else {
          setPhase('choose');
        }
      }, 600);
    }, 1000);
  }, [phase, sixStreak, current, tokens, later, pushLog, endTurn, startTurn]);

  const newGame = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setTokens(PLAYERS.map(() => [-1, -1, -1, -1]));
    setCurrent(0);
    setDice(1);
    setSixStreak(0);
    setWinner(null);
    setLog([]);
    setPhase('roll');
  }, []);

  const P = PLAYERS[current];

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[radial-gradient(ellipse_at_top,#1e3a5f_0%,#0f172a_60%)] text-white flex flex-col"
    >
      <header className="flex items-center justify-between px-4 pt-4 pb-2">
        <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2">
          <Dice5 className="text-amber-300" />
          لعبة ليدو
        </h1>
        <button
          type="button"
          onClick={() => setSound(s => !s)}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
          aria-label="تشغيل/إيقاف الصوت"
        >
          {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      </header>

      <div className="px-4">
        <div
          className="rounded-2xl px-4 py-3 flex items-center justify-center gap-3 shadow-lg transition-colors duration-300"
          style={{ background: `linear-gradient(135deg, ${P.hex}, ${P.dark})` }}
        >
          {phase === 'over' && winner !== null ? (
            <span className="text-2xl sm:text-3xl font-black flex items-center gap-2">
              <Trophy className="text-amber-200" />
              مبروك يا {PLAYERS[winner].name} فزت!
            </span>
          ) : (
            <span className="text-2xl sm:text-3xl font-black tracking-wide">
              {phase === 'choose' ? `دور ${P.name} — اختر قطعة` : `دور ${P.name}`}
            </span>
          )}
        </div>
      </div>

      <div className="px-4 py-2 grid grid-cols-4 gap-2">
        {PLAYERS.map((pl, i) => (
          <div
            key={pl.id}
            className={`rounded-xl px-1 py-1.5 text-center transition-all duration-300 ${
              current === i && phase !== 'over' ? 'ring-2 ring-white scale-105 shadow-lg' : 'opacity-70'
            }`}
            style={{ background: `linear-gradient(160deg, ${pl.hex}, ${pl.dark})` }}
          >
            <div className="text-[11px] sm:text-sm font-bold">{pl.name}</div>
            <div className="text-[10px] sm:text-xs text-white/80 flex items-center justify-center gap-0.5">
              <Crown size={10} />
              {scores[pl.name] ?? 0}
            </div>
          </div>
        ))}
      </div>

      <main className="flex-1 flex flex-col lg:flex-row items-start justify-center gap-4 px-3 pb-4 w-full">
        <div className="w-full max-w-[560px] mx-auto">
          <Board
            tokens={tokens}
            movable={movable}
            current={current}
            canChoose={phase === 'choose'}
            onTapToken={handleToken}
          />
        </div>

        <div className="w-full max-w-[560px] lg:w-64 mx-auto flex flex-col gap-3">
          <div className="rounded-2xl bg-white/5 backdrop-blur p-4 flex flex-col items-center gap-3">
            <Dice
              value={dice}
              rolling={phase === 'rolling'}
              onRoll={roll}
              disabled={phase !== 'roll'}
              accent={P.hex}
            />
            <button
              type="button"
              onClick={roll}
              disabled={phase !== 'roll'}
              className="w-full py-2.5 rounded-xl font-extrabold text-lg transition active:scale-95 disabled:opacity-50"
              style={{ background: P.hex }}
            >
              ارمي النرد
            </button>
          </div>

          <div className="rounded-2xl bg-white/5 backdrop-blur p-3 h-36 overflow-y-auto">
            <div className="text-xs font-bold text-white/60 mb-1">أحداث اللعبة</div>
            {log.length === 0 && <div className="text-xs text-white/40">لم تبدأ اللعبة بعد</div>}
            {log.map(e => (
              <div key={e.id} className="text-xs py-0.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: e.color }} />
                <span className="text-white/85">{e.text}</span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white/5 backdrop-blur p-3">
            <div className="text-xs font-bold text-white/60 mb-2 flex items-center gap-1">
              <Trophy size={12} className="text-amber-300" />
              لوحة النتائج
            </div>
            {PLAYERS.map(pl => (
              <div key={pl.id} className="flex items-center justify-between py-0.5">
                <span className="text-sm flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full" style={{ background: pl.hex }} />
                  {pl.name}
                </span>
                <span className="text-sm font-bold text-amber-300">{scores[pl.name] ?? 0}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={newGame}
            className="rounded-xl bg-white/10 hover:bg-white/20 py-2 font-bold flex items-center justify-center gap-2 transition"
          >
            <RotateCcw size={16} />
            لعبة جديدة
          </button>
        </div>
      </main>

      {phase === 'over' && winner !== null && (
        <>
          <Confetti />
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div
              className="rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl border-4 border-white/20 animate-win-pop"
              style={{
                background: `linear-gradient(150deg, ${PLAYERS[winner].hex}, ${PLAYERS[winner].dark})`,
              }}
            >
              <Trophy size={72} className="mx-auto text-amber-200 drop-shadow" />
              <h2 className="mt-4 text-3xl font-black leading-snug">
                مبروك يا {PLAYERS[winner].name} فزت!
              </h2>
              <p className="mt-2 text-white/85">
                عدد انتصاراتك الآن: {scores[PLAYERS[winner].name] ?? 0}
              </p>
              <button
                type="button"
                onClick={newGame}
                className="mt-6 w-full py-3 rounded-2xl bg-white font-black text-xl text-slate-900 flex items-center justify-center gap-2 active:scale-95 transition"
              >
                <RotateCcw size={20} />
                العب مرة أخرى
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
