/**
 * Erklärvideos (explainer-videos, design.md D5, D11, D15, D16): Aufbau, Lesezeit, Bilder, Spoiler-Schutz und
 * Grooming-Leitplanke. Geprüft werden alle Videos in allen drei Stilen, Untertitel und Bildtexte.
 */
import { describe, expect, it } from 'vitest';
import type { Style } from '../engine/types';
import { resolveText } from '../logic/text';
import { GAME_COMMANDS } from '../logic/terminal';
import { VIDEOS, caesarText, videoDuration, pictureTexts as pictureTextsOf, type Scene, type TreeNode, type VideoDef, type VideoId } from './de/videos';
import { METAPHERN } from './de/metaphern';
import { HANDBOOK } from './de/handbook';
import { UI } from './de/ui';
import { PROFILES, SPEAKERS, TEAM } from './de/world';
import { PEOPLE } from './de/people';
import { KISTE_DEVICES, KISTE_ROOT } from './de/kiste';
import { BACKUP_KEY, CLUE_TRESOR, GRUSS_SHIFT, NOTE_SHIFT, UEBERGABE_PATHS } from './de/uebergabe';
import { caesarShift } from '../logic/crypto';
import { findNode } from '../logic/fs';

const STYLES: Style[] = ['user', 'admin', 'root'];
const IDS = Object.keys(VIDEOS) as VideoId[];
const ALL: VideoDef[] = IDS.map((id) => VIDEOS[id]);
const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
const captions = (sc: Scene) => [...new Set(STYLES.map((s) => resolveText(sc.caption, s)))];

const treeNames = (nodes: readonly TreeNode[]): string[] => nodes.flatMap((n) => [n.name, ...treeNames(n.children ?? [])]);

/** Alle Texte, die im Bild stehen (Eingaben, Ausgaben, Tafelzeilen, Namen), je mit der Breite, die sie haben dürfen. */
function pictureLines(sc: Scene): { text: string; max: number }[] {
  const p = sc.picture;
  switch (p.kind) {
    case 'terminal':
      // 46 Zeichen je Zeile; Eingaben stehen hinter dem Prompt („~$ “, „~/Schule$ “).
      return p.lines.flatMap((l) => {
        const max = 46 - `${l.cwd ?? '~'}$ `.length;
        return [
          ...[l.input ?? '', l.complete ? `${l.input ?? ''}${l.complete}` : ''].filter(Boolean).map((text) => ({ text, max })),
          ...(l.output ?? []).map((text) => ({ text, max: 46 })),
        ];
      });
    case 'board':
      return p.lines.map((text) => ({ text, max: 30 }));
    case 'tree':
      return [...treeNames(p.nodes), p.highlight ?? ''].filter(Boolean).map((text) => ({ text, max: 18 }));
    case 'packets':
      // Beschriftungen unter Häusern und Postämtern (Hausnummer) und auf Postkarten.
      return [...p.hosts.map((h) => ({ text: h.label, max: 14 })), ...[...p.cards.map((c) => c.label), p.reply ?? ''].filter(Boolean).map((text) => ({ text, max: 8 }))];
    case 'book':
      // Name links und Adresse rechts in einer Zeile: zusammen höchstens 34 Zeichen.
      return [{ text: p.title, max: 28 }, { text: p.lookup ?? '', max: 24 }, ...p.entries.map((e) => ({ text: `${e.name}  ${e.address}`, max: 34 }))];
    case 'house':
      // Dienst passt in die Tür (66 Einheiten), Nummern über die Tür.
      return [{ text: p.address ?? '', max: 16 }, ...p.doors.flatMap((d) => [{ text: String(d.nr), max: 5 }, { text: d.label ?? '', max: 8 }])];
    case 'wheel':
      // Postkarte: Text links (große Schrift), Adresse rechts; Scheibe: Spalte rechts neben den Ringen.
      return p.view === 'karte'
        ? [{ text: p.text, max: 14 }, ...(p.address ?? []).map((text) => ({ text, max: 19 }))]
        : pictureTextsOf(p).map((text) => ({ text, max: 13 }));
  }
}
const pictureTexts = (sc: Scene) => pictureTextsOf(sc.picture);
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

  it('Bildtexte passen auf die Bühne (Terminal ≤ 46 Zeichen mit Prompt, Tafel ≤ 30 Zeichen je Zeile, Namen ≤ 18)', () => {
    for (const v of ALL) {
      for (const sc of v.scenes) {
        for (const { text, max } of pictureLines(sc)) expect(text.length, `${v.id}/${sc.id}: ${text}`).toBeLessThanOrEqual(max);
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
      'Friedrich',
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

describe('Video „Dateien“ (Task 3.2)', () => {
  const v = VIDEOS.dateien;
  const admin = (sc: Scene) => resolveText(sc.caption, 'admin');
  const konzept = v.scenes.filter((s) => s.role === 'konzept');
  const lines = v.scenes.flatMap((s) => (s.picture.kind === 'terminal' ? s.picture.lines : []));

  it('Titel, Eintrag „Dateien & Pfade“, Bilder Schublade und Wegbeschreibung', () => {
    expect(v.title).toBe('Wie Dateien und Ordner aufgebaut sind');
    expect(v.handbook).toBe('dateien-pfade');
    expect(v.metaphors).toEqual(['ordner', 'pfad']);
  });

  it('Bild und Fachwort stehen im selben Untertitel: Ordner und Schublade, Pfad und Wegbeschreibung, Dateisystem und Baum', () => {
    expect(konzept.some((s) => /Ordner/.test(admin(s)) && /Schublade/.test(admin(s)))).toBe(true);
    expect(konzept.some((s) => /Pfad/.test(admin(s)) && /Wegbeschreibung/.test(admin(s)))).toBe(true);
    expect(konzept.some((s) => /Dateisystem/.test(admin(s)) && /Baum/.test(admin(s)))).toBe(true);
  });

  it('Beispiel /home/kim mit Musik, Schule und Spiele; der Pfad leuchtet im Baum', () => {
    const trees = konzept.flatMap((s) => (s.picture.kind === 'tree' ? [s.picture] : []));
    expect(trees.map((t) => t.view)).toContain('schubladen');
    expect(trees.map((t) => t.view)).toContain('baum');
    const names = trees.flatMap((t) => treeNames(t.nodes));
    for (const n of ['home', 'kim', 'Musik', 'Schule', 'Spiele']) expect(names).toContain(n);
    expect(trees.some((t) => t.view === 'baum' && t.highlight === '/home/kim/Musik')).toBe(true);
    expect(konzept.map(admin).join(' ')).toContain('/home/kim/Musik');
  });

  it('der Untertitel nennt, was im Bild steht (Namen der Schubladen und Ordner)', () => {
    for (const s of konzept) {
      if (s.picture.kind !== 'tree') continue;
      const c = admin(s);
      const shown = s.picture.view === 'schubladen' ? treeNames(s.picture.nodes).filter((n) => !/\./.test(n)) : ['home', 'kim'];
      for (const n of shown) expect(c, `${s.id}: ${n}`).toContain(n);
    }
  });

  it('Hinkt-Szene nach dem Didaktik-Review', () => {
    const hinkt = v.scenes.find((s) => s.role === 'hinkt')!;
    expect(admin(hinkt)).toBe('Eine Schublade wird irgendwann voll, ein Ordner kaum. Er ist nur eine Liste von Namen, die Daten liegen woanders auf dem Speicher.');
  });

  it('Spielteil nur mit pwd, ls, cd und cat, ohne Option; Ausgaben passen zum Beispielbaum', () => {
    const cmds = lines.map((l) => (l.input ?? '').split(' ')[0]);
    expect([...new Set(cmds)].sort()).toEqual(['cat', 'cd', 'ls', 'pwd']);
    for (const l of lines) expect(l.input ?? '', l.input).not.toMatch(/\s-/);
    expect(lines.find((l) => l.input === 'pwd')?.output).toEqual(['/home/kim']);
    const kim = treeNames(
      (konzept.find((s) => s.picture.kind === 'tree' && s.picture.view === 'schubladen')!.picture as { nodes: TreeNode[] }).nodes,
    );
    // ls zeigt Ordner mit „/“ dahinter, wie im Spiel.
    for (const o of lines.find((l) => l.input === 'ls')?.output ?? []) expect(kim).toContain(o.replace(/\/$/, ''));
    const cd = lines.findIndex((l) => l.input?.startsWith('cd '));
    expect(lines[cd + 1]?.cwd).toBe(`~/${lines[cd].input!.slice(3)}`);
  });

  it('Spielszenen nennen die Befehle im Untertitel', () => {
    const spiel = v.scenes.filter((s) => s.role === 'spiel').map(admin).join(' ');
    for (const c of ['pwd', 'ls', 'cd', 'cat']) expect(spiel).toMatch(new RegExp(`\\b${c}\\b`));
  });
});

describe('Video „Internet“ (Task 4.2)', () => {
  const v = VIDEOS.internet;
  const admin = (sc: Scene) => resolveText(sc.caption, 'admin');
  const konzept = v.scenes.filter((s) => s.role === 'konzept');
  const lines = v.scenes.flatMap((s) => (s.picture.kind === 'terminal' ? s.picture.lines : []));
  const nets = konzept.flatMap((s) => (s.picture.kind === 'packets' ? [{ scene: s, pic: s.picture }] : []));
  const fill = (key: keyof typeof UI, p: Record<string, string>) => UI[key].replace(/\{(\w+)\}/g, (_, k: string) => p[k] ?? '');

  it('Titel, Eintrag „IP-Adressen und Router“, Bilder des Post-Netzes', () => {
    expect(v.title).toBe('Wie das Internet Nachrichten zustellt');
    expect(v.handbook).toBe('ip-router');
    expect(v.metaphors).toEqual(['netz', 'ip-adresse', 'router', 'datenpaket', 'ping']);
  });

  it('Bild und Fachwort stehen im selben Untertitel', () => {
    const pairs: [RegExp, RegExp][] = [
      [/Postsystem/, /Netz/],
      [/Hausnummer/, /IP-Adresse/],
      [/Postamt/, /Router/],
      [/Postkarte/, /Datenpaket/],
      [/Antwortkarte/, /\bping\b/],
    ];
    for (const [bild, wort] of pairs) expect(konzept.some((s) => bild.test(admin(s)) && wort.test(admin(s))), `${bild} ${wort}`).toBe(true);
  });

  it('eine Postkarte wandert von einer Hausnummer über ein Postamt zu einer anderen Hausnummer', () => {
    const kind = (pic: (typeof nets)[number]['pic'], id: string) => pic.hosts.find((h) => h.id === id)?.kind;
    const ok = nets.some(({ pic }) =>
      pic.cards.some((c) => kind(pic, c.path[0]) === 'haus' && kind(pic, c.path.at(-1)!) === 'haus' && c.path.slice(1, -1).some((id) => kind(pic, id) === 'postamt')),
    );
    expect(ok).toBe(true);
    // Häuser tragen eine Hausnummer (IP-Adresse), Postämter das Fachwort Router.
    for (const { pic } of nets) {
      for (const h of pic.hosts) expect(h.label, h.id).toMatch(h.kind === 'haus' ? /^\d+\.\d+\.\d+\.\d+$/ : /^Router$/);
      for (const c of pic.cards) for (let i = 1; i < c.path.length; i++) {
        const [a, b] = [c.path[i - 1], c.path[i]];
        expect(pic.links.some(([x, y]) => (x === a && y === b) || (x === b && y === a)), `${a}-${b}`).toBe(true);
      }
    }
  });

  it('nummerierte Postkarten reisen getrennt, eine auf einem Umweg, und werden am Ziel sortiert', () => {
    const pakete = nets.find(({ pic }) => pic.sort)!;
    expect(pakete).toBeDefined();
    expect(pakete.pic.cards.map((c) => c.label)).toEqual(['1', '2', '3']);
    expect(new Set(pakete.pic.cards.map((c) => c.path.join('>'))).size).toBeGreaterThan(1);
    expect(admin(pakete.scene)).toMatch(/sortiert/);
  });

  it('ping als Antwortkarte, das Wort „Echo“ höchstens als Fachwort', () => {
    const ping = nets.find(({ pic }) => pic.reply)!;
    expect(ping).toBeDefined();
    expect(admin(ping.scene)).toMatch(/Antwortkarte/);
    for (const s of v.scenes) if (/Echo/.test(admin(s))) expect(admin(s)).toMatch(/Fachwort/);
  });

  it('Hinkt-Szene: Millisekunden statt Tage, Postkarten kann jede:r lesen, darum Verschlüsselung', () => {
    const hinkt = admin(v.scenes.find((s) => s.role === 'hinkt')!);
    expect(hinkt).toMatch(/Millisekunden/);
    expect(hinkt).toMatch(/Tage/);
    expect(hinkt).toMatch(/Postkarten .*lesen/);
    expect(hinkt).toMatch(/Verschlüsselung/);
  });

  it('Spielteil: ipconfig und ping mit Ausgaben wie im Spiel, ping nicht an den Router, Erlaubnis am Ende', () => {
    expect(lines.map((l) => (l.input ?? '').split(' ')[0])).toEqual(['ipconfig', 'ping']);
    const ip = lines[0].output!;
    expect(ip[0]).toBe(fill('term.ipconfig.head', { name: 'laptop' }));
    expect(ip).toContain(fill('term.ipconfig.addr', { ip: '198.51.100.10' }));
    const gw = ip.find((l) => l.startsWith('  Gateway'))!;
    const router = /(\d+\.\d+\.\d+\.\d+)/.exec(gw)![1];
    const target = lines[1].input!.split(' ')[1];
    expect(target).not.toBe(router);
    expect(lines[1].output![0]).toBe(fill('term.ping.head', { name: 'server', ip: target }));
    expect(lines[1].output!.at(-1)).toBe(fill('term.ping.ok', { name: 'server' }));
    expect(admin(v.scenes.at(-1)!)).toMatch(/Erlaubnis/);
    expect(admin(v.scenes.at(-1)!)).toMatch(/Auftrag/);
  });
});

describe('Video „DNS“ (Task 5.2)', () => {
  const v = VIDEOS.dns;
  const admin = (sc: Scene) => resolveText(sc.caption, 'admin');
  const konzept = v.scenes.filter((s) => s.role === 'konzept');
  const books = v.scenes.flatMap((s) => (s.picture.kind === 'book' ? [s.picture] : []));
  const lines = v.scenes.flatMap((s) => (s.picture.kind === 'terminal' ? s.picture.lines : []));
  const fill = (key: keyof typeof UI, p: Record<string, string>) => UI[key].replace(/\{(\w+)\}/g, (_, k: string) => p[k] ?? '');

  it('Titel, Eintrag „DNS“, Bild Telefonbuch', () => {
    expect(v.title).toBe('DNS: Das Telefonbuch des Internets');
    expect(v.handbook).toBe('dns');
    expect(v.metaphors).toEqual(['dns']);
  });

  it('Bild und Fachwort im selben Untertitel, mit der Formel aus der Bilderliste, nie „Telefonnummer“', () => {
    expect(konzept.some((s) => /Telefonbuch/.test(admin(s)) && /\bDNS\b/.test(admin(s)) && /Kontakte im Handy/.test(admin(s)))).toBe(true);
    expect(konzept.map(admin).join(' ')).toContain('schlägt zum Namen die Nummer nach, hier die Adresse des Geräts');
    for (const st of STYLES) for (const sc of v.scenes) expect(resolveText(sc.caption, st)).not.toMatch(/Telefonnummer|Adressbuch/);
  });

  it('Namen nur aus .example (nicht der Treff), kein falscher oder veränderter Eintrag', () => {
    const address = new Map<string, string>();
    for (const b of books) {
      for (const e of b.entries) {
        expect(e.name).toMatch(/^[a-z-]+\.example$/);
        expect(e.name).not.toMatch(/kiste|anbieter|netz\.example/);
        expect(address.get(e.name) ?? e.address, e.name).toBe(e.address);
        address.set(e.name, e.address);
      }
      if (b.lookup) expect(b.entries.map((e) => e.name)).toContain(b.lookup);
    }
    // Die Antwort im Terminal passt zum Telefonbuch.
    const ns = lines.find((l) => l.input?.startsWith('nslookup '))!;
    const name = ns.input!.split(' ')[1];
    expect(ns.output!.join(' ')).toContain(`${name} hat die Adresse ${address.get(name)}.`);
    expect(v.scenes.map(admin).join(' ')).not.toMatch(/router dns/i);
  });

  it('Nachschlagen: eine Szene schlägt einen Namen nach, und der Untertitel nennt Name und Adresse', () => {
    const sc = konzept.find((s) => s.picture.kind === 'book' && s.picture.lookup)!;
    expect(sc).toBeDefined();
    const pic = sc.picture as { lookup: string; entries: { name: string; address: string }[] };
    expect(admin(sc)).toContain(pic.lookup);
    expect(admin(sc)).toContain(pic.entries.find((e) => e.name === pic.lookup)!.address);
  });

  it('Hinkt-Szene: nicht ein Telefonbuch, sondern viele DNS-Server, die sich Antworten eine Weile merken', () => {
    const hinkt = admin(v.scenes.find((s) => s.role === 'hinkt')!);
    expect(hinkt).toMatch(/nicht ein Telefonbuch/);
    expect(hinkt).toMatch(/viele DNS-Server/);
    expect(hinkt).toMatch(/merken sich Antworten eine Weile/);
  });

  it('Spielteil höchstens nslookup mit einem Namen aus .example, Ausgabe wie im Spiel', () => {
    expect(lines.map((l) => (l.input ?? '').split(' ')[0])).toEqual(['nslookup']);
    const [ask, ...answer] = lines[0].output!;
    const server = /(\d+\.\d+\.\d+\.\d+)/.exec(ask)![1];
    expect(ask).toBe(fill('term.dns.ask', { ip: server }));
    const name = lines[0].input!.split(' ')[1];
    const ip = books[0].entries.find((e) => e.name === name)!.address;
    expect(answer.join(' ')).toBe(fill('term.dns.answer', { server, name, ip }));
  });
});

describe('Video „Ports“ (Task 6.2)', () => {
  const v = VIDEOS.ports;
  const admin = (sc: Scene) => resolveText(sc.caption, 'admin');
  const konzept = v.scenes.filter((s) => s.role === 'konzept');
  const houses = v.scenes.flatMap((s) => (s.picture.kind === 'house' ? [{ scene: s, pic: s.picture }] : []));
  const lines = v.scenes.flatMap((s) => (s.picture.kind === 'terminal' ? s.picture.lines : []));

  it('Titel, Eintrag „Ports“, Bild nummerierte Tür eines Hauses', () => {
    expect(v.title).toBe('Ports: Die Türen eines Geräts');
    expect(v.handbook).toBe('ports');
    expect(v.metaphors).toEqual(['port']);
  });

  it('Bild und Fachwort im selben Untertitel; nie „Wohnungstür“ oder „Briefkasten“', () => {
    expect(konzept.some((s) => /nummerierten Türen/.test(admin(s)) && /Haus/.test(admin(s)) && /Ports/.test(admin(s)))).toBe(true);
    expect(konzept.some((s) => /IP-Adresse/.test(admin(s)) && /Port\b/.test(admin(s)) && /Hausnummer/.test(admin(s)))).toBe(true);
    for (const st of STYLES) for (const sc of v.scenes) expect(resolveText(sc.caption, st)).not.toMatch(/Wohnungstür|Briefkasten/);
  });

  it('der Untertitel nennt, was hinter den Türen ist (Nummer und Dienst, auch eine geschlossene Tür)', () => {
    for (const { scene, pic } of houses) {
      if (!pic.doors.some((d) => d.label) || pic.knock !== undefined) continue;
      for (const d of pic.doors) expect(admin(scene), `${scene.id}: ${d.nr}`).toContain(String(d.nr));
      for (const d of pic.doors.filter((x) => x.label)) expect(admin(scene).toLowerCase(), `${scene.id}: ${d.label}`).toContain(d.label!.toLowerCase());
    }
    const knock = houses.find(({ pic }) => pic.knock !== undefined)!;
    expect(knock).toBeDefined();
    expect(knock.pic.doors.find((d) => d.nr === knock.pic.knock)?.label).toBeTruthy();
  });

  it('keine Portnummer, kein Dienst und kein Gerät aus Mission 3, keine Kamera', () => {
    const kiste = new Set(KISTE_DEVICES.flatMap((d) => d.ports.map((x) => x.port)));
    for (const { pic } of houses) for (const d of pic.doors) expect(kiste.has(d.nr), `Port ${d.nr}`).toBe(false);
    expect(videoText(v)).not.toMatch(/Kamera|telnet|Drucker|DNS/i);
  });

  it('Hinkt-Szene nach dem Didaktik-Review', () => {
    expect(admin(v.scenes.find((s) => s.role === 'hinkt')!)).toBe('Ein Haus hat wenige Türen, ein Gerät über 65.000 Ports. Offen heißt nur: Dahinter wartet ein Programm auf Anfragen.');
  });

  it('letzte Szene: scan nur mit Erlaubnis, „Wie bei echten Türen: offen heißt nicht eingeladen“', () => {
    const last = v.scenes.at(-1)!;
    expect(last.role).toBe('spiel');
    expect(admin(last)).toMatch(/\bscan\b/);
    expect(admin(last)).toMatch(/nur mit Erlaubnis/);
    expect(admin(last)).toContain('Wie bei echten Türen: offen heißt nicht eingeladen.');
  });

  it('Spielteil: scan mit Ausgabe wie im Spiel, nur die offenen Türen aus dem Bild', () => {
    expect(lines.map((l) => (l.input ?? '').split(' ')[0])).toEqual(['scan']);
    const [head, ...rows] = lines[0].output!;
    expect(head).toBe(UI['term.scan.head'].replace('{name}', 'server').replace('{ip}', lines[0].input!.split(' ')[1]));
    const open = houses.find(({ pic }) => pic.doors.some((d) => d.label))!.pic.doors.filter((d) => d.label);
    expect(rows.map((r) => Number(/^ {2}(\d+)\//.exec(r)?.[1]))).toEqual(open.map((d) => d.nr));
    for (const r of rows) expect(r).toMatch(/^ {2}\S{1,10} +\S/);
  });
});

describe('Video „Geheimschrift“ (Task 7.2)', () => {
  const v = VIDEOS.geheimschrift;
  const admin = (sc: Scene) => resolveText(sc.caption, 'admin');
  const konzept = v.scenes.filter((s) => s.role === 'konzept');
  const wheels = v.scenes.flatMap((s) => (s.picture.kind === 'wheel' ? [s.picture] : []));
  const lines = v.scenes.flatMap((s) => (s.picture.kind === 'terminal' ? s.picture.lines : []));

  it('Titel, Eintrag „caesar“, Bilder Postkarte in Geheimschrift und Schlüssel', () => {
    expect(v.title).toBe('Geheimschrift und Schlüssel');
    expect(v.handbook).toBe('caesar');
    expect(v.metaphors).toEqual(['verschluesselung', 'schluessel']);
    expect(admin(konzept[0])).toContain(METAPHERN.verschluesselung.formel);
    expect(konzept.some((s) => /Postkarte in Geheimschrift/.test(admin(s)) && /Verschlüsselung/.test(admin(s)))).toBe(true);
    expect(konzept.some((s) => /Schlüssel/.test(admin(s)) && /Absender:in und Empfänger:in/.test(admin(s)) && /Fremden, die mitlesen/.test(admin(s)))).toBe(true);
  });

  it('eine Verschiebung in allen Bildern und Untertiteln, nicht 7, 11, 15 oder 19; Geheimtext passt zur Caesar-Logik des Spiels', () => {
    const shifts = new Set(wheels.map((w) => w.shift));
    expect(shifts.size).toBe(1);
    const [shift] = [...shifts];
    expect([7, 11, 15, 19]).not.toContain(shift);
    expect(wheels[0].view).toBe('karte');
    for (const w of wheels) expect(caesarText(w.text, w.shift)).toBe(caesarShift(w.text, w.shift));
    const scheibe = v.scenes.find((s) => s.picture.kind === 'wheel' && s.picture.view === 'scheibe')!;
    expect(admin(scheibe)).toContain(`Bei ${shift} wird aus A ein ${caesarText('A', shift)}.`);
    expect(v.scenes.some((s) => s.picture.kind === 'wheel' && s.picture.showKey && admin(s).includes(`Die Zahl ${shift} ist hier der Schlüssel.`))).toBe(true);
  });

  it('kein „Tresor“, keine Geheimgruppe, kein Wort aus den Botschaften von Mission 4, Prüfsummen nur als Fingerabdruck', () => {
    const text = videoText(v);
    expect(text).not.toMatch(/Tresor|Freund|Eingeweihte|Geheimbund|Geheimsprache|unter uns/i);
    const plain = (path: string, shift: number) => caesarShift((findNode(KISTE_ROOT, path)?.lines ?? []).map((l) => l.text).join('\n'), shift);
    const secretWords = [plain(UEBERGABE_PATHS.notiz, NOTE_SHIFT), plain(UEBERGABE_PATHS.gruss, GRUSS_SHIFT)]
      .join(' ')
      .split(/[^A-ZÄÖÜ]+/)
      .filter((w) => w.length >= 4);
    expect(secretWords.length).toBeGreaterThan(5);
    for (const w of secretWords) expect(text.toUpperCase(), w).not.toMatch(new RegExp(`(?<![A-ZÄÖÜ])${w}(?![A-ZÄÖÜ])`));
    if (/Prüfsumme|Hash/i.test(text)) expect(text).toMatch(/Fingerabdruck/);
  });

  it('Hinkt-Szene: Caesar ist in Sekunden geknackt, heute riesige Schlüssel', () => {
    const hinkt = admin(v.scenes.find((s) => s.role === 'hinkt')!);
    expect(hinkt).toMatch(/Caesar ist in Sekunden geknackt/);
    expect(hinkt).toMatch(/riesigen Schlüsseln/);
    // Ein Wort in Tafel und Untertitel.
    const board = v.scenes.find((s) => s.role === 'hinkt')!.picture;
    expect(board.kind === 'board' && board.lines.join(' ')).toMatch(/Verschiebungen/);
    expect(hinkt).toMatch(/Verschiebungen/);
    expect(videoText(v)).not.toMatch(/Möglichkeiten/);
  });

  it('Handbuch-Eintrag „caesar“: auf Papier ausprobieren, ohne Geheimgruppe (Grooming-Leitplanke)', () => {
    const e = HANDBOOK.find((h) => h.id === 'caesar')!;
    const all = [e.core, e.short, e.deep].map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ');
    expect(all).not.toMatch(/Freund|Eingeweihte|Geheimbund|Geheimsprache/i);
    expect(all).toContain('Probier die Verschiebung ruhig auf Papier aus, zum Beispiel in der Klasse.');
  });

  it('Spielteil: Kryptolabor und caesar, Ausgabe wie im Spiel', () => {
    const last = v.scenes.at(-1)!;
    expect(last.role).toBe('spiel');
    expect(admin(last)).toMatch(/Kryptolabor/);
    expect(admin(last)).toMatch(/\bcaesar\b/);
    // caesar und das Kryptolabor arbeiten nur mit vorhandenen Dateien; eigene Wörter gehen auf Papier.
    expect(admin(last)).toContain('die Buchstaben einer Datei zurück');
    expect(admin(last)).toMatch(/Eigene Wörter probierst du am besten auf Papier aus\./);
    expect(lines.map((l) => (l.input ?? '').split(' ')[0])).toEqual(['cat', 'caesar']);
    const [, n, file] = lines[1].input!.split(' ');
    const w = wheels[0];
    expect(Number(n)).toBe(w.shift);
    expect(lines[0].input).toBe(`cat ${file}`);
    expect(lines[0].output).toEqual([caesarShift(w.text, w.shift)]);
    expect(lines[1].output).toEqual([UI['term.caesar.head'].replace('{shift}', n), caesarShift(caesarShift(w.text, w.shift), -w.shift)]);
    expect(GAME_COMMANDS).toContain('caesar');
  });
});
