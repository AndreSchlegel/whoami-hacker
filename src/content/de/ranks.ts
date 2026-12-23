import type { AppId, RankInfo } from '../../engine/types';

/**
 * Rangdaten aus einer Quelle (design.md D5): Aufstiegs- bzw. Abschluss-Overlay und Rangübersicht lesen von hier.
 * Index wie `RANKS` (Signal, Spark, Glow, Flare, Neon). Meilensteine stehen fest, unabhängig davon, ob die Mission
 * schon im Spiel ist; künftige Ränge nennen keine Werkzeuge oder Lösungen.
 */
export const RANK_INFO: RankInfo[] = [
  { milestone: 'rank.milestone.0', unlocks: ['Dein Übungs-Laptop', 'Das Handbuch mit dem NEON-Kodex'] },
  { milestone: 'rank.milestone.1', unlocks: ['Das Terminal mit den Befehlen help, whoami und clear', 'Der Passwort-Manager'] },
  {
    milestone: 'rank.milestone.2',
    unlocks: [
      'Die App „Dateien“',
      'Die Befehle verbinde und trennen',
      'Die Befehle pwd, ls, cd und cat für Ordner und Dateien',
      'Die Befehle ps und kill für Prozesse',
      'Der Befehl grep zum Filtern',
    ],
  },
  {
    milestone: 'rank.milestone.3',
    unlocks: [
      'Die App „Netzwerkkarte“',
      'Die Befehle ipconfig und ping für Adressen und Antworten',
      'Die Befehle router und scan für Geräte und offene Ports',
      'Die Befehle nslookup und traceroute für Namen und Wege',
    ],
  },
  {
    milestone: 'rank.milestone.4',
    unlocks: [
      'Die App „Kryptolabor“',
      'Die Befehle caesar und haeufigkeit',
      'Die Befehle pruefsumme und entschluessele',
    ],
  },
];

/**
 * Dieselben Freischaltungen als Kacheln und Befehls-Chips für das Missionsende (Rang 1 bis 4). `unlocks` bleibt die
 * Fassung in Sätzen für die Rangübersicht; `content.test.ts` prüft, dass beide dasselbe nennen.
 */
export const RANK_TOOLS: Partial<Record<number, { apps: readonly AppId[]; commands: readonly string[] }>> = {
  1: { apps: ['terminal', 'pwmanager'], commands: ['help', 'whoami', 'clear'] },
  2: { apps: ['dateien'], commands: ['verbinde', 'trennen', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep'] },
  3: { apps: ['netzkarte'], commands: ['ipconfig', 'ping', 'router', 'scan', 'nslookup', 'traceroute'] },
  4: { apps: ['kryptolabor'], commands: ['caesar', 'haeufigkeit', 'pruefsumme', 'entschluessele'] },
};
