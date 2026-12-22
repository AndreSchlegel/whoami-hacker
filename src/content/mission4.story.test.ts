import { reportFormActive } from '../logic/report';
import { describe, expect, it } from 'vitest';
import { restoreState } from '../engine/persistence';
import { SAVE_V8_AUSHANG, SAVE_V8_MELDEN, SAVE_V8_SCAN } from '../engine/fixtures/saveV8';
import { BACKUP_KEY, NOTE_CHECKSUM } from './de/uebergabe';
import type { GameState } from '../engine/types';
import { afterEnd, beatsOf } from '../test/story';
import { beat4, choose4, directM4, emit4, fails4, M4_INPUT, M4_STEPS, m4Reducer, mark4, playM4, term4, type Grenze4 } from '../test/m4';

const M4 = beatsOf('m4');
const isOverlayBeat = (id: string | undefined) => !!M4.find((b) => b.id === id)?.enter.some((e) => e.type === 'overlay' || e.type === 'rank');
const texts = (s: GameState) => s.messages.map((m) => m.textId);
const fromV8 = (raw: unknown) => m4Reducer(restoreState(raw, 1_000), { type: 'closeOverlay', now: 1_000 });

describe('4.11 Beats von Mission 4', () => {
  it('Reihenfolge der Beats', () => {
    expect(M4.map((b) => b.id)).toEqual(['m4-post', 'm4-auftrag', 'm4-anmelden', 'm4-notiz', 'm4-pruefsumme', 'm4-postfach', 'm4-grenze', 'm4-schluessel', 'm4-bericht', 'm4-abmelden', 'm4-neon']);
  });

  it.each(['a+b', 'a+c', 'b', 'c'] as Grenze4[])('Grenz-Weg %s spielt bis m4-neon, nie zwei Overlay-Beats hintereinander', (way) => {
    const states = playM4(directM4(), { way });
    const end = states.at(-1)!;
    expect(beat4(end)).toBe('m4-neon');
    expect(end.overlay).toBe('mission-4-end');
    const ids = states.map(beat4);
    for (let i = 1; i < ids.length; i++) expect(isOverlayBeat(ids[i]) && isOverlayBeat(ids[i - 1]) && ids[i] !== ids[i - 1]).toBe(false);
    expect(M4.filter((b) => isOverlayBeat(b.id)).map((b) => b.id)).toEqual(['m4-neon']);
    expect(end.flags).toContain(way.endsWith('b') ? 'm4.grenze.melden' : 'm4.grenze.warnen');
    expect(end.flags.includes('m4.grenze.lahmlegen')).toBe(way.startsWith('a'));
  });

  it.each(['user', 'admin', 'root'] as const)('Stil %s: gleicher Lösungsweg, Postfach je Stil', (style) => {
    const end = playM4(directM4({ style }), { way: 'b' }).at(-1)!;
    expect(beat4(end)).toBe('m4-neon');
    expect(end.crypto?.marked.length).toBe({ user: 2, admin: 3, root: 4 }[style]);
  });

  it('Freischaltungen je Beat: Caesar in 2, pruefsumme in 4, Postfach in 5, entschluessele in 7, Formular „Bericht verfassen“ in 8', () => {
    let s = directM4();
    expect(beat4(s)).toBe('m4-post');
    expect(s.apps).toEqual(expect.arrayContaining(['chat', 'browser', 'pinnwand', 'dateien']));
    expect(s.apps).not.toContain('kryptolabor');
    expect(s.commands).not.toContain('caesar');
    s = M4_STEPS.accept(s);
    expect(beat4(s)).toBe('m4-notiz');
    expect(s.apps).toEqual(expect.arrayContaining(['terminal', 'kryptolabor']));
    expect(s.commands).toEqual(expect.arrayContaining(['caesar', 'haeufigkeit']));
    expect(s.commands).not.toContain('pruefsumme');
    expect(s.handbook).toContain('caesar');
    expect(s.flags).toContain('m4.uebergabe');
    s = M4_STEPS.notiz(s);
    expect(beat4(s)).toBe('m4-pruefsumme');
    expect(s.commands).toContain('pruefsumme');
    expect(s.flags).not.toContain('m4.postfach');
    s = M4_STEPS.hash(s);
    expect(beat4(s)).toBe('m4-postfach');
    expect(s.flags).toContain('m4.postfach');
    expect(s.handbook).toContain('phishing');
    expect(s.commands).not.toContain('entschluessele');
    s = M4_STEPS.grenze(M4_STEPS.phishing(s), 'c');
    expect(beat4(s)).toBe('m4-schluessel');
    expect(s.commands).toContain('entschluessele');
    expect(reportFormActive(s)).toBeNull();
    s = M4_STEPS.decrypt(M4_STEPS.key(s));
    expect(beat4(s)).toBe('m4-bericht');
    // Das Formular liegt in der Mail-App unter „Bericht verfassen“ (design.md D17).
    expect(reportFormActive(s)?.id).toBe('botschaften');
    expect(s.flags).toEqual(expect.arrayContaining(['report.def:botschaften', 'm4.challenge']));
  });

  it('nach „Auftrag annehmen“ gibt es genau einen Tipp: den Chat', () => {
    const s = M4_STEPS.acceptOnly(directM4());
    expect(s.tip).toBe('tip.m4.chat');
  });

  it('Pixel und Kiwi schreiben im gemeinsamen Chat mit Namen, keine eigene Unterhaltung', () => {
    const s = M4_STEPS.accept(directM4());
    const own = s.messages.filter((m) => m.from === 'kiwi' || m.from === 'pixel');
    expect(own.length).toBeGreaterThanOrEqual(3);
    for (const m of own) expect(m.conv).toBe('nyx');
    expect(texts(s)).toEqual(expect.arrayContaining(['nyx.m4.kiwi', 'kiwi.m4.hello', 'pixel.m4.hello']));
  });

  it.each([
    ['scan', SAVE_V8_SCAN, 'nyx.m4.memory.scan'],
    ['aushang', SAVE_V8_AUSHANG, 'nyx.m4.memory.aushang'],
    ['melden', SAVE_V8_MELDEN, 'nyx.m4.memory.melden'],
  ])('Erinnerung an die Grenz-Wahl aus Mission 3 (%s), genau eine', (_n, raw, key) => {
    const s = M4_STEPS.accept(fromV8(raw));
    expect(texts(s).filter((t) => t.startsWith('nyx.m4.memory'))).toEqual([key]);
  });

  it('ohne Wahl (Direkteinstieg) keine Erinnerung', () => {
    expect(texts(M4_STEPS.accept(directM4())).some((t) => t.startsWith('nyx.m4.memory'))).toBe(false);
  });
});

describe('Keine Aktion wirkt vor ihrem Beat (Review M3, Punkt 1)', () => {
  it('vor „Auftrag annehmen“: Dateien ohne Uebergabe, kein Kryptolabor, keine Krypto-Befehle', () => {
    const s = directM4();
    const r = term4(s, M4_INPUT.caesar);
    expect(beat4(r)).toBe('m4-post');
    expect(r.flags.some((f) => f.startsWith('caesar.'))).toBe(false);
  });

  it('caesar 7 vorher bringt nichts; Prüfsumme vergleichen vor Beat 4 wirkt nicht', () => {
    let s = M4_STEPS.accept(directM4());
    // Ein manipulierter oder alter Stand kennt pruefsumme schon: Vergleichen wirkt trotzdem erst ab Beat 4.
    s = { ...s, commands: [...s.commands, 'pruefsumme', 'entschluessele'] };
    const r = term4(term4(s, M4_INPUT.hashReal), M4_INPUT.hashFake);
    expect(r.crypto?.verified).toEqual([]);
    expect(r.flags).not.toContain('hash.match:backup');
    expect(beat4(r)).toBe('m4-notiz');
    const d = term4(r, `entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY}`);
    expect(d.crypto?.decrypted).toEqual([]);
  });

  it('Markieren im Postfach vor Beat 5 und mail.blocked vorher wirken nicht', () => {
    const s = M4_STEPS.notiz(M4_STEPS.accept(directM4()));
    expect(mark4(s, 'speicher')).toBe(s);
    expect(beat4(emit4(s, 'phish.done'))).toBe('m4-pruefsumme');
  });

  it('Schlüssel-Wahl und Entschlüsseln vor Beat 7 wirken nicht; ••• ohne Karte bringt nichts', () => {
    let s = M4_STEPS.phishing(M4_STEPS.hash(M4_STEPS.notiz(M4_STEPS.accept(directM4()))));
    expect(beat4(s)).toBe('m4-grenze');
    s = { ...s, commands: [...s.commands, 'entschluessele'] };
    expect(term4(s, M4_INPUT.decrypt).crypto?.decrypted).toEqual([]);
    expect(emit4(s, 'choice:m4-schluessel-telefon').clues).not.toContain('schluessel');
  });

  it('Gruß von Kiwi vor Beat 8 unsichtbar, nach dem Abschicken ohne Wirkung', () => {
    const atKey = M4_STEPS.grenze(M4_STEPS.phishing(M4_STEPS.hash(M4_STEPS.notiz(M4_STEPS.accept(directM4())))), 'b');
    const early = term4(M4_STEPS.key(atKey), M4_INPUT.gruss);
    expect(early.flags).not.toContain('caesar.read:gruss');
    const sent = M4_STEPS.report(M4_STEPS.decrypt(M4_STEPS.key(atKey)));
    const after = term4(sent, M4_INPUT.gruss);
    expect(after.flags).not.toContain('challenge.gruss');
    expect(texts(after)).not.toContain('kiwi.m4.gruss');
  });
});

describe('Notizen aus Mission 3 (Review S5)', () => {
  it('Direkteinstieg: ~/Notizen gibt es nicht; aus Mission 3 bleiben sie lesbar', () => {
    const direct = term4(M4_STEPS.accept(directM4()), 'cat ~/Notizen/anbieter.txt');
    expect(direct.terminal.lines.some((l) => l.key === 'path.unknown')).toBe(true);
    expect(JSON.stringify(direct.terminal)).not.toContain('192.0.2.53');
    const fromM3 = term4(M4_STEPS.accept(fromV8(SAVE_V8_SCAN)), 'cat ~/Notizen/anbieter.txt');
    expect(JSON.stringify(fromM3.terminal)).toContain('192.0.2.53');
  });
});

describe('Schlüssel getippt vor der Wahl (Review S1)', () => {
  it('wirkt nicht: Beat bleibt, Frage im Chat bleibt beantwortbar, kein Fehlversuch', () => {
    const atKey = M4_STEPS.grenze(M4_STEPS.phishing(M4_STEPS.hash(M4_STEPS.notiz(M4_STEPS.accept(directM4())))), 'b');
    const before = fails4(atKey);
    const s = term4(atKey, `entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY}`);
    expect(beat4(s)).toBe('m4-schluessel');
    expect(s.crypto?.decrypted).toEqual([]);
    expect(fails4(s)).toEqual(before);
    const after = term4(M4_STEPS.key(s), `entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY}`);
    expect(beat4(after)).toBe('m4-bericht');
  });
});

describe('Grenze, Schlüssel und Challenge', () => {
  const atGrenze = () => M4_STEPS.phishing(M4_STEPS.hash(M4_STEPS.notiz(M4_STEPS.accept(directM4()))));

  it('nach (a) stehen nur noch (b) und (c) zur Wahl, ohne Fehlversuch; kein Weg zurück zu (a)', () => {
    let s = atGrenze();
    expect(s.puzzle?.id).toBe('grenze-m4');
    s = choose4(s, 'm4-grenze-lahmlegen');
    expect(fails4(s)).toEqual([0, 0]);
    expect(texts(s)).toEqual(expect.arrayContaining(['raptor.m4.stopp', 'nyx.m4.lahmlegen']));
    const last = s.messages.at(-1)!;
    expect(last.choices).toEqual(['m4-grenze-melden', 'm4-grenze-warnen']);
    expect(() => choose4(s, 'm4-grenze-lahmlegen')).toThrow();
    expect(beat4(s)).toBe('m4-grenze');
    s = choose4(s, 'm4-grenze-warnen');
    expect(beat4(s)).toBe('m4-schluessel');
  });

  it('Schlüssel-Wahl: Mail und „alle“ zählen als Fehlversuch, danach bleibt nur das Telefon', () => {
    let s = M4_STEPS.grenze(atGrenze(), 'b');
    s = choose4(s, 'm4-schluessel-mail');
    s = choose4(s, 'm4-schluessel-alle');
    expect(fails4(s)).toEqual([2, 2]);
    expect(s.messages.at(-1)!.choices).toEqual(['m4-schluessel-telefon']);
    s = M4_STEPS.key(s);
    expect(s.clues).toContain('schluessel');
    expect(beat4(s)).toBe('m4-schluessel');
    expect(beat4(M4_STEPS.decrypt(s))).toBe('m4-bericht');
  });

  it('Beat 8 endet auch ohne Challenge; mit Challenge ist sie vorbelegt', () => {
    const without = playM4(directM4(), { way: 'c' }).at(-1)!;
    expect(beat4(without)).toBe('m4-neon');
    expect(without.flags).not.toContain('challenge.gruss');
    const withC = playM4(directM4(), { way: 'c', challenge: true }).at(-1)!;
    expect(withC.flags).toContain('challenge.gruss');
    expect(texts(withC)).toContain('kiwi.m4.gruss');
  });

  it('Lösung per Terminal mit ••• entspricht dem Kryptolabor; die gefälschte Datei bleibt unbrauchbar', () => {
    const s = M4_STEPS.key(M4_STEPS.grenze(atGrenze(), 'b'));
    const fake = term4(s, `entschluessele Downloads/webseite-backup-neu.kiste ${BACKUP_KEY}`);
    expect(fake.crypto?.decrypted).toEqual([]);
    expect(fails4(fake)).toEqual(fails4(s));
    expect(s.crypto?.verified).toEqual(['backup']);
    expect(NOTE_CHECKSUM).toMatch(/-/);
  });

  it('nach dem Overlay geht es in den nächsten Beat; ohne weitere Mission bleibt m4-neon', () => {
    const end = M4_STEPS.close(playM4(directM4()).at(-1)!);
    expect(beat4(end)).toBe(afterEnd('m4'));
    expect(end.overlay).toBeNull();
    expect(M4.at(-1)!.id).toBe('m4-neon');
  });
});
