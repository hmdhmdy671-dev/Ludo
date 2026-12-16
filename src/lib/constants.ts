export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export interface PlayerDef {
  id: number;
  name: string;
  color: PlayerColor;
  hex: string;
  dark: string;
  light: string;
  /** index into TRACK (0-51) where this player's tokens enter the board */
  startCell: number;
  /** 5 cells of the home column, in order toward the center */
  homePath: [number, number][];
  /** the 4 resting slots inside the base */
  baseSlots: [number, number][];
  /** top-left corner of the 6x6 base region */
  baseRegion: [number, number];
  /** direction from board center toward this player's center triangle */
  centerDir: [number, number];
  centerPerp: [number, number];
}

/** The 52 main-track cells of a 15x15 Ludo board, in movement order. */
export const TRACK: [number, number][] = [
  [14, 6], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6],
  [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  [7, 0],
  [6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5],
  [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6],
  [0, 7],
  [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8],
  [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  [7, 14],
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8],
  [14, 7],
];

/** Safe (star / start) cells on the main track. */
export const SAFE_CELLS = new Set<number>([1, 14, 27, 40, 9, 22, 35, 48]);

export const PLAYERS: PlayerDef[] = [
  {
    id: 0,
    name: 'أمجد',
    color: 'red',
    hex: '#e23b3b',
    dark: '#9c1f1f',
    light: '#ffd6d6',
    startCell: 1,
    homePath: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]],
    baseSlots: [[10, 1], [10, 3], [12, 1], [12, 3]],
    baseRegion: [9, 0],
    centerDir: [1, 0],
    centerPerp: [0, 1],
  },
  {
    id: 1,
    name: 'قدورة',
    color: 'green',
    hex: '#2fa24a',
    dark: '#1a6e2e',
    light: '#d2f5da',
    startCell: 14,
    homePath: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]],
    baseSlots: [[1, 1], [1, 3], [3, 1], [3, 3]],
    baseRegion: [0, 0],
    centerDir: [0, -1],
    centerPerp: [1, 0],
  },
  {
    id: 2,
    name: 'بيان',
    color: 'yellow',
    hex: '#f2b417',
    dark: '#b57e07',
    light: '#fff0c4',
    startCell: 27,
    homePath: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]],
    baseSlots: [[1, 10], [1, 12], [3, 10], [3, 12]],
    baseRegion: [0, 9],
    centerDir: [-1, 0],
    centerPerp: [0, 1],
  },
  {
    id: 3,
    name: 'روان',
    color: 'blue',
    hex: '#2a7de1',
    dark: '#17549e',
    light: '#d5e8ff',
    startCell: 40,
    homePath: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]],
    baseSlots: [[10, 10], [10, 12], [12, 10], [12, 12]],
    baseRegion: [9, 9],
    centerDir: [0, 1],
    centerPerp: [1, 0],
  },
];

/** Board is 15x15 cells; each cell is 100/15 percent of the board. */
export const CELL_PCT = 100 / 15;
