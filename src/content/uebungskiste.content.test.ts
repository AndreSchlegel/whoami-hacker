/** Inhalte der Übungskiste: Jede Knobelei ist lösbar, die Klartexte stimmen, nichts davon liegt auf dem Pflichtweg. */
import { describe, expect, it } from 'vitest';
import type { FsNode } from '../engine/types';
import { caesarShift, fileChecksum, fileText, frequencies } from '../logic/crypto';
import { renderTermLine } from '../logic/terminal';
import { DIRECT_PLAY_LIST } from '../test/plays';
import { words } from '../test/budget';
import { ownFileNode } from './de/ownFiles';
import { KEKS_LOG, UEBUNGSKISTE, WAFFEL_CHECKSUM, WAFFEL_ORIGINAL, ZETTEL_SHIFTS } from './de/uebungskiste';
import { A2_KISTE_UI } from './de/ui/a2-kiste';
import { FRIEDRICH_PASSWORD } from './de/world';

const node = (rel: string) => ownFileNode(`uebungskiste/${rel}`)!;
const plain = (name: keyof typeof ZETTEL_SHIFTS) => node(`zettel/${name}`).lines!.map((l) => caesarShift(l.text, -ZETTEL_SHIFTS[name]));
const files = (n: FsNode): FsNode[] => (n.lines ? [n] : (n.children ?? []).flatMap(files));

describe('Keks-Krimi', () => {
  const grep = (w: string) => KEKS_LOG.filter((l) => l.toLowerCase().includes(w));

  it('ist zeitlich sortiert und zu lang zum Durchlesen; jede nötige Suche passt ungekürzt auf den Schirm', () => {
    const times = KEKS_LOG.map((l) => l.slice(0, 5));
    expect(times).toEqual([...times].sort());
    expect(KEKS_LOG.length).toBeGreaterThan(50);
    expect(KEKS_LOG.length).toBeLessThan(100);
    for (const w of ['dose', '16:4', 'brumm', 'raptor', 'kiwi', 'pixel', 'fenster']) expect(grep(w).length, w).toBeLessThanOrEqual(20);
  });

  it('die Dose zählt lückenlos herunter; beim Verschwinden ist niemand in der Küche außer Brumm', () => {
    expect(grep('dose').flatMap((l) => /(\d) Keks/.exec(l)?.[1] ?? [])).toEqual(['9', '8', '7', '6', '5', '4', '3', '2', '1']);
    const inside = new Set<string>();
    for (const l of KEKS_LOG) {
      const m = /tuer\s+(\S+) (rein|raus)/.exec(l);
      if (m) inside[m[2] === 'rein' ? 'add' : 'delete'](m[1]);
      if (/dose\s+(umgekippt|leer)/.test(l) || l.includes('Hindernis weg')) expect([...inside], l).toEqual([]);
    }
    expect(grep('16:4').some((l) => l.includes('brumm') && l.includes('Hindernis weg'))).toBe(true);
  });
});

describe('Drei Zettel', () => {
  it('Zettel 1: E ist am häufigsten, der Text nennt Zettel 2, die Spinne (8) und die Leserichtung', () => {
    const text = plain('zettel-1.txt').join('\n');
    expect(frequencies(text)[0].letter).toBe('E');
    expect(text).toMatch(/ZETTEL ZWEI.*BEINE EINER SPINNE/);
    expect(text).toContain('VON HINTEN');
    expect(ZETTEL_SHIFTS['zettel-2.txt']).toBe(8);
  });

  it('Zettel 2 steht rückwärts und verrät, dass in Zettel 3 das A vorne liegt', () => {
    const text = plain('zettel-2.txt').map((l) => [...l].reverse().join('')).join('\n');
    expect(text).toMatch(/ZETTEL DREI FEHLT EIN BUCHSTABE: DAS E/);
    expect(text).toContain('DAS A GANZ VORNE');
  });

  it('Zettel 3 hat kein E; A führt klar, also ergibt der häufigste Buchstabe den Schlüssel', () => {
    const cipher = frequencies(fileText(node('zettel/zettel-3.txt')));
    expect(plain('zettel-3.txt').join('')).not.toContain('E');
    expect(cipher[0].letter.charCodeAt(0) - 65).toBe(ZETTEL_SHIFTS['zettel-3.txt']);
    expect(cipher[0].count).toBeGreaterThan(cipher[1].count + 3);
  });

  it('„caesar alle“ verrät Zettel 2 und 3 nicht: Ihre erste Zeile hat keine Buchstaben', () => {
    for (const n of ['zettel-2.txt', 'zettel-3.txt']) expect(node(`zettel/${n}`).lines![0].text).not.toMatch(/[A-Za-z]/);
  });
});

it('Rezepte: genau eine Zeile ist anders, und nur das Rezept mit der Gurke hat die genannte Prüfsumme', () => {
  const all = ['rezept-1.txt', 'rezept-2.txt', 'rezept-3.txt'];
  expect(all.filter((n) => fileChecksum(node(`waffeln/${n}`)) === WAFFEL_CHECKSUM)).toEqual([WAFFEL_ORIGINAL]);
  expect(fileText(node(`waffeln/${WAFFEL_ORIGINAL}`))).toContain('Gurke');
  const [a, b, c] = all.map((n) => node(`waffeln/${n}`).lines!.map((l) => l.text));
  expect(a.filter((l, i) => l !== b[i])).toHaveLength(1);
  expect(c.filter((l, i) => l !== b[i])).toHaveLength(1);
});

describe('Freiwillig', () => {
  const texts = [...files(UEBUNGSKISTE).flatMap((f) => f.lines!.map((l) => l.text)), ...Object.values(A2_KISTE_UI)];

  it('zählt ehrlich: kein Wort der Kiste und kein Quatsch erscheint auf dem Pflichtweg einer Mission', () => {
    // Bewusst nicht im Lesebudget (900 Wörter je Mission): Man sieht die Texte nur, wenn man sie selbst öffnet. Der Umfang
    // steht hier, damit er nicht unbemerkt wächst.
    const box = words(files(UEBUNGSKISTE).filter((f) => f.name !== 'keks.log').map(fileText).join('\n'));
    console.info(`Übungskiste (freiwillig, nicht im Lesebudget): ${box} Wörter, dazu keks.log zum Filtern mit ${words(KEKS_LOG.join('\n'))}`);
    expect(box).toBeLessThanOrEqual(450);
    for (const [id, play] of DIRECT_PLAY_LIST) {
      const lines = play({ style: 'admin' }).flatMap((s) => s.terminal.lines);
      expect(lines.filter((l) => /^(own\.|box\.|quatsch|care)/.test(l.key)).map(renderTermLine), id).toEqual([]);
    }
  });

  it('ohne Druck, ohne Lösungen aus den Missionen, Dateinamen nur ASCII', () => {
    for (const t of texts) {
      expect(t).not.toMatch(/\bPunkte\b|gelöst|geschafft|\d+ von \d+|\bNeu\b|beeil|schnell/i);
      for (const part of [FRIEDRICH_PASSWORD, 'Krümel', '2014', '4B7D-2E90', '3170']) expect(t).not.toContain(part);
    }
    for (const f of files(UEBUNGSKISTE)) expect(f.name).toMatch(/^[a-z0-9.-]+$/);
  });
});
