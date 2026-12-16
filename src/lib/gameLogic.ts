import { PLAYERS, TRACK } from './constants';

/**
 * Token position encoding:
 *  -1        => still in base
 *  0..50     => on the main track (relative to the player's start)
 *  51..55    => in the player's home column
 *  56        => finished (reached the center)
 */
export function globalCell(player: number, pos: number): number | null {
  if (pos < 0 || pos > 50) return null;
  return (PLAYERS[player].startCell + pos) % 52;
}

export function getMovable(tokens: number[][], player: number, dice: number): number[] {
  const res: number[] = [];
  tokens[player].forEach((pos, t) => {
    if (pos === 56) return;
    if (pos === -1) {
      if (dice === 6) res.push(t);
      return;
    }
    if (pos + dice <= 56) res.push(t);
  });
  return res;
}

/** Grid coordinates (in cell units, fractional) for rendering a token. */
export function tokenCoords(p: number, t: number, pos: number): [number, number] {
  const P = PLAYERS[p];
  if (pos === -1) return P.baseSlots[t];
  if (pos <= 50) return TRACK[(P.startCell + pos) % 52];
  if (pos <= 55) return P.homePath[pos - 51];
  // finished tokens cluster in the center triangle
  const spread = (t - 1.5) * 0.34;
  return [
    7.5 + P.centerDir[0] * 0.75 + P.centerPerp[0] * spread,
    7.5 + P.centerDir[1] * 0.75 + P.centerPerp[1] * spread,
  ];
}
