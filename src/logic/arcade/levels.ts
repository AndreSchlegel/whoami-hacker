import type { Level, Move, RuleId, Rules } from './types';

export const RULE_IDS: readonly RuleId[] = ['sprungkraft', 'schwerkraft', 'drohnen', 'drohnentempo'];

/** Grenzen der Regler. Nie enger fassen: Die Werte der Spielwerkstatt stehen im Spielstand. */
export const RULE_LIMITS: Readonly<Record<RuleId, { min: number; max: number }>> = {
  sprungkraft: { min: 1, max: 9 },
  schwerkraft: { min: 0, max: 3 },
  drohnen: { min: 0, max: 3 },
  drohnentempo: { min: 0, max: 2 },
};

/** So hat Raptor das Spiel gebaut, und so rechnet der Server. */
export const STANDARD: Rules = { sprungkraft: 3, schwerkraft: 1, drohnen: 1, drohnentempo: 1 };

/** Das Feld aus Mission 9 und der Spielwerkstatt: sechs Funken. */
export const DACH: Level = {
  id: 'dach',
  rows: [
    '..............',
    '......*.......',
    '.....###...*..',
    '..*.......##..',
    '.##.....*.....',
    'K...*#......*T',
    '##############',
  ],
  drones: [
    { y: 1, from: 7, to: 11, x: 9, dir: 1 },
    { y: 4, from: 8, to: 12, x: 10, dir: -1 },
    { y: 5, from: 1, to: 4, x: 2, dir: 1 },
  ],
};

/** Das Feld des Schnellstarts: eine Mauer, für die Sprungkraft 3 nicht reicht, und ein Schild weit oben. */
export const MAUER: Level = {
  id: 'mauer',
  rows: [
    '.........S..',
    '........###.',
    '............',
    '............',
    '............',
    '............',
    '.....#......',
    '.....#......',
    '.....#......',
    '.K...#....T.',
    '############',
  ],
  drones: [],
};

const CODE: Record<string, Move> = { L: 'links', R: 'rechts', S: 'springen', W: 'warten' };
/** Züge in Kurzschrift, z. B. `RRS`. */
export const movesOf = (code: string): Move[] => [...code].map((c) => CODE[c]);

/** Sprungkraft, mit der `BOOST_DEMO` im eigenen Spiel aufgeht. */
export const BOOST = 4;
/** Mit Sprungkraft 4 sechs Funken und der Ausgang; mit 3 prallt dieselbe Runde ab: zwei Funken, kein Ausgang (`core.test.ts`). */
export const BOOST_DEMO = movesOf('SLLLRRRRSLRRRRRRLLRSRRRRRLSR');

/** Geprüfte Lösung (`core.test.ts`): alle sechs Funken und der Ausgang, ohne Drohnentreffer. Für „Vorspielen lassen“. */
export const DACH_DEMO = movesOf('RRRRSLLSSRRRRRRLLRSRRRRRLSR');
