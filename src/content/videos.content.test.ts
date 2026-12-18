/**
 * Erklärvideos (explainer-videos, design.md D5, D11, D15, D16): Aufbau, Lesezeit, Bilder, Spoiler-Schutz und
 * Grooming-Leitplanke. Geprüft werden alle Videos in allen drei Stilen, Untertitel und Bildtexte.
 */
import { describe, expect, it } from 'vitest';
import type { Style } from '../engine/types';
import { resolveText } from '../logic/text';
import { GAME_COMMANDS } from '../logic/terminal';
import { VIDEOS, videoDuration, type Scene, type VideoDef, type VideoId } from './de/videos';
import { METAPHERN } from './de/metaphern';
import { HANDBOOK } from './de/handbook';
import { UI } from './de/ui';
import { PROFILES, SPEAKERS, TEAM } from './de/world';
import { PEOPLE } from './de/people';
import { KISTE_DEVICES } from './de/kiste';
import { BACKUP_KEY, CLUE_TRESOR, GRUSS_SHIFT, NOTE_SHIFT } from './de/uebergabe';

const STYLES: Style[] = ['user', 'admin', 'root'];
const IDS = Object.keys(VIDEOS) as VideoId[];
const ALL: VideoDef[] = IDS.map((id) => VIDEOS[id]);
const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
const captions = (sc: Scene) => [...new Set(STYLES.map((s) => resolveText(sc.caption, s)))];

/** Alle Texte, die im Bild stehen (Eingaben, Ausgaben, Tafelzeilen). */
function pictureTexts(sc: Scene): string[] {
  const p = sc.picture;
  switch (p.kind) {
    case 'terminal':
      return p.lines.flatMap((l) => [l.input ?? '', l.complete ? `${l.input ?? ''}${l.complete}` : '', ...(l.output ?? [])]).filter(Boolean);
    case 'board':
      return p.lines;
  }
}
const videoText = (v: VideoDef) => [v.title, ...v.scenes.flatMap((sc) => [...captions(sc), ...pictureTexts(sc)])].join('\n');

const KINDS = ['terminal', 'board', 'tree', 'packets', 'book', 'house', 'wheel'];
const HIDDEN_SPOILERS: RegExp[] = [/(^|[\s„"'`(])-a\b/i, /\bls\s+-/i, /versteck/i, /unsichtbar/i, /nicht angezeigt/i, /(^|\s)\.[a-z]/i, /\.skingen/i];

describe('Aufbau der Videos (D11, D16)', () => {
  it('das Video „Terminal“ gibt es, am Handbuch-Eintrag „Terminal“', () => {
    expect(VIDEOS.terminal.title).toBe('Terminal: Mit dem Computer in Befehlen sprechen');
    expect(VIDEOS.terminal.handbook).toBe('terminal');
    expect(VIDEOS.terminal.metaphors).toContain('terminal');
  });

  it('jedes Video hängt an genau dem Handbuch-Eintrag, der auf es zeigt', () => {
    for (const v of ALL) {
      const entry = HANDBOOK.find((h) => h.id === v.handbook);
      expect(entry, v.id).toBeDefined();
      expect(entry?.video, v.id).toBe(v.id);
    }
    for (const h of HANDBOOK) if (h.video) expect(VIDEOS[h.video]?.handbook, h.id).toBe(h.id);
  });

  it('jede Szene: eindeutige id, Untertitel, Dauer und genau eine der sieben Bildarten', () => {
    for (const v of ALL) {
      expect(new Set(v.scenes.map((s) => s.id)).size, v.id).toBe(v.scenes.length);
      expect(v.concept.length, v.id).toBeGreaterThan(10);
      for (const sc of v.scenes) {
        expect(KINDS, `${v.id}/${sc.id}`).toContain(sc.picture.kind);
        expect(resolveText(sc.caption, 'admin').length, `${v.id}/${sc.id}`).toBeGreaterThan(0);
        expect(sc.durationMs, `${v.id}/${sc.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('Rollen: zuerst Konzept, dann genau eine Szene „Wo der Vergleich hinkt“, Spiel höchstens am Ende', () => {
    for (const v of ALL) {
      const roles = v.scenes.map((s) => s.role).join(' ');
      expect(roles, v.id).toMatch(/^konzept( konzept)* hinkt( spiel)*$/);
    }
  });

  it('die Hinkt-Szene sagt in höchstens zwei Sätzen, worin Bild und Wirklichkeit sich unterscheiden', () => {
    for (const v of ALL) {
      const hinkt = v.scenes.find((s) => s.role === 'hinkt');
      expect(hinkt, v.id).toBeDefined();
      for (const c of captions(hinkt!)) expect(sentences(c), `${v.id}: ${c}`).toBeLessThanOrEqual(2);
      // Erlaubnis und Recht gehören in den Spielteil (explainer-videos „Erlaubnis gehört in den Spielteil“).
      for (const c of captions(hinkt!)) expect(c, v.id).not.toMatch(/Erlaubnis|verboten|Auftrag/);
    }
  });

  it('Dauer: gesamt 30–90 s, je Szene ≥ 1500 + 600 × Wörter und ≤ 15 s; Untertitel ≤ 25 Wörter, ohne Lexikon-Verweis', () => {
    for (const v of ALL) {
      const total = videoDuration(v);
      console.info(`Video ${v.id}: ${v.scenes.length} Szenen, ${(total / 1000).toFixed(1)} s`);
      expect(total, v.id).toBeGreaterThanOrEqual(30_000);
      expect(total, v.id).toBeLessThanOrEqual(90_000);
      for (const sc of v.scenes) {
        for (const c of captions(sc)) {
          const at = `${v.id}/${sc.id}: ${c}`;
          expect(words(c), at).toBeLessThanOrEqual(25);
          expect(sc.durationMs, at).toBeGreaterThanOrEqual(1500 + 600 * words(c));
          expect(c, at).not.toMatch(/\[\[|\]\]/);
        }
        expect(sc.durationMs, `${v.id}/${sc.id}`).toBeLessThanOrEqual(15_000);
      }
    }
  });

  it('Bildtexte passen auf die Bühne (Terminal ≤ 46 Zeichen mit Prompt, Tafel ≤ 30 Zeichen je Zeile)', () => {
    for (const v of ALL) {
      for (const sc of v.scenes) {
        const max = sc.picture.kind === 'board' ? 30 : 43; // 46 Zeichen je Zeile, davon 3 für den Prompt „~$ “
        for (const t of pictureTexts(sc)) expect(t.length, `${v.id}/${sc.id}: ${t}`).toBeLessThanOrEqual(max);
      }
    }
  });

  it('Gendern mit Doppelpunkt: keine anderen Formen', () => {
    for (const v of ALL) {
      const text = videoText(v);
      expect(text, v.id).not.toMatch(/[*_/]in(nen)?\b|[a-zäöü]Innen\b/);
      // Ganze Wörter: „Hackernamen“ ist keine Personenbezeichnung.
      expect(text, v.id).not.toMatch(/(?<![\p{L}])(Empfänger|Absender|Hacker|Spieler|Nutzer|Besitzer|Verkäufer|Eisverkäufer)(?:n|s)?(?![:\p{L}])/u);
    }
  });
});

describe('Metapher und Fachwort (D15, D16)', () => {
  /** Hauptwörter des Bilds außerhalb von Klammern, als Wortanfang (4 Buchstaben, „Hauses“ passt zu „Haus“). */
  const bildWords = (bild: string) =>
    bild
      .replace(/\(.*?\)/g, '')
      .split(/\s+/)
      .filter((w) => /^\p{Lu}/u.test(w))
      .map((w) => w.slice(0, 4).toLowerCase());

  it('die Konzept-Szenen nennen jedes Bild und daneben das Fachwort', () => {
    for (const v of ALL) {
      const konzept = v.scenes
        .filter((s) => s.role === 'konzept')
        .flatMap(captions)
        .join(' ')
        .toLowerCase();
      for (const m of v.metaphors) {
        for (const w of bildWords(METAPHERN[m].bild)) expect(konzept, `${v.id}: Bild ${METAPHERN[m].bild} (${w})`).toContain(w);
        for (const b of METAPHERN[m].begriff.split('/')) expect(konzept, `${v.id}: Fachwort ${b}`).toContain(b.toLowerCase());
      }
    }
  });

  it('Terminal: help ist die Eiskarte, eine Option der Extrawunsch', () => {
    const konzept = VIDEOS.terminal.scenes
      .filter((s) => s.role === 'konzept')
      .map((s) => resolveText(s.caption, 'admin'));
    expect(konzept.some((c) => /Eiskarte/.test(c) && /\bhelp\b/.test(c))).toBe(true);
    expect(konzept.some((c) => /Extrawunsch/.test(c) && /Option/.test(c))).toBe(true);
    // Option nur als Form mit Platzhalter, nie als echtes Beispiel (F3).
    const board = VIDEOS.terminal.scenes.flatMap((s) => (s.picture.kind === 'board' ? s.picture.lines : []));
    expect(board).toContain('<befehl> -<buchstabe>');
  });
});

describe('Spoiler-Schutz und Leitplanken (D5)', () => {
  it('kein Video verrät das Versteck-Rätsel', () => {
    for (const v of ALL) for (const re of HIDDEN_SPOILERS) expect(videoText(v), `${v.id} ${re}`).not.toMatch(re);
  });

  it('kein Video zeigt eine Figur des Spiels (F5)', () => {
    const names = new Set([
      ...Object.keys(PEOPLE),
      ...TEAM.map((t) => t.name),
      ...Object.values(SPEAKERS).map((s) => s.name),
      ...Object.values(PROFILES).map((p) => p.name),
      'Mika',
      'Okafor',
      'Ayla',
      'Demir',
    ]);
    for (const v of ALL) {
      for (const n of names) expect(videoText(v), `${v.id}: ${n}`).not.toMatch(new RegExp(`(?<![\\p{L}])${n}(?![\\p{L}])`, 'iu'));
    }
  });

  it('keine Adresse, Portnummer oder kein Gerät aus Mission 3; Beispieladressen nur aus 198.51.100.0/24 und 203.0.113.0/24', () => {
    for (const v of ALL) {
      const text = videoText(v);
      expect(text, v.id).not.toMatch(/\b10\.0\.0\.|192\.0\.2\./);
      for (const ip of text.match(/\b\d+\.\d+\.\d+\.\d+\b/g) ?? []) expect(ip, `${v.id}: ${ip}`).toMatch(/^(198\.51\.100|203\.0\.113)\.\d+$/);
      for (const d of KISTE_DEVICES) {
        expect(text, `${v.id}: ${d.ip}`).not.toContain(d.ip);
        expect(text, `${v.id}: ${d.name}`).not.toContain(d.name);
      }
    }
    const ports = new Set(KISTE_DEVICES.flatMap((d) => d.ports.map((p) => String(p.port))));
    for (const v of ALL) for (const n of videoText(v).match(/\b\d+\b/g) ?? []) expect(ports.has(n), `${v.id}: Port ${n}`).toBe(false);
  });

  it('keine Verschiebung, kein Schlüssel und kein „Tresor“ aus Mission 4', () => {
    const forbidden = new Set([NOTE_SHIFT, GRUSS_SHIFT].flatMap((s) => [((s % 26) + 26) % 26, ((-s % 26) + 26) % 26]));
    for (const v of ALL) {
      const text = videoText(v);
      expect(text, v.id).not.toContain(BACKUP_KEY);
      expect(text, v.id).not.toMatch(new RegExp(CLUE_TRESOR, 'i'));
      if (v.id !== 'terminal') for (const n of text.match(/\d+/g) ?? []) expect(forbidden.has(Number(n) % 26), `${v.id}: Verschiebung ${n}`).toBe(false);
    }
  });

  it('Grooming-Leitplanke: keine Geheimgruppe', () => {
    for (const v of ALL) expect(videoText(v), v.id).not.toMatch(/Freund:innen|Eingeweihte|Geheimbund|Geheimsprache/i);
  });

  it('Dateien-Wortfeld des ag-pc kommt in keinem Video vor', () => {
    for (const v of ALL) expect(videoText(v), v.id).not.toMatch(/Fotos|Dokumente|privat/i);
  });
});

describe('Video „Terminal“ (Spec „Sechs Videos mit eigenen Beispielen“)', () => {
  const v = VIDEOS.terminal;
  const lines = v.scenes.flatMap((s) => (s.picture.kind === 'terminal' ? s.picture.lines : []));
  const inputs = lines.map((l) => `${l.input ?? ''}${l.complete ?? ''}`).filter(Boolean);

  it('nur Befehle aus Mission 1, Beispiel help whoami statt help ls', () => {
    const allowed = ['help', 'whoami', 'clear', 'man', 'lexikon'];
    const known = [...GAME_COMMANDS, 'lexikon', 'man', 'exit'];
    const used = [...videoText(v).matchAll(/[a-zäöü]+/g)].map((m) => m[0]).filter((w) => known.includes(w));
    expect(used.filter((w) => !allowed.includes(w))).toEqual([]);
    // Getippt wird nur, was es in Mission 1 gibt, plus der absichtlich unbekannte Befehl.
    for (const i of inputs) expect([...allowed, 'whoamu'], i).toContain(i.split(' ')[0]);
    expect(videoText(v)).not.toMatch(/help ls/);
  });

  it('tippt whoami und help whoami, ergänzt mit Tab, holt mit Pfeil hoch zurück, zeigt „Meintest du“', () => {
    expect(inputs).toContain('whoami');
    expect(inputs).toContain('help whoami');
    expect(lines.some((l) => l.complete && `${l.input}${l.complete}` === 'whoami')).toBe(true);
    expect(lines.some((l) => l.recall)).toBe(true);
    const unknown = lines.find((l) => l.input === 'whoamu');
    expect(unknown?.output?.join(' ')).toBe(UI['term.unknownSuggest'].replace('{input}', 'whoamu').replace('{suggestion}', 'whoami'));
  });

  it('die Gendern-Suche fängt auch gebeugte Formen', () => {
    const re = /(?<![\p{L}])(Empfänger|Absender|Hacker|Spieler|Nutzer|Besitzer|Verkäufer|Eisverkäufer)(?:n|s)?(?![:\p{L}])/u;
    for (const w of ['Nutzern', 'Spielers', 'Hackern', 'Hacker']) expect(w).toMatch(re);
    for (const w of ['Hacker:in', 'Hackernamen', 'Nutzer:innen']) expect(w).not.toMatch(re);
  });

  it('Ausgaben stimmen mit dem Spiel überein (help whoami, help-Zeilen wie im Spiel)', () => {
    const list = lines.find((l) => l.input === 'help');
    expect(list?.output?.join('\n')).not.toMatch(/lexikon/);
    expect(list?.output?.find((o) => o.startsWith('clear'))).toMatch(new RegExp(`${UI['term.help.clear']}$`));
    const help = lines.find((l) => l.input === 'help whoami');
    expect(help?.output).toEqual([UI['term.detail.whoami'], UI['term.example.whoami']]);
  });

  it('Hinkt-Szene und „unbekannter Befehl macht nichts kaputt“, nie „Tippfehler“', () => {
    const text = v.scenes.map((s) => resolveText(s.caption, 'admin')).join(' ');
    expect(text).toContain('Der Computer führt nur aus, was genau dasteht, und rät nicht.');
    expect(text).toMatch(/unbekannter Befehl macht nichts kaputt/);
    expect(videoText(v)).not.toMatch(/Tippfehler/i);
  });

  it('dauert etwa eine Minute', () => {
    expect(videoDuration(v)).toBeGreaterThanOrEqual(55_000);
    expect(videoDuration(v)).toBeLessThanOrEqual(80_000);
    expect(v.scenes.length).toBeGreaterThanOrEqual(7);
  });
});
