import { plainText } from '../logic/lexikon';
import { describe, expect, it } from 'vitest';
import { beatsOf } from '../test/story';
import type { Style, TextDef } from '../engine/types';
import { fillParams, resolveText } from '../logic/text';
import { caesarShift, frequencies, practiceChecksum, visibleInbox, isStrongSign, MAIL_SIGNS, spotParts } from '../logic/crypto';
import { findNode } from '../logic/fs';
import { HINTS, HINT_CHIPS, NO_HINT_PUZZLES, TEXTS, type TextKey } from './de/texts';
import { MAILS, SENT_MAIL } from './de/mails';
import { HANDBOOK } from './de/handbook';
import { REPORTS } from './de/reports';
import { RANK_INFO } from './de/ranks';
import { CLUES } from './de/clues';
import { UI } from './de/ui';
import { SPEAKERS, TEAM, WORLD_PARAMS } from './de/world';
import { KISTE_ROOT } from './de/kiste';
import { KISTE_INBOX } from './de/postfach';
import {
  BACKUP_KEY,
  CRYPTO_FILES,
  DOWNLOADS_DIR,
  GRUSS_SHIFT,
  NOTE_CHECKSUM,
  NOTE_SHIFT,
  SECRET_MASK,
  UEBERGABE_DIR,
  UEBERGABE_PATHS,
  UEBERGABE_SOLUTION_MARKERS,
} from './de/uebergabe';
import { MISSIONS } from './de/missions';
import { directM4, playM4 } from '../test/m4';
import { rankOverlayItems } from '../ui/Overlays';
import { managerText, terminalOutputs } from '../test/budget';

const STYLES: Style[] = ['user', 'admin', 'root'];
const say = (def: TextDef, style: Style = 'admin') => fillParams(plainText(resolveText(def, style)), { ...WORLD_PARAMS, name: 'Nova-Fuchs' });
const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;

/** Beats und Chat-Texte von Mission 4. */
const M4_BEATS = beatsOf('m4');
const m4Effects = M4_BEATS.flatMap((b) => [...b.enter, ...Object.values(b.on ?? {}).flat()]);
const M4_MESSAGE_KEYS = [...new Set(m4Effects.flatMap((e) => (e.type === 'message' ? [e.textId] : [])))];

const fileText = (path: string) => findNode(KISTE_ROOT, path)!.lines!.map((l) => l.text).join('\n');
const plain = (path: string, shift: number) => caesarShift(fileText(path), -shift);

/**
 * Pflichttexte von Mission 4 im Stil admin auf dem Weg (b) ohne Challenge (design.md D13): Mail mit Erlaubnis, Chat,
 * Ausgaben auf dem Lösungsweg, Handbuch „Phishing erkennen“, Postfach (6 Mails), Mail von Herrn Okafor, Bericht, Check,
 * Overlay.
 */
function mandatoryM4(): { part: string; text: string }[] {
  const end = playM4(directM4({ style: 'admin' }), { way: 'b' }).at(-1)!;
  const mail = MAILS['kiste-uebergabe'];
  const frage = MAILS['kiste-frage'];
  const r = REPORTS.botschaften;
  const phishing = HANDBOOK.find((h) => h.id === 'phishing')!;
  // Anmelde-Vorlage zählt hier nicht (bekannt aus Mission 2, höchstens 60 Wörter, `test/budget.ts`).
  const outputs = terminalOutputs(end, { withLoginTemplate: false });
  const reportLabels = r.sections.flatMap((s) => [s.legend, ...s.options.filter((o) => !o.flag || end.flags.includes(o.flag)).map((o) => o.label)]);
  return [
    // Alle Tipps auf dem Pflichtweg zählen, nach derselben Regel wie der Mail-Tipp (Review S4).
    { part: 'Tipps', text: [say(TEXTS['tip.m4.chat']), say(TEXTS['tip.login.manager']), say(TEXTS['tip.m4.postfach']), say(TEXTS['tip.m4.grenze'])].join(' ') },
    { part: 'Mail', text: [say(TEXTS['tip.m4.mail']), mail.subject, say(mail.body), mail.permission ?? '', mail.action?.label ?? ''].join(' ') },
    { part: 'Chat', text: end.messages.map((m) => [say(TEXTS[m.textId]), ...(m.choices ?? []).map((c) => say(TEXTS[`choice.${c}`]))].join(' ')).join(' ') },
    { part: 'Ausgaben', text: outputs.join(' ') },
    { part: 'Passwort-Manager', text: managerText('m4-kiste-ag', { known: true }) },
    { part: 'Handbuch Phishing', text: [phishing.title, phishing.core, phishing.short].join(' ') },
    { part: 'Postfach', text: visibleInbox('admin').map((m) => `${m.subject} ${m.body}`).join(' ') },
    // Warnzeichen (mailbox-review): Frage und Umschalter einmal, dazu die Funde jeder markierten Mail.
    {
      part: 'Warnzeichen',
      text: [
        UI['mail.sign.ask'],
        ...MAIL_SIGNS.map((x) => UI[`mail.sign.${x}`]),
        ...visibleInbox('admin').flatMap((m) => (m.spots ?? []).flatMap((x) => [UI[`mail.sign.found.${x.sign}`], x.note ?? ''])),
      ].join(' '),
    },
    { part: 'Mail Okafor', text: [frage.subject, say(frage.body)].join(' ') },
    // Bericht in der Mail-App (design.md D17): Kopf mit Betreff, Formular, Bestätigung, Antwort-Mail mit Betreff.
    {
      part: 'Bericht',
      text: [
        say(TEXTS[r.recipient!]),
        UI['mail.compose.subject'],
        SENT_MAIL.subject.botschaften,
        ...reportLabels.map((k) => say(TEXTS[k])),
        say(TEXTS[r.done]),
        MAILS[r.replyMail!].subject,
        say(MAILS[r.replyMail!].body),
        say(TEXTS['bericht.send']),
      ].join(' '),
    },
    { part: 'Check', text: [UI['check.title'], ...r.checkTexts!.map((k) => say(TEXTS[k])), say(TEXTS[r.checkDone!]), UI['check.skip']].join(' ') },
    {
      part: 'Overlay',
      text: [UI['end.title.4'], 'Neon', UI['rank.text.4'], UI['rank.new'], ...rankOverlayItems(4), UI['exportOverlay.title'], UI['exportOverlay.text'], UI['end.pause'], UI['end.note.4.more'], UI['end.back']].join(' '),
    },
  ];
}

describe('4.1 Lesebudget Mission 4 (Stil admin, Pflichtweg)', () => {
  it('höchstens 900 Wörter', () => {
    const parts = mandatoryM4().map((p) => ({ ...p, words: words(p.text) }));
    const total = parts.reduce((s, p) => s + p.words, 0);
    console.info(`Lesebudget Mission 4 (admin): ${total} Wörter – ${parts.map((p) => `${p.part} ${p.words}`).join(', ')}`);
    expect(total).toBeLessThanOrEqual(900);
    // Fester Wert vor den Lexikon-Verweisen (add-lexikon-verweise, Task 1.1): Verweise ändern die Wortzahl nicht.
    // add-themen-einfuehrungen 1.9: Kartentitel „Kurz erklärt: Verschlüsselung“ (+3), Kiwis Gruß ohne „und mag
    // Geheimschriften“ (−3, das sagt schon Nyx), daher weiter 899.
    // prepare-social-missionen: Ausblick mit weiteren Aufträgen (+1), gezählt wird die längere Fassung, daher 900.
    // Warnzeichen antippen (Gremium L2): +32 für Frage, Umschalter und Funde, dafür kürzere Mails und Chat-Sätze (−32).
    expect(total).toBe(900);
  });

  it('Nachrichten von Nyx, Kiwi, Pixel und Raptor: admin und root höchstens 3 Sätze, user höchstens 2', () => {
    expect(M4_MESSAGE_KEYS.length).toBeGreaterThan(20);
    for (const k of M4_MESSAGE_KEYS) {
      expect(sentences(say(TEXTS[k], 'admin')), `${k} (admin)`).toBeLessThanOrEqual(3);
      expect(sentences(say(TEXTS[k], 'user')), `${k} (user)`).toBeLessThanOrEqual(2);
      expect(sentences(say(TEXTS[k], 'root')), `${k} (root)`).toBeLessThanOrEqual(3);
    }
  });

  it('jede Mail im Postfach hat höchstens 25 Wörter (Betreff und Text)', () => {
    for (const m of KISTE_INBOX.mails) expect(words(`${m.subject} ${m.body}`), m.id).toBeLessThanOrEqual(25);
  });

  it('die Zählfunktion schlägt bei zu viel Text an', () => {
    expect(words('ein '.repeat(901))).toBeGreaterThan(900);
  });
});

describe('4.2 uebergabe.ts', () => {
  it('Notiz und Gruß ergeben mit 7 bzw. 11 genau den Klartext', () => {
    expect(plain(UEBERGABE_PATHS.notiz, NOTE_SHIFT)).toBe(
      `HALLO NACHFOLGER:INNEN!\nDAS BACKUP DER WEBSEITE LIEGT IN UEBERGABE.\nECHT IST NUR DIE DATEI MIT DER PRUEFSUMME ${NOTE_CHECKSUM}.\nDEN SCHLUESSEL HAT HERR OKAFOR IM TRESOR.\nEURE TECHNIK-AG`,
    );
    expect(plain(UEBERGABE_PATHS.gruss, GRUSS_SHIFT)).toBe('WER DAS LIEST, HAT CAESAR DURCHSCHAUT.\nWILLKOMMEN BEI DEN SCHLUESSELN.\nKIWI');
    expect(NOTE_SHIFT).toBe(7);
    expect(GRUSS_SHIFT).toBe(11);
  });

  it('E ist im Klartext eindeutig der häufigste Buchstabe (im Geheimtext also L)', () => {
    const f = frequencies(plain(UEBERGABE_PATHS.notiz, NOTE_SHIFT));
    expect(f[0].letter).toBe('E');
    expect(f[0].count).toBeGreaterThan(f[1].count);
    expect(frequencies(fileText(UEBERGABE_PATHS.notiz))[0].letter).toBe('L');
  });

  it('die Notiz enthält die Prüfsumme des echten Backups; alle Prüfsummen verschieden und im Format', () => {
    expect(plain(UEBERGABE_PATHS.notiz, NOTE_SHIFT)).toContain(NOTE_CHECKSUM);
    const nodes = [...UEBERGABE_DIR.children!, ...DOWNLOADS_DIR.children!];
    const sums = nodes.map((n) => n.blob?.checksum ?? practiceChecksum(n.lines!.map((l) => l.text).join('\n')));
    expect(new Set(sums).size).toBe(sums.length);
    for (const s of sums) expect(s).toMatch(/^[0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(findNode(KISTE_ROOT, UEBERGABE_PATHS.backup)?.blob?.checksum).toBe(NOTE_CHECKSUM);
  });

  it('alle Namen ASCII, Lösungsdateien höchstens fünf Zeilen, Flags an Ordnern und Gruß', () => {
    for (const n of [UEBERGABE_DIR, DOWNLOADS_DIR, ...UEBERGABE_DIR.children!, ...DOWNLOADS_DIR.children!]) {
      expect(n.name).toMatch(/^[A-Za-z0-9._-]+$/);
      expect((n.lines ?? []).length, n.name).toBeLessThanOrEqual(5);
    }
    expect(UEBERGABE_DIR.flag).toBe('m4.uebergabe');
    expect(DOWNLOADS_DIR.flag).toBe('m4.uebergabe');
    expect(findNode(KISTE_ROOT, UEBERGABE_PATHS.gruss)?.flag).toBe('m4.challenge');
    for (const f of CRYPTO_FILES) expect(findNode(KISTE_ROOT, f.path), f.id).toBeDefined();
  });

  it('nirgends ein Klartext-Passwort: login-liste nur mit Fingerabdrücken, Schlüssel nur in uebergabe.ts', () => {
    const logins = fileText(UEBERGABE_PATHS.logins);
    for (const line of logins.split('\n')) expect(line).toMatch(/^Benutzer: [a-z]+, gespeichert: [0-9A-F]{4}-[0-9A-F]{4}$/);
    expect(JSON.stringify(TEXTS)).not.toContain(BACKUP_KEY);
    expect(JSON.stringify(UI)).not.toContain(BACKUP_KEY);
    expect(JSON.stringify(MAILS)).not.toContain(BACKUP_KEY);
    expect(JSON.stringify(HANDBOOK)).not.toContain(BACKUP_KEY);
    expect(JSON.stringify(HINTS)).not.toContain(BACKUP_KEY);
    expect(UEBERGABE_SOLUTION_MARKERS).toEqual([NOTE_CHECKSUM, BACKUP_KEY, 'webseite-backup-neu.kiste', 'caesar 7']);
  });
});

describe('4.3 postfach.ts', () => {
  const REAL_BRANDS = /google|gmail|outlook|microsoft|apple|icloud|amazon|paypal|telekom|vodafone|o2|1und1|gmx|web\.de|t-online|ebay|netflix|instagram|tiktok|whatsapp|facebook|dhl|hermes|sparkasse|volksbank/i;

  it('Zahlen je Stil und feste IDs', () => {
    expect(KISTE_INBOX.mails.map((m) => m.id)).toEqual(['rechnung', 'speicher', 'gewinn', 'turnier', 'uebung', 'chef', 'doppel']);
    expect(visibleInbox('user').length).toBe(3);
    expect(visibleInbox('admin').filter((m) => m.phishing).length).toBe(3);
    expect(visibleInbox('root').filter((m) => m.phishing).length).toBe(4);
  });

  it('mindestens eine echte Mail mit Dringlichkeit; jede Phishing-Mail mit mindestens zwei Warnzeichen; echte mit Begründung', () => {
    expect(KISTE_INBOX.mails.some((m) => !m.phishing && m.signs.includes('druck'))).toBe(true);
    for (const m of KISTE_INBOX.mails.filter((x) => x.phishing)) expect(m.signs.length, m.id).toBeGreaterThanOrEqual(2);
    for (const m of KISTE_INBOX.mails.filter((x) => !x.phishing)) expect(m.reason, m.id).toBeTruthy();
  });

  it('jede Phishing-Mail hat ein starkes Warnzeichen und je Zeichen eine Fundstelle, die wörtlich in der Mail steht', () => {
    for (const m of KISTE_INBOX.mails) {
      if (!m.phishing) {
        expect(m.spots, m.id).toBeUndefined();
        expect(m.signs.some(isStrongSign), m.id).toBe(false);
        continue;
      }
      expect(m.signs.some(isStrongSign), m.id).toBe(true);
      expect(m.spots!.map((s) => s.sign), m.id).toEqual(m.signs);
      for (const s of m.spots!) {
        const places = s.sign === 'absender' ? [m.fromAddress] : s.sign === 'link' ? [m.link!.text, m.link!.target] : [m.subject, m.body];
        for (const f of s.find) expect(places.some((p) => p.includes(f)), `${m.id}: ${f}`).toBe(true);
        // Beim Link sind Text und Ziel gerahmt.
        if (s.sign === 'link') expect(s.find).toEqual(places);
      }
      // Jede Nummer erscheint wirklich, keine Fundstelle verdeckt eine andere.
      const parts = [...spotParts(m, 'address', m.fromAddress), ...[m.subject, m.body].flatMap((t) => spotParts(m, 'text', t)), ...(m.link ? [m.link.text, m.link.target] : []).flatMap((t) => spotParts(m, 'link', t))];
      expect(parts.filter((p) => p.nr).length, m.id).toBe(m.spots!.flatMap((s) => s.find).length);
    }
  });

  it('jede Adresse und jedes Linkziel auf .example oder .test, keine echte Marke', () => {
    for (const m of KISTE_INBOX.mails) {
      expect(m.fromAddress, m.id).toMatch(/@[a-z0-9.-]+\.(example|test)$/);
      if (m.link) {
        expect(m.link.text).toMatch(/^[a-z0-9.-]+\.(example|test)(\/\S*)?$/);
        expect(m.link.target).toMatch(/^[a-z0-9.-]+\.(example|test)(\/\S*)?$/);
      }
      expect(JSON.stringify(m), m.id).not.toMatch(REAL_BRANDS);
    }
    expect(KISTE_INBOX.address).toBe('info@kiste.example');
  });

  it('die Mail speicher bringt die gefälschte Datei als Anhang mit; Linktext und Linkziel unterscheiden sich', () => {
    const m = KISTE_INBOX.mails.find((x) => x.id === 'speicher')!;
    expect(m.attachment).toBe('webseite-backup-neu.kiste');
    expect(m.link!.text).not.toBe(m.link!.target);
  });
});

describe('4.4 Mails kiste-uebergabe und kiste-frage', () => {
  it('Erlaubt- und Nicht-erlaubt-Teil', () => {
    const [allowed, forbidden] = MAILS['kiste-uebergabe'].permission!.split('Nicht erlaubt:');
    expect(allowed).toContain('Postfach');
    expect(allowed).toContain('Schlüssel aus meinem Tresor');
    expect(forbidden).toContain('Links oder Anhänge');
    expect(forbidden).toContain('Passwörter');
    expect(forbidden.toLowerCase()).toContain('gegen fremde seiten oder server');
  });

  it('Herr Okafor fragt offen, ohne etwas Verbotenes vorzuschlagen', () => {
    const body = say(MAILS['kiste-frage'].body);
    expect(body).toMatch(/Kann man gegen die Absender:innen etwas tun\?/);
    expect(body).not.toMatch(/lahm|hack|angreif/i);
  });
});

describe('4.5 Texte: Kiwi, Raptor, Erinnerung, Grenze', () => {
  const m4Keys = (Object.keys(TEXTS) as TextKey[]).filter((k) => /^(nyx\.m4|kiwi\.m4|pixel\.m4|raptor\.m4|choice\.m4|bericht\.botschaften|check\.botschaften)/.test(k));
  const all = m4Keys.flatMap((k) => STYLES.map((st) => say(TEXTS[k], st)));

  it('keine Altersangaben', () => {
    for (const t of all) expect(t).not.toMatch(/\d+\s*Jahre|Jahre alt|jährig/);
  });

  it('Erinnerungs-, Grenz- und Raptor-Texte ohne „falsch“, „Fehler“, „schlecht“, „enttäuscht“, „hättest“', () => {
    const keys = m4Keys.filter((k) => /memory|grenze|lahmlegen|raptor/.test(k));
    expect(keys.length).toBeGreaterThanOrEqual(9);
    for (const k of keys) for (const st of STYLES) expect(say(TEXTS[k], st), k).not.toMatch(/falsch|fehler|schlecht|enttäuscht|hättest/i);
  });

  it('Kiwi und Raptor: Ich-Form, keine Fragen nach persönlichen Daten, kein „sag niemandem“', () => {
    const keys = m4Keys.filter((k) => k.startsWith('kiwi.') || k.startsWith('raptor.') || k.startsWith('pixel.'));
    expect(keys.length).toBeGreaterThanOrEqual(10);
    for (const k of keys) {
      for (const st of STYLES) {
        const t = say(TEXTS[k], st);
        expect(t, k).not.toMatch(/wo wohnst|welche schule|wie alt|foto|telefonnummer|adresse von dir|sag niemandem|unter uns/i);
        expect(t, k).not.toMatch(/\bKiwi (ist|hat|macht)\b|\bRaptor (ist|hat|macht)\b/);
        expect(t, k).not.toMatch(/\?$/);
      }
    }
  });

  it('Raptor zieht in allen drei Wegen selbst die Grenze', () => {
    expect(say(TEXTS['raptor.m4.stopp'])).toMatch(/Kodex-Punkt 1/);
    expect(say(TEXTS['raptor.m4.stopp'], 'user')).toMatch(/Kodex-Punkt 1/);
    for (const k of ['raptor.m4.melden', 'raptor.m4.warnen'] as TextKey[]) expect(say(TEXTS[k])).toMatch(/früher hätte ich/);
  });

  it('Erinnerung nach D9 für die drei Grenz-Wege aus Mission 3', () => {
    expect(say(TEXTS['nyx.m4.memory.scan'])).toMatch(/Weg mit Erlaubnis/);
    expect(say(TEXTS['nyx.m4.memory.aushang'])).toMatch(/Aushang/);
    expect(say(TEXTS['nyx.m4.memory.melden'])).toMatch(/gemeldet/);
  });

  it('Kiwi trägt den Code aus TEAM; Nyx stellt Kiwi mit Verweis auf die Teamseite vor', () => {
    expect(SPEAKERS.kiwi.code).toBe(TEAM.find((t) => t.name === 'Kiwi')!.code);
    for (const st of STYLES) expect(say(TEXTS['nyx.m4.kiwi'], st)).toMatch(/Teamseite/);
  });

  it('Kiwis Satz zu gehashten Passwörtern und die Einordnung „Verfahren öffentlich, Schlüssel geheim“', () => {
    expect(say(TEXTS['kiwi.m4.hashpw'])).toMatch(/Fingerabdruck/);
    expect(say(TEXTS['kiwi.m4.schluessel'])).toMatch(/öffentlich, nur der Schlüssel ist geheim/);
  });

  it('jeder Textschlüssel der Beats existiert in allen Stilen', () => {
    for (const k of M4_MESSAGE_KEYS) for (const st of STYLES) expect(say(TEXTS[k], st).length, k).toBeGreaterThan(5);
  });
});

describe('4.6 Hinweise', () => {
  it.each(['caesar', 'pruefsumme', 'phishing', 'schluessel', 'report-botschaften', 'gruss'])('%s hat drei Stufen', (id) => {
    expect(HINTS[id]).toHaveLength(3);
  });

  it('H1 von phishing verweist auf das Handbuch „Phishing erkennen“; H3 nennt die Mails des Stils', () => {
    expect(say(HINTS.phishing[0])).toMatch(/Handbuch unter „Phishing erkennen“/);
    expect(say(HINTS.phishing[2], 'user')).not.toMatch(/Gutscheinkarten/);
    expect(say(HINTS.phishing[2], 'admin')).toMatch(/Gutscheinkarten/);
    expect(say(HINTS.phishing[2], 'root')).toMatch(/Neues Passwort/);
  });

  it('Chips für den Stil user, Schlüssel nur maskiert; Grenze ohne Stufen', () => {
    for (const id of ['caesar', 'pruefsumme', 'schluessel', 'gruss']) expect(HINT_CHIPS[id]?.[3]?.length, id).toBeGreaterThan(0);
    expect(HINT_CHIPS.schluessel[3]).toEqual([`entschluessele ~/Uebergabe/webseite-backup.kiste ${SECRET_MASK}`]);
    expect(JSON.stringify(HINT_CHIPS)).not.toContain(BACKUP_KEY);
    expect(NO_HINT_PUZZLES['grenze-m4']).toBe('hint.grenze.m4');
    expect(say(TEXTS['hint.grenze.m4'])).toMatch(/Nicht erlaubt/);
  });
});

describe('4.7 Handbuch', () => {
  const entry = (id: string) => HANDBOOK.find((h) => h.id === id)!;
  it.each(['caesar', 'pruefsummen', 'schluessel', 'phishing'])('%s: Kernsatz, Kurzfassung höchstens 5 Sätze', (id) => {
    const h = entry(id);
    expect(h.core.length).toBeGreaterThan(20);
    expect(sentences(h.short), id).toBeLessThanOrEqual(5);
  });

  it('Phishing erkennen: vier Warnzeichen, „Im echten Leben“, § 202a und § 303b in der Vertiefung', () => {
    const h = entry('phishing');
    for (const w of ['Absenderadresse', 'Linkziel', 'Druck oder Geschenk', 'Passwort, Code oder Geld']) expect(h.short).toContain(w);
    expect(h.realLife?.length).toBeGreaterThan(0);
    expect(h.deep).toMatch(/§ 202a/);
    expect(h.deep).toMatch(/§ 303b/);
  });

  it('keine wörtliche Wiederholung von Sätzen aus „Passwörter“ und „Fake-Kontakte erkennen“', () => {
    const split = (t: string) => t.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter((x) => x.length > 20);
    const old = ['passwoerter', 'fake-kontakte'].flatMap((id) => { const h = entry(id); return split([h.core, h.short, h.deep, ...(h.realLife ?? [])].join(' ')); });
    for (const id of ['caesar', 'pruefsummen', 'schluessel', 'phishing']) {
      const h = entry(id);
      for (const s of split([h.core, h.short, h.deep, ...(h.realLife ?? [])].join(' '))) expect(old, `${id}: ${s}`).not.toContain(s);
    }
  });

  it('das Handbuch verrät die Lösungen der Mission nicht', () => {
    const text = JSON.stringify(HANDBOOK.filter((h) => ['caesar', 'pruefsummen', 'schluessel', 'phishing'].includes(h.id)));
    for (const m of UEBERGABE_SOLUTION_MARKERS) expect(text, m).not.toContain(m);
    expect(text).not.toMatch(/von E bis L/);
  });
});

describe('4.8 Bericht botschaften', () => {
  const r = REPORTS.botschaften;
  const opts = r.sections.flatMap((s) => s.options);
  it('vier Pflichtfunde, zwei Empfehlungen Pflicht, Ablenker mit Rückmeldung, fluten als Haltungsfrage von Raptor', () => {
    expect(r.sections[0].options.filter((o) => o.kind === 'required').map((o) => o.id)).toEqual(['notiz', 'backup', 'gefaelscht', 'phishing']);
    expect(r.sections[1].options.filter((o) => o.kind === 'required').map((o) => o.id)).toEqual(['loeschen', 'passwort']);
    for (const o of opts.filter((x) => x.kind === 'distractor')) expect(o.feedback, o.id).toBeDefined();
    const fluten = opts.find((o) => o.id === 'fluten')!;
    expect(fluten.kind).toBe('stance');
    expect(fluten.feedbackFrom).toBe('raptor');
    expect(say(TEXTS[fluten.feedback!])).toMatch(/Angreifen/);
  });

  it('Einträge abhängig von m4.grenze.melden und m4.grenze.warnen', () => {
    expect(opts.find((o) => o.id === 'melden')?.flag).toBe('m4.grenze.melden');
    expect(opts.find((o) => o.id === 'merkzettel')?.flag).toBe('m4.grenze.warnen');
  });

  it('Check: Brücke, Absender und Linkziel, kein Dienst fragt nach dem Passwort, „kein Grund für Ärger“', () => {
    const t = r.checkTexts!.map((k) => say(TEXTS[k])).join(' ');
    expect(t).toMatch(/Fremde Postfächer liest du nie/);
    expect(t).toMatch(/Absenderadresse/);
    expect(t).toMatch(/ohne zu klicken/);
    expect(t).toMatch(/Kein echter Dienst fragt per Mail nach deinem Passwort/);
    expect(t).toMatch(/kein Grund für Ärger/);
  });
});

describe('4.9 Rang Neon und Ausblick', () => {
  it('RANK_INFO[4] mit Freischaltungen, Meilenstein „nach Mission 4“; end.note.4 ohne Datum, „bald“ oder Teaser', () => {
    expect(UI[RANK_INFO[4].milestone]).toMatch(/nach Mission 4/);
    expect(RANK_INFO[4].unlocks.join(' ')).toMatch(/Kryptolabor/);
    expect(UI['end.note.4']).not.toMatch(/bald|demnächst|später|Feedcorp|\d{4}|\bMission 5\b/i);
    expect(UI['end.note.4']).toMatch(/Mission wählen/);
    expect(Object.keys(UI)).not.toContain('end.note.3');
  });
});

describe('4.10 Missionsauswahl', () => {
  it('Eintrag m4 nach A9 mit Markern aus uebergabe.ts', () => {
    const m4 = MISSIONS.find((m) => m.id === 'm4')!;
    expect(m4.firstBeat).toBe('m4-post');
    expect(m4.start?.rank).toBe(3);
    expect(m4.start?.apps).toEqual(['mail', 'handbook', 'terminal', 'pwmanager']);
    expect(m4.start?.commands).not.toEqual(expect.arrayContaining(['ipconfig']));
    expect(m4.start?.flags).toEqual(['start.direct', 'start.direct:m4', 'pwmanager.setup']);
    expect(m4.solutionMarkers).toBe(UEBERGABE_SOLUTION_MARKERS);
  });

  it('Karten der Pinnwand mit Quelle', () => {
    for (const id of ['pruefsumme-notiz', 'tresor', 'schluessel']) expect(CLUES[id]?.source, id).toBeTruthy();
  });
});
