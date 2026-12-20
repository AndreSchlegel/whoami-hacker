/**
 * Einführungskarten „Kurz erklärt“ (topic-intros, design.md D4–D6): Umfang, Gendern, Spoiler-Schutz und
 * Grooming-Leitplanke. Geprüft werden alle Schritte in allen drei Stilen; der Handbuch-Eintrag „Terminal“ läuft durch
 * dieselbe Spoiler-Suche (D5).
 */
import { describe, expect, it } from 'vitest';
import type { Style } from '../engine/types';
import { plainText } from '../logic/lexikon';
import { resolveText } from '../logic/text';
import { caesarShift } from '../logic/crypto';
import { findNode } from '../logic/fs';
import { GAME_COMMANDS } from '../logic/terminal';
import { INTROS, introByText, type IntroDef, type IntroId } from './de/intros';
import { HANDBOOK } from './de/handbook';
import { TEXTS, type TextKey } from './de/texts';
import { UI } from './de/ui';
import { KISTE_DEVICES, KISTE_ROOT } from './de/kiste';
import { BACKUP_KEY, CLUE_TRESOR, GRUSS_SHIFT, NOTE_SHIFT, UEBERGABE_PATHS } from './de/uebergabe';
import { ENCYCLOPEDIA } from './de/encyclopedia';
import { pictureTexts } from './de/videos';

const STYLES: Style[] = ['user', 'admin', 'root'];
const IDS = Object.keys(INTROS) as IntroId[];
const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
const stepText = (intro: IntroDef, i: number, style: Style) => plainText(resolveText(intro.steps[i].text, style));
const cardText = (intro: IntroDef, style: Style) => intro.steps.map((_, i) => stepText(intro, i, style)).join(' ');
/** Alle Fassungen einer Karte samt den Texten ihrer Bilder (Spoiler-Suche über beides). */
const allStyles = (intro: IntroDef) =>
  [...STYLES.map((s) => cardText(intro, s)), ...intro.steps.flatMap((st) => (st.picture ? pictureTexts(st.picture) : []))].join('\n');
const terminalEntry = HANDBOOK.find((h) => h.id === 'terminal');
const entryText = () => (terminalEntry ? [terminalEntry.title, terminalEntry.core, plainText(terminalEntry.short), plainText(terminalEntry.deep), ...(terminalEntry.realLife ?? [])].join('\n') : '');

/** Versteck-Rätsel (D5): Option, Wortfeld, Punkt-Namen. */
const HIDDEN_SPOILERS: RegExp[] = [/(^|[\s„"'`(])-a\b/i, /\bls\s+-/i, /versteck/i, /unsichtbar/i, /nicht angezeigt/i, /(^|\s)\.[a-z]/i, /\.skingen/i];

describe('Bilder in den Karten (D1, Task 9.1)', () => {
  it('Bilder kommen aus dem Szenen-Baukasten; die Dateien-Karte zeigt Schubladen, keinen Baum (Bilderliste „Ordner“)', () => {
    const pics = INTROS.dateien.steps.flatMap((st) => (st.picture ? [st.picture] : []));
    expect(pics.length).toBeGreaterThan(0);
    for (const p of pics) expect(p.kind === 'tree' && p.view).toBe('schubladen');
    // Das erste Bild gehört zum Satz „Ordner sind wie Schubladen“.
    expect(INTROS.dateien.steps[0].picture?.kind).toBe('tree');
  });

  it('die Netzwerk-Karte zeigt das Post-Netz: Hausnummern und Postämter, dann nummerierte Postkarten (Schritt 1 und 2)', () => {
    const [eins, zwei, drei, vier] = INTROS.netzwerk.steps.map((st) => st.picture);
    expect(eins?.kind).toBe('packets');
    expect(zwei?.kind === 'packets' && zwei.cards.map((c) => c.label)).toEqual(['1', '2', '3']);
    // ping und Router nie im selben Schritt: auch nicht über ein Bild (Schritt 3 hat keins).
    expect(drei).toBeUndefined();
    expect(vier).toBeUndefined();
    for (const p of [eins, zwei]) expect(p?.kind === 'packets' && p.reply).toBeFalsy();
  });

  it('die Verschlüsselungs-Karte zeigt die Postkarte in Geheimschrift (Schritt 1) und die Caesar-Scheibe (Schritt 3)', () => {
    const [eins, zwei, drei, vier] = INTROS.verschluesselung.steps.map((st) => st.picture);
    expect(eins?.kind === 'wheel' && eins.view).toBe('karte');
    expect(drei?.kind === 'wheel' && drei.view).toBe('scheibe');
    expect(zwei).toBeUndefined();
    expect(vier).toBeUndefined();
  });

  it('der Text eines Schritts nennt, was sein Bild zeigt (das Bild selbst ist für Screenreader ausgeblendet)', () => {
    for (const intro of Object.values(INTROS)) {
      intro.steps.forEach((st, i) => {
        if (st.picture?.kind !== 'tree' || !st.picture.highlight) return;
        for (const style of STYLES) expect(stepText(intro, i, style), `${intro.id} ${i + 1} ${style}`).toContain(st.picture.highlight);
      });
    }
  });
});

describe('Aufbau der Karten (D1, D4, D6)', () => {
  it('vier Karten, jede an ihrem Textschlüssel und mit 3 bis 4 Schritten', () => {
    expect(IDS.sort()).toEqual(['dateien', 'netzwerk', 'terminal', 'verschluesselung']);
    for (const id of IDS) {
      const intro = INTROS[id];
      expect(intro.id).toBe(id);
      expect(intro.textId).toBe(`intro.${id}`);
      expect(intro.steps.length, id).toBeGreaterThanOrEqual(3);
      expect(intro.steps.length, id).toBeLessThanOrEqual(4);
    }
  });

  it('introByText findet nur die Karten, auch nicht über geerbte Schlüssel', () => {
    for (const id of IDS) expect(introByText(`intro.${id}`)).toBe(INTROS[id]);
    for (const k of ['nyx.terminal', 'intro.', 'intro.__proto__', '__proto__', 'constructor', 'toString']) expect(introByText(k), k).toBeUndefined();
  });

  it('Titel stehen in texts.ts, beginnen mit „Kurz erklärt:“ und haben höchstens 5 Wörter', () => {
    for (const id of IDS) {
      const key = `intro.${id}` as TextKey;
      expect(Object.hasOwn(TEXTS, key), key).toBe(true);
      for (const s of STYLES) {
        const title = resolveText(TEXTS[key], s);
        expect(title, key).toMatch(/^Kurz erklärt: /);
        expect(words(title), key).toBeLessThanOrEqual(5);
      }
    }
  });

  it('jeder Schritt: höchstens zwei Sätze (root einer mehr), admin ≤ 25, user ≤ 18 Wörter', () => {
    for (const id of IDS) {
      INTROS[id].steps.forEach((_, i) => {
        const at = `${id} Schritt ${i + 1}`;
        expect(sentences(stepText(INTROS[id], i, 'admin')), `${at} admin`).toBeLessThanOrEqual(2);
        expect(sentences(stepText(INTROS[id], i, 'user')), `${at} user`).toBeLessThanOrEqual(2);
        expect(sentences(stepText(INTROS[id], i, 'root')), `${at} root`).toBeLessThanOrEqual(3);
        expect(words(stepText(INTROS[id], i, 'admin')), `${at} admin`).toBeLessThanOrEqual(25);
        expect(words(stepText(INTROS[id], i, 'user')), `${at} user`).toBeLessThanOrEqual(18);
        // root = admin plus höchstens ein Satz „Warum“ (D2).
        expect(stepText(INTROS[id], i, 'root').startsWith(stepText(INTROS[id], i, 'admin')), `${at} root beginnt wie admin`).toBe(true);
      });
    }
  });

  it('eine Karte hat im Stil admin höchstens 80 Wörter', () => {
    for (const id of IDS) {
      const n = words(cardText(INTROS[id], 'admin'));
      console.info(`Karte ${id}: admin ${n}, user ${words(cardText(INTROS[id], 'user'))}, root ${words(cardText(INTROS[id], 'root'))} Wörter`);
      expect(n, id).toBeLessThanOrEqual(80);
    }
  });

  it('Gendern mit Doppelpunkt: keine anderen Formen, Personenbezeichnungen mit :in', () => {
    for (const id of IDS) {
      const text = allStyles(INTROS[id]);
      expect(text, id).not.toMatch(/[*_/]in(nen)?\b|[a-zäöü]Innen\b/);
      expect(text, id).not.toMatch(/\b(Empfänger|Absender|Hacker|Spieler|Nutzer|Besitzer)(?!:in)/);
    }
  });

  it('Chips nur im Stil user, nur Befehle aus der Karte, nie mit Option', () => {
    for (const id of IDS) {
      for (const step of INTROS[id].steps) {
        for (const c of step.chips ?? []) {
          expect(c, id).not.toMatch(/(^|\s)-/);
          expect(resolveText(step.text, 'user'), `${id}: Chip ${c} steht im Text`).toContain(c);
        }
      }
    }
  });
});

describe('Spoiler-Schutz (D5)', () => {
  it('keine Karte und nicht der Handbuch-Eintrag „Terminal“ verrät das Versteck-Rätsel', () => {
    for (const id of IDS) for (const re of HIDDEN_SPOILERS) expect(allStyles(INTROS[id]), `${id} ${re}`).not.toMatch(re);
    expect(terminalEntry).toBeDefined();
    for (const re of HIDDEN_SPOILERS) expect(entryText(), `terminal ${re}`).not.toMatch(re);
  });

  it('Terminal-Karte: nur Befehle aus Mission 1, Beispiel help whoami statt help ls', () => {
    const text = allStyles(INTROS.terminal);
    const allowed = ['help', 'whoami', 'clear', 'man', 'lexikon'];
    const known = [...GAME_COMMANDS, 'lexikon', 'man', 'exit'];
    const used = [...text.matchAll(/[a-zäöü]+/g)].map((m) => m[0]).filter((w) => known.includes(w));
    expect(used.filter((w) => !allowed.includes(w))).toEqual([]);
    expect(cardText(INTROS.terminal, 'admin')).toContain('help whoami');
    expect(text).not.toMatch(/help ls/);
  });

  it('Terminal-Karte erklärt Enter, help, Tab, Pfeil hoch, lexikon/man und den unbekannten Befehl', () => {
    const t = cardText(INTROS.terminal, 'admin');
    for (const w of ['Enter', 'help', 'help whoami', 'Tab', 'Pfeil', 'lexikon', 'man', 'unbekannter Befehl macht nichts kaputt']) expect(t, w).toContain(w);
  });

  it('Dateien-Karte: Optionen mit Minus und help, ohne Fotos, Dokumente, privat', () => {
    const text = allStyles(INTROS.dateien);
    expect(cardText(INTROS.dateien, 'admin')).toMatch(/Minus/);
    expect(cardText(INTROS.dateien, 'admin')).toMatch(/help/);
    expect(cardText(INTROS.dateien, 'admin')).toContain('/home/kim/Musik');
    expect(text).not.toMatch(/Fotos|Dokumente|privat/i);
    expect(text).toMatch(/Schublade/);
  });

  it('Netzwerk-Karte: keine Adresse oder Portnummer aus Mission 3, Beispiele nur aus 198.51.100.0/24 und 203.0.113.0/24', () => {
    const text = allStyles(INTROS.netzwerk);
    const ports = new Set(KISTE_DEVICES.flatMap((d) => d.ports.map((p) => String(p.port))));
    for (const n of text.match(/\b\d+\b/g) ?? []) expect(ports.has(n), `Port ${n}`).toBe(false);
    for (const ip of text.match(/\b\d+\.\d+\.\d+\.\d+\b/g) ?? []) expect(ip, ip).toMatch(/^(198\.51\.100|203\.0\.113)\.\d+$/);
    expect(text).not.toMatch(/\b10\.0\.0\.|192\.0\.2\./);
    for (const d of KISTE_DEVICES) {
      expect(text, d.ip).not.toContain(d.ip);
      expect(text, d.name).not.toContain(d.name);
    }
    expect(text).not.toMatch(/router dns|Kamera/i);
    // Keine Dienstnamen der Kiste (dns, http, telnet …) als Wort.
    for (const svc of new Set(KISTE_DEVICES.flatMap((d) => d.ports.map((p) => p.service)))) expect(text, svc).not.toMatch(new RegExp(`\\b${svc}\\b`, 'i'));
    // ping und Router nie im selben Schritt: „ping den Router“ wäre schon der erste Schritt der Lösung.
    for (const style of STYLES) {
      INTROS.netzwerk.steps.forEach((_, i) => {
        const t = stepText(INTROS.netzwerk, i, style);
        expect(/\bping\b/i.test(t) && /Router/.test(t), `Schritt ${i + 1} (${style})`).toBe(false);
      });
    }
    // Bilder der Bilderliste (D15): Fachwort neben dem Bild.
    const admin = cardText(INTROS.netzwerk, 'admin');
    expect(admin).toMatch(/IP-Adresse[^.]*Hausnummer/);
    expect(admin).toMatch(/Router[^.]*Postamt/);
    expect(admin).toMatch(/Erlaubnis/);
  });

  it('Verschlüsselungs-Karte: keine Verschiebung, kein Wort und kein Schlüssel aus Mission 4, kein „Tresor“', () => {
    const text = allStyles(INTROS.verschluesselung);
    const forbidden = new Set([NOTE_SHIFT, GRUSS_SHIFT].flatMap((s) => [((s % 26) + 26) % 26, (((-s) % 26) + 26) % 26]));
    expect([...forbidden].sort((a, b) => a - b)).toEqual([7, 11, 15, 19]);
    for (const n of text.match(/\d+/g) ?? []) expect(forbidden.has(Number(n) % 26), `Verschiebung ${n}`).toBe(false);
    const plain = (path: string, shift: number) => caesarShift((findNode(KISTE_ROOT, path)?.lines ?? []).map((l) => l.text).join('\n'), shift);
    const secretWords = [plain(UEBERGABE_PATHS.notiz, NOTE_SHIFT), plain(UEBERGABE_PATHS.gruss, GRUSS_SHIFT)]
      .join(' ')
      .split(/[^A-ZÄÖÜ]+/)
      .filter((w) => w.length >= 5);
    expect(secretWords.length).toBeGreaterThan(5);
    for (const w of secretWords) expect(text.toUpperCase(), w).not.toMatch(new RegExp(`\\b${w}\\b`));
    expect(text).not.toContain(BACKUP_KEY);
    expect(text).not.toMatch(new RegExp(CLUE_TRESOR, 'i'));
  });

  it('Verschlüsselungs-Karte: Postkarte in Geheimschrift, keine Geheimgruppe (Grooming-Leitplanke)', () => {
    const text = allStyles(INTROS.verschluesselung);
    for (const s of STYLES) expect(cardText(INTROS.verschluesselung, s), s).toMatch(/Postkarte in Geheimschrift/);
    expect(cardText(INTROS.verschluesselung, 'admin')).toMatch(/Absender:in und Empfänger:in/);
    expect(text).not.toMatch(/Freund:innen|Freunde|Eingeweihte|Geheimbund|Geheimsprache/i);
    expect(text).toMatch(/Kryptolabor/);
    expect(text).toMatch(/\bcaesar\b/);
  });
});

describe('Ein unbekannter Befehl, nie „Tippfehler“ (Didaktik-Review, Muss 2)', () => {
  it('„Tippfehler machen nichts kaputt“ steht nirgends', () => {
    const all = [
      ...IDS.map((id) => allStyles(INTROS[id])),
      ...Object.values(TEXTS).map((d) => (typeof d === 'string' ? d : Object.values(d).join(' '))),
      ...Object.values(UI),
      ...HANDBOOK.map((h) => [h.core, h.short, h.deep, ...(h.realLife ?? [])].join(' ')),
      ...ENCYCLOPEDIA.map((a) => [a.core, a.short, a.deep, ...(a.realLife ?? [])].join(' ')),
    ].join('\n');
    expect(all).not.toMatch(/Tippfehler[^.\n]*nichts kaputt/i);
    expect(entryText()).toMatch(/unbekannter Befehl macht nichts kaputt/);
  });
});
