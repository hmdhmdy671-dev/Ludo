import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

const STORAGE_KEY = 'ludo-scores-v1';

function loadLocal(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Record<string, number>;
  } catch {
    // ignore
  }
  return {};
}

function saveLocal(s: Record<string, number>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

export function useScores() {
  const [scores, setScores] = useState<Record<string, number>>(loadLocal);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data, error } = await supabase.from('ludo_scores').select('player_name, wins');
      if (error || !data || !alive) return;
      const next: Record<string, number> = {};
      data.forEach(r => {
        next[r.player_name] = r.wins;
      });
      setScores(next);
      saveLocal(next);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const addWin = useCallback((name: string) => {
    setScores(prev => {
      const next = { ...prev, [name]: (prev[name] ?? 0) + 1 };
      saveLocal(next);
      return next;
    });
    void (async () => {
      const { data } = await supabase
        .from('ludo_scores')
        .select('wins')
        .eq('player_name', name)
        .maybeSingle();
      if (data) {
        await supabase
          .from('ludo_scores')
          .update({ wins: data.wins + 1, updated_at: new Date().toISOString() })
          .eq('player_name', name);
      } else {
        await supabase.from('ludo_scores').insert({ player_name: name, wins: 1 });
      }
    })();
  }, []);

  return { scores, addWin };
}
