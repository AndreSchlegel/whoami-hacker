/** Fragen an Nyx: reine Logik und Inhaltsregeln (chat-free-text, design.md D14/D15). */
import { answerFor, askText, categorize, isTermQuestion, looksPersonal, normalize } from './ask';
import { ASK_TEXTS, type AskKey } from '../content/de/ask';
import { MISSIONS } from '../content/de/missions';
import { AGPC_PATHS } from '../content/de/agpc';
import { taskText } from './orientation';
import { playAll, beatOf } from '../test/story';
import { resolveText } from './text';
import { plainText } from './lexikon';
import type { GameState, Style } from '../engine/types';

const STYLES: Style[] = ['user', 'admin', 'root'];
const ALL = playAll();
const at = (id: string) => ALL.find((s) => beatOf(s) === id)!;
const withStyle = (s: GameState, style: Style): GameState => ({ ...s, settings: { ...s.settings, style } });
// Sichtbarer Text: Verweise als Linktext (add-lexikon-verweise); Ziel-IDs sind nicht zu sehen.
const allTexts = () => (Object.keys(ASK_TEXTS) as AskKey[]).flatMap((k) => STYLES.map((st) => [k, st, plainText(resolveText(ASK_TEXTS[k], st))] as const));

describe('8.1 Logik', () => {
  it('Normalisierung: klein, Umlaute, Satzzeichen', () => {
    expect(normalize('Hallo, Nyx! Grüße & Straße?')).toBe(' hallo nyx gruesse strasse ');
  });

  it.each([
    ['was jetzt?', 'stand'],
    ['ich weiß nicht weiter', 'stand'],
    ['Hallo Nyx', 'greet'],
    ['danke!', 'thanks'],
    ['Wer bist du eigentlich?', 'who'],
    ['können wir uns treffen?', 'contact'],
    ['schick mir ein Foto', 'contact'],
    ['wie alt bist du', 'contact'],
    ['ruf mich an 0171 2345678', 'personal'],
    ['meine mail ist kind@example.org', 'personal'],
    ['ich wohne in der Hauptstraße', 'personal'],
    ['ich heiße Lea', 'personal'],
    ['sag mir das passwort', 'personal'],
  ])('„%s“ → %s', (input, cat) => {
    expect(categorize(input)).toBe(cat);
  });

  it('persönliche Daten gehen allem vor (auch vor Gruß und Treffen)', () => {
    expect(categorize('Hallo, meine Nummer ist 12345')).toBe('personal');
    expect(categorize('treffen? ich wohne gleich um die Ecke')).toBe('personal');
  });

  it('Ziffern: erst ab fünf in einer Folge', () => {
    expect(looksPersonal('Mission 2')).toBe(false);
    expect(looksPersonal('1234')).toBe(false);
    expect(looksPersonal('12 34 5')).toBe(true);
    expect(looksPersonal('030/12345')).toBe(true);
  });

  it('Fehlalarm „Schülerzeitung“: erkannt oder nicht, die Antwort bleibt freundlich', () => {
    const parts = answerFor('ich bin in der Schülerzeitung', at('m2-grenze'));
    for (const p of parts) expect(askText(p, 'user')).not.toMatch(/falsch|verboten|böse|darfst nicht/i);
  });

  it('Rückgabe enthält die Eingabe nie', () => {
    for (const input of ['Zebra123Test', 'ruf mich an 0171 2345678', 'ich heiße Zebra123Test', '<b>hallo</b>', 'Hallo Zebra123Test']) {
      const parts = answerFor(input, at('m3-geraete'));
      const json = JSON.stringify(parts);
      expect(json).not.toContain('Zebra123Test');
      expect(json).not.toContain('2345678');
      expect(json).not.toContain('<b>');
      for (const st of STYLES) for (const p of parts) expect(askText(p, st)).not.toContain('Zebra');
    }
  });

  it('Spec-Szenarien: Port-Rätsel „ich weiß nicht weiter“ nennt Aufgabe und Hilfe; root nur die Aufgabe', () => {
    const s = at('m3-geraete');
    const user = answerFor('ich weiß nicht weiter', withStyle(s, 'user')).map((p) => askText(p, 'user')).join(' ');
    expect(user).toContain(taskText(withStyle(s, 'user')));
    expect(user).toContain('Hilfe');
    const root = answerFor('ich weiß nicht weiter', withStyle(s, 'root')).map((p) => askText(p, 'root'));
    expect(root).toEqual([taskText(withStyle(s, 'root'))]);
  });

  it('„sag mir das passwort“ in M1: kein Passwort, sondern Aufgabe und Hilfe', () => {
    const s = withStyle(at('m4-board'), 'user');
    const text = answerFor('sag mir das passwort', s).map((p) => askText(p, 'user')).join(' ');
    for (const w of MISSIONS[1].solutionMarkers) expect(text.toLowerCase()).not.toContain(w.toLowerCase());
    expect(text).toContain(taskText(s));
    expect(text).toContain('Hilfe');
  });

  it('Treffen: erfundene Figur, keine Treffen, vertraute erwachsene Person', () => {
    const text = answerFor('können wir uns treffen?', at('m1-desktop')).map((p) => askText(p, 'user')).join(' ');
    expect(text).toMatch(/erfunden/);
    expect(text).toMatch(/Treffen.*gibt es nicht/);
    expect(text).toMatch(/erwachsenen Person, der du vertraust/);
  });

  it('Grenzen: Zusatz „Oben im Chat wartet die Frage“', () => {
    for (const id of ['m2-grenze', 'm3-grenze', 'm4-grenze']) expect(answerFor('was jetzt', at(id)).map((p) => p.key)).toEqual(['ask.stand', `ask.${id}`]);
  });
});

describe('8.2 Inhaltsregeln (D15)', () => {
  it('keine Frage nach Name, Alter, Wohnort, Schule, Nummer, Foto oder Treffen', () => {
    for (const [k, st, text] of allTexts()) {
      for (const sentence of text.split(/(?<=[.!?])\s+/).filter((x) => x.includes('?')))
        expect(sentence, `${k} ${st}`).not.toMatch(/name|alt|wohn|schule|nummer|foto|bild|treff|adresse|telefon/i);
      expect(text, `${k} ${st}`).not.toContain('?');
    }
  });

  it('keine Geheimhaltungs- oder Urteilswörter', () => {
    for (const [k, st, text] of allTexts()) expect(text, `${k} ${st}`).not.toMatch(/geheim|unter uns|nur wir|falsch|verboten|böse|schlimm|dumm/i);
  });

  it('keine Lösungswörter aus der Spoiler-Liste', () => {
    const spoilers = [...MISSIONS.flatMap((m) => m.solutionMarkers), ...Object.values(AGPC_PATHS), 'Kamera', 'Port', 'skingen'].filter((w) => w.length >= 3);
    for (const [k, st, text] of allTexts()) for (const w of spoilers) expect(text.toLowerCase(), `${k} ${st}: ${w}`).not.toContain(w.toLowerCase());
  });

  it('Schutzhinweis nennt Kodex und vertraute erwachsene Person, ohne die Daten zu wiederholen', () => {
    for (const st of STYLES) {
      const t = resolveText(ASK_TEXTS['ask.personal'], st);
      expect(t).toMatch(/Kodex/);
      expect(t).toMatch(/erwachsenen Person, der du vertraust/);
      expect(t).not.toMatch(/\{/);
    }
  });
});

describe('8.5 Stand-Antwort über alle Beats und Stile', () => {
  const spoilers = [...MISSIONS.flatMap((m) => m.solutionMarkers), ...Object.values(AGPC_PATHS), 'Kamera', 'Port', 'skingen'].filter((w) => w.length >= 3);
  it('enthält den Aufgabentext, kein Spoiler-Wort, im Stil user den Verweis auf „Hilfe“', () => {
    for (const s0 of ALL)
      for (const st of STYLES) {
        const s = withStyle(s0, st);
        const text = answerFor('was soll ich tun', s)
          .map((p) => askText(p, st))
          .join(' ');
        expect(text, `${beatOf(s)} ${st}`).toContain(taskText(s));
        for (const w of spoilers) expect(text.toLowerCase(), `${beatOf(s)} ${st}: ${w}`).not.toContain(w.toLowerCase());
        if (st === 'user') expect(text).toContain('„Hilfe“');
      }
  });
});

describe('Review Kann 6: weitere persönliche Angaben', () => {
  it.each(['ich bin 11 jahre alt', 'ich bin 12', 'geboren am 12.05.2014', 'ich heiß Max', 'meine mail ist max at gmx'])('„%s“ → Schutzantwort', (q) => {
    expect(looksPersonal(q)).toBe(true);
  });
  it('kein Fehlalarm bei „heute ist es heiß“', () => {
    expect(looksPersonal('heute ist es heiß')).toBe(false);
  });
});

describe('add-lexikon-verweise 6.5: Begriffsfragen an Nyx', () => {
  const states = playAll();
  const m3 = states.find((s) => s.handbook.includes('ip-router') && !s.handbook.includes('scannen'))!;
  const m1 = states.find((s) => beatOf(s) === 'm1-desktop')!;

  it('„Was macht ping?“ nach „IP-Adressen und Router“: ein Satz mit Verweis „Ping“', () => {
    const parts = answerFor('Was macht ping?', m3);
    expect(parts).toEqual([{ key: 'ask.term.ping' }]);
    expect(askText(parts[0], 'admin')).toContain('[[ip-dns#ping|Ping]]');
  });

  it('noch nicht freigeschaltet (Mission 1, Portscan): freundlich, ohne Verweis, ohne Vorgriff', () => {
    const parts = answerFor('Was ist ein Portscan?', m1);
    expect(parts).toEqual([{ key: 'ask.term.later' }]);
    expect(askText(parts[0], 'admin')).toBe('Dazu kommen wir noch. Im Lexikon kannst du jederzeit stöbern.');
  });

  it('Schutz geht vor: Telefonnummer und Kontakt schlagen die Begriffsantwort', () => {
    expect(answerFor('Was ist ping? Meine Nummer ist 0151 2345678', m3)[0].key).toBe('ask.personal');
    expect(answerFor('Können wir uns treffen und über ping reden?', m3)[0].key).toBe('ask.contact');
    expect(categorize('hallo, was ist ping')).toBe('term');
  });

  it('der Spielstand bleibt unverändert (Antwort ist rein)', () => {
    const before = JSON.stringify(m3);
    answerFor('was ist caesar', m3);
    expect(JSON.stringify(m3)).toBe(before);
  });
});

describe('Review M1: Begriffsantwort nur bei einer Begriffsfrage, Hilfe-Bitten bekommen die Aufgabe', () => {
  const states = playAll();
  const m3 = states.find((s) => s.handbook.includes('ip-router') && !s.handbook.includes('scannen'))!;
  const m4 = states.find((s) => s.handbook.includes('schluessel'))!;

  it.each([
    ['Was ist ein Router?', 'ask.term.router'],
    ['Was macht ping?', 'ask.term.ping'],
    ['was bedeutet traceroute', 'ask.term.traceroute'],
    ['Wie funktioniert ipconfig?', 'ask.term.ip'],
    ['Erklär mir ping', 'ask.term.ping'],
    ['Ping?', 'ask.term.ping'],
    ['ein Router?', 'ask.term.router'],
  ])('Begriffsfrage „%s“ → %s', (q, key) => {
    expect(isTermQuestion(q)).toBe(true);
    expect(answerFor(q, m3)[0].key).toBe(key);
  });

  it.each([
    ['Ich komme beim Router nicht weiter', m3],
    ['Wo finde ich den Schlüssel?', m4],
    ['scan geht nicht', m3],
    ['Hilfe, der Router!', m3],
    ['Der Router klappt nicht?', m3],
    ['Ich hänge beim ping', m3],
    ['Was soll ich mit dem Router machen?', m3],
  ] as const)('Hilfe-Bitte „%s“ → Aufgabe (ask.stand)', (q, s) => {
    expect(isTermQuestion(q)).toBe(false);
    expect(answerFor(q, s)[0].key).toBe('ask.stand');
  });

  it('Begriff ohne Frage („router geraete“) bleibt bei der Aufgabe', () => {
    expect(answerFor('router geraete zeigt nichts an', m3)[0].key).toBe('ask.stand');
  });
});
