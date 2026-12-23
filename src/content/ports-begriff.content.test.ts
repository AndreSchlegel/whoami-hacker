/**
 * Ports heißen in Oberfläche und Spieltexten „Port“, nicht „Tür“ (Selbsttest-Befund). Erklärungen in Handbuch und
 * Lexikon dürfen die Tür als markierten Vergleich nutzen („wie nummerierte Türen“) und werden hier nicht gescannt.
 * Erlaubt bleibt „Tür“ außerdem für die echte Tür des Treffs. Der Router ist das Postamt, nicht die Tür (Bilderliste,
 * `metaphern.ts`).
 */
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HANDBOOK } from './de/handbook';
import { portsDienste } from './de/encyclopedia/ports-dienste';
import { VIDEOS, pictureTexts } from './de/videos';
import { INTROS } from './de/intros';
import { resolveText } from '../logic/text';

/**
 * Erklärungen in Handbuch, Lexikon und Erklärvideos (die Videos hängen an Handbuch-Einträgen): dort ist die Tür als
 * Vergleich erlaubt. Für `videos.ts` prüft der letzte Test die Texte selbst: Nur das Video „Ports“ nennt eine Tür.
 */
const EXPLANATIONS = (f: string) => f === 'src/content/de/handbook.ts' || f.startsWith('src/content/de/encyclopedia/') || f === 'src/content/de/videos.ts';

/** Keine Spieltexte: die Bilderliste nennt „Tür“ als fremdes Bild, das für den Router verboten ist. */
const NOT_GAME_TEXT = (f: string) => f === 'src/content/de/metaphern.ts';

/** Zulässige Stellen mit „Tür“ in Spieltexten, jeweils als eindeutiger Textausschnitt. */
const ALLOWED = [
  'Komm vorbei, die Tür ist offen.', // ui.ts, Webseite der Kiste: echte Tür im Jugendtreff
  'Ein Haus mit drei nummerierten Türen.', // ui/a2-bilder.ts: Beschreibung des Kopfbilds „Ports“ (Erklärung in Handbuch und Lexikon)
];

function files(dir: string): string[] {
  return (readdirSync(dir) as string[]).flatMap((name: string) => {
    const p = `${dir}/${name}`;
    if (statSync(p).isDirectory()) return files(p);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [p] : [];
  });
}

const read = (f: string): string => readFileSync(f, 'utf8');
const GAME_FILES = ['src/content', 'src/ui', 'src/engine', 'src/logic'].flatMap(files).filter((f) => !EXPLANATIONS(f) && !NOT_GAME_TEXT(f));

describe('Ports heißen Port, nicht Tür', () => {
  it('kein „Tür“ in Oberfläche und Spieltexten außerhalb der Ausnahmeliste', () => {
    const hits = GAME_FILES.flatMap((f) =>
      read(f)
        .split('\n')
        .flatMap((line, i) => (/Tür/.test(ALLOWED.reduce((s, a) => s.replaceAll(a, ''), line)) ? [`${f}:${i + 1}`] : [])),
    );
    expect(hits).toEqual([]);
  });

  it('jede Ausnahme kommt noch vor (sonst Liste kürzen)', () => {
    const all = GAME_FILES.map(read).join('\n');
    for (const a of ALLOWED) expect(all, a).toContain(a);
  });

  it('Handbuch und Lexikon markieren die Tür als Vergleich und erklären die Portnummer', () => {
    const ports = HANDBOOK.find((h) => h.id === 'ports')!;
    for (const core of [ports.core, portsDienste.core]) expect(core).toMatch(/^Ports sind wie nummerierte Türen eines Geräts: Unter jeder Nummer ist ein Dienst erreichbar\./);
    for (const short of [ports.short, portsDienste.short]) {
      expect(short).toContain('Daten kommen mit Adresse und Portnummer an und landen so beim richtigen Dienst.');
      expect(short).not.toMatch(/Tür/);
    }
  });

  it('das Video „Ports“ markiert die Tür als Vergleich und nennt das Fachwort', () => {
    const scenes = VIDEOS.ports.scenes;
    expect(scenes[0]!.caption).toMatch(/wie ein Haus mit vielen nummerierten Türen\. Diese Türen heißen Ports\./);
    expect(scenes.find((s) => s.role === 'hinkt')!.caption).toContain('Ports');
  });

  it('außer dem Video „Ports“ nennt kein Video und kein Kartenbild eine Tür (Titel, Untertitel in allen Stilen, Bildtexte)', () => {
    for (const v of Object.values(VIDEOS)) {
      if (v.id === 'ports') continue;
      const texts = [
        v.title,
        ...v.scenes.flatMap((sc) => [...(['user', 'admin', 'root'] as const).map((st) => resolveText(sc.caption, st)), ...pictureTexts(sc.picture)]),
      ];
      for (const t of texts) expect(t, v.id).not.toMatch(/Tür/);
    }
    for (const intro of Object.values(INTROS)) for (const st of intro.steps) for (const t of st.picture ? pictureTexts(st.picture) : []) expect(t, intro.id).not.toMatch(/Tür/);
  });
});
