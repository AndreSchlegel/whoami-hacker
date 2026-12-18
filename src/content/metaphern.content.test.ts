/**
 * Ein Bild je Begriff (design.md D15): Kein Text in Lexikon, Handbuch, Hinweisen, Eltern-Seite und Einführungskarten
 * stellt einen Begriff neben eines seiner ausgeschlossenen Bilder. Die Prüfung ist eine einfache Satzsuche über je zwei
 * aufeinanderfolgende Sätze („Einen Hash kann man nicht zurückrechnen. Er ist wie …“). Ausnahmen stehen mit Begründung
 * in `METAPHER_AUSNAHMEN`. Die Erklärvideos (Untertitel und Bildtexte) gehören seit Schritt 2 dazu (Task 2.1).
 */
import { describe, expect, it } from 'vitest';
import type { Style, TextDef } from '../engine/types';
import { plainText } from '../logic/lexikon';
import { resolveText } from '../logic/text';
import { METAPHERN, METAPHER_AUSNAHMEN, fremdMuster, begriffMuster, type MetaphorId } from './de/metaphern';
import { ENCYCLOPEDIA } from './de/encyclopedia';
import { HANDBOOK } from './de/handbook';
import { HINTS } from './de/texts';
import { ADULTS } from './de/adults';
import { INTROS } from './de/intros';
import { VIDEOS } from './de/videos';

const STYLES: Style[] = ['user', 'admin', 'root'];
const IDS = Object.keys(METAPHERN) as MetaphorId[];
const styles = (d: TextDef) => [...new Set(STYLES.map((s) => plainText(resolveText(d, s))))];

/** Alle Strings eines Objekts (Eltern-Seite). */
const strings = (x: unknown): string[] => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(strings) : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : []);

/** Textblöcke mit Herkunft; ein Block ist eine Einheit, in der Sätze aufeinander folgen. */
function sources(): Array<{ where: string; text: string }> {
  const out: Array<{ where: string; text: string }> = [];
  for (const a of ENCYCLOPEDIA) {
    for (const [k, t] of [['core', a.core], ['short', a.short], ['deep', a.deep]] as const) out.push({ where: `Lexikon ${a.id}.${k}`, text: plainText(t) });
    a.realLife.forEach((t, i) => out.push({ where: `Lexikon ${a.id}.realLife[${i}]`, text: t }));
    for (const term of a.terms ?? []) out.push({ where: `Lexikon ${a.id}#${term.id}`, text: plainText(term.text) });
  }
  for (const h of HANDBOOK) {
    for (const [k, t] of [['core', h.core], ['short', h.short], ['deep', h.deep]] as const) out.push({ where: `Handbuch ${h.id}.${k}`, text: plainText(t) });
    (h.realLife ?? []).forEach((t, i) => out.push({ where: `Handbuch ${h.id}.realLife[${i}]`, text: t }));
  }
  for (const [id, levels] of Object.entries(HINTS)) levels.forEach((d, i) => styles(d).forEach((t) => out.push({ where: `Hinweis ${id} Stufe ${i + 1}`, text: t })));
  strings(ADULTS).forEach((t, i) => out.push({ where: `Eltern-Seite [${i}]`, text: t }));
  for (const intro of Object.values(INTROS)) intro.steps.forEach((s, i) => styles(s.text).forEach((t) => out.push({ where: `Karte ${intro.id} Schritt ${i + 1}`, text: t })));
  for (const v of Object.values(VIDEOS)) {
    for (const sc of v.scenes) {
      styles(sc.caption).forEach((t) => out.push({ where: `Video ${v.id} Szene ${sc.id}`, text: t }));
      const p = sc.picture;
      const bild = p.kind === 'board' ? p.lines : p.lines.flatMap((l) => [l.input ?? '', ...(l.output ?? [])]);
      out.push({ where: `Video ${v.id} Szene ${sc.id} (Bild)`, text: bild.filter(Boolean).join('\n') });
    }
  }
  return out;
}

const sentencesOf = (t: string) => t.split(/(?<=[.!?:])\s+|\n+/).filter((s) => s.trim());

describe('Bilderliste (D15)', () => {
  it('enthält die verbindlichen Bilder aus dem Plan', () => {
    const bild = (id: MetaphorId) => METAPHERN[id].bild;
    expect(bild('ip-adresse')).toMatch(/Hausnummer/);
    expect(bild('router')).toMatch(/Postamt/);
    expect(bild('datenpaket')).toMatch(/Postkarte/);
    expect(bild('ping')).toMatch(/Antwortkarte/);
    expect(bild('port')).toMatch(/Tür/);
    expect(bild('dns')).toMatch(/Telefonbuch/);
    expect(bild('ordner')).toMatch(/Schublade/);
    expect(bild('pfad')).toMatch(/Wegbeschreibung/);
    expect(bild('hash')).toMatch(/Fingerabdruck/);
    expect(bild('verschluesselung')).toMatch(/Postkarte in Geheimschrift/);
    expect(bild('terminal')).toMatch(/Eisdiele/);
    expect(METAPHERN.port.fremd).toContain('Wohnungstür');
    expect(METAPHERN.router.fremd).toEqual(expect.arrayContaining(['Tür', 'Tor']));
    expect(METAPHERN.hash.fremd).toContain('Einbahnstraße');
    expect(METAPHERN.dns.fremd).toEqual(expect.arrayContaining(['Adressbuch', 'Telefonnummer']));
    expect(METAPHERN.terminal.fremd).toContain('Schalter');
  });

  it('kein Bild ist für seinen eigenen Begriff ausgeschlossen', () => {
    for (const id of IDS) for (const f of METAPHERN[id].fremd) expect(fremdMuster(f).test(METAPHERN[id].bild), `${id}: ${f}`).toBe(false);
  });

  it('jede Ausnahme hat eine Begründung und einen bekannten Begriff', () => {
    expect(METAPHER_AUSNAHMEN.some((a) => a.stelle === 'Gateway')).toBe(true);
    for (const a of METAPHER_AUSNAHMEN) {
      expect(IDS).toContain(a.begriff);
      expect(METAPHERN[a.begriff].fremd).toContain(a.fremd);
      expect(a.grund.length, a.stelle).toBeGreaterThan(20);
    }
  });

  it('die Satzsuche schlägt an', () => {
    const hit = (text: string, id: MetaphorId) => begriffMuster(id).test(text) && METAPHERN[id].fremd.some((f) => fremdMuster(f).test(text));
    expect(hit('Der Router ist die Tür zum Internet.', 'router')).toBe(true);
    expect(hit('Ports sind wie nummerierte Türen eines Geräts.', 'router')).toBe(false);
    expect(hit('DNS ist das Adressbuch des Internets.', 'dns')).toBe(true);
    expect(hit('Einen Hash kann man nicht zurückrechnen. Er funktioniert wie eine Einbahnstraße.', 'hash')).toBe(true);
    expect(hit('Er hat einen Briefkasten.', 'datenpaket')).toBe(false);
  });

  it('kein Text stellt einen Begriff neben ein ausgeschlossenes Bild', () => {
    const found: string[] = [];
    expect(sources().some((s) => s.where.startsWith('Video terminal'))).toBe(true);
    for (const { where, text } of sources()) {
      const s = sentencesOf(text);
      s.forEach((_, i) => {
        const window = s.slice(Math.max(0, i - 1), i + 1).join(' ');
        for (const id of IDS) {
          if (!begriffMuster(id).test(window)) continue;
          for (const f of METAPHERN[id].fremd) {
            if (!fremdMuster(f).test(window)) continue;
            if (METAPHER_AUSNAHMEN.some((a) => a.begriff === id && a.fremd === f && window.includes(a.stelle))) continue;
            found.push(`${where}: ${id} + „${f}“ in „${window}“`);
          }
        }
      });
    }
    expect([...new Set(found)]).toEqual([]);
  });
});
