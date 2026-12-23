import { act as rtlAct, render, screen, within } from '@testing-library/react';
import { PasswortManagerApp } from './apps/PasswortManager';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameProvider, useGame } from '../engine/GameContext';
import { exportCode, restoreState, serialize } from '../engine/persistence';
import { decodeCode } from '../logic/saveCodec';
import { SAVE_V8_AUSHANG, SAVE_V8_MELDEN, SAVE_V8_SCAN } from '../engine/fixtures/saveV8';
import { BACKUP_KEY, NOTE_CHECKSUM } from '../content/de/uebergabe';
import type { ChoiceId, GameState, Style } from '../engine/types';
import { M4_INPUT, M4_STEPS, beat4, choose4, directM4, m4Reducer, mark4, term4, type Grenze4 } from '../test/m4';
import { KryptolaborApp } from './apps/Kryptolabor';
import { KistePostApp } from './apps/KistePost';
import { NET_COMMANDS } from '../logic/missionStart';

const NOW = 1_000;
const close = (s: GameState) => m4Reducer(s, { type: 'closeOverlay', now: NOW });
const setStyle = (s: GameState, style: Style) => m4Reducer(s, { type: 'setSettings', settings: { style }, now: NOW });
/** `kiste.example` erreichbar: Seite frei und DNS des Anbieters (Ergebnis von Mission 3). */
const kisteReachable = (s: GameState) => s.pages.includes('kiste-home') && s.net?.dns === 'isp-dns';

describe('6.1 Durchspiel Mission 4 je Stil ab dem v8-Stand vom Ende von Mission 3', () => {
  const CASES: Array<[Style, Grenze4, unknown, string]> = [
    ['user', 'a+b', SAVE_V8_SCAN, 'nyx.m4.memory.scan'],
    ['admin', 'b', SAVE_V8_AUSHANG, 'nyx.m4.memory.aushang'],
    ['root', 'c', SAVE_V8_MELDEN, 'nyx.m4.memory.melden'],
    ['admin', 'a+c', SAVE_V8_AUSHANG, 'nyx.m4.memory.aushang'],
  ];

  it.each(CASES)('Stil %s, Grenz-Weg %s: Stilwechsel im Postfach, Neuladen nach Prüfsumme und Entschlüsseln, Ende auf Neon', (style, way, save, memory) => {
    let s = restoreState(save, NOW);
    expect(s.overlay).toBe('mission-3-end');
    s = setStyle(close(s), style);
    expect(beat4(s)).toBe('m4-post');
    expect(kisteReachable(s)).toBe(true);
    s = M4_STEPS.accept(s);
    expect(s.messages.filter((m) => m.textId.startsWith('nyx.m4.memory')).map((m) => m.textId)).toEqual([memory]);
    expect(kisteReachable(s)).toBe(true);
    s = M4_STEPS.hash(M4_STEPS.notiz(s));
    // Neuladen nach dem Prüfsummen-Vergleich.
    s = restoreState(serialize(s), NOW);
    expect(s.crypto?.verified).toEqual(['backup']);
    expect(beat4(s)).toBe('m4-postfach');
    // Stilwechsel mitten im Postfach-Rätsel: erst eine Mail, dann user → root, dann alle des neuen Stils.
    s = mark4(s, 'speicher');
    s = setStyle(s, style === 'root' ? 'user' : 'root');
    s = M4_STEPS.phishing(s);
    expect(beat4(s)).toBe('m4-grenze');
    s = setStyle(s, style);
    s = M4_STEPS.grenze(s, way);
    expect(beat4(s)).toBe('m4-schluessel');
    s = M4_STEPS.decrypt(M4_STEPS.key(s));
    // Neuladen nach dem Entschlüsseln.
    s = restoreState(serialize(s), NOW);
    expect(s.crypto?.decrypted).toEqual(['backup']);
    expect(beat4(s)).toBe('m4-bericht');
    expect(kisteReachable(s)).toBe(true);
    s = M4_STEPS.logout(M4_STEPS.check(M4_STEPS.report(s)));
    expect(s.rank).toBe(4);
    expect(s.overlay).toBe('mission-4-end');
    expect(beat4(s)).toBe('m4-neon');
    expect(kisteReachable(s)).toBe(true);
  });

  it('Stilwechsel user → root im Postfach: die zusätzlichen Phishing-Mails müssen noch markiert werden', () => {
    let s = M4_STEPS.hash(M4_STEPS.notiz(M4_STEPS.accept(setStyle(close(restoreState(SAVE_V8_SCAN, NOW)), 'user'))));
    s = mark4(s, 'speicher');
    s = setStyle(s, 'root');
    s = mark4(s, 'gewinn');
    expect(beat4(s)).toBe('m4-postfach');
    s = mark4(mark4(s, 'chef'), 'doppel');
    expect(beat4(s)).toBe('m4-grenze');
  });
});

describe('6.2 Direkteinstieg Mission 4', () => {
  it('Stil admin bis m4-neon, ohne Erinnerungszeile und ohne Netz-Befehle', () => {
    let s = directM4({ style: 'admin' });
    expect(s.rank).toBe(3);
    expect(s.flags).toEqual(['start.direct', 'start.direct:m4', 'pwmanager.setup']);
    s = M4_STEPS.accept(s);
    expect(s.messages.some((m) => m.textId.startsWith('nyx.m4.memory'))).toBe(false);
    s = M4_STEPS.decrypt(M4_STEPS.key(M4_STEPS.grenze(M4_STEPS.phishing(M4_STEPS.hash(M4_STEPS.notiz(s))), 'b')));
    s = M4_STEPS.logout(M4_STEPS.check(M4_STEPS.report(s)));
    expect(beat4(s)).toBe('m4-neon');
    expect(s.overlay).toBe('mission-4-end');
    expect(s.commands.filter((c) => NET_COMMANDS.includes(c))).toEqual([]);
    expect(s.apps).not.toContain('netzkarte');
  });
});

/** Teststeuerung: Spielzustand lesen und Aktionen außerhalb von Labor und Mail auslösen (Chat, Bericht). */
let api: ReturnType<typeof useGame> | null = null;
function Ctl() {
  api = useGame();
  return null;
}

describe('6.3 Spielarten', () => {
  it('Stil user nur mit Kryptolabor und Mail-App, ohne getippte Befehle', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={M4_STEPS.accept(directM4({ style: 'user', effects: false }))}>
        <KryptolaborApp />
        <KistePostApp />
        <PasswortManagerApp />
        <Ctl />
      </GameProvider>,
    );
    const state = () => api!.state;
    const choose = (id: string) => {
      const msg = [...state().messages].reverse().find((m) => m.choices?.includes(id as ChoiceId) && !state().chosen[m.id])!;
      return rtlAct(async () => api!.act({ type: 'choose', messageId: msg.id, choiceId: id as ChoiceId }));
    };
    // Caesar-Rad auf 7 und anwenden; die Prüfsumme aus der Ausgabe auf die Pinnwand legen.
    screen.getByRole('spinbutton', { name: 'Verschiebung' }).focus();
    await user.keyboard('{ArrowUp}'.repeat(7));
    await user.click(screen.getByRole('button', { name: 'Anwenden' }));
    expect(beat4(state())).toBe('m4-pruefsumme');
    await user.click(screen.getByRole('button', { name: new RegExp(NOTE_CHECKSUM) }));
    // Prüfsumme: Wert von der Pinnwand, echtes Backup und Datei aus der Mail prüfen.
    await user.click(screen.getByRole('tab', { name: 'Prüfsumme' }));
    await user.click(screen.getByRole('button', { name: 'Von der Pinnwand übernehmen' }));
    await user.click(screen.getByRole('button', { name: 'Prüfen' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Datei' }), 'backup-neu');
    await user.click(screen.getByRole('button', { name: 'Prüfen' }));
    expect(beat4(state())).toBe('m4-postfach');
    // Postfach der Kiste: beide Phishing-Mails markieren.
    for (const subject of [/Webspeicher/, /Konzertkarten/]) {
      await user.click(within(screen.getByRole('list', { name: 'Mails im Postfach der Kiste' })).getByRole('button', { name: subject }));
      await user.click(screen.getByRole('button', { name: 'Als Phishing markieren' }));
      await user.click(screen.getByRole('button', { name: 'Absender' }));
      await user.click(screen.getByRole('button', { name: 'Als Phishing markieren' }));
    }
    expect(beat4(state())).toBe('m4-grenze');
    await choose('m4-grenze-warnen');
    await choose('m4-schluessel-telefon');
    await user.click(screen.getByRole('tab', { name: 'Schlüssel' }));
    await user.selectOptions(screen.getAllByRole('combobox', { name: 'Datei' })[0], 'backup');
    await user.click(screen.getByRole('button', { name: 'Schlüssel von der Pinnwand einsetzen' }));
    expect(beat4(state())).toBe('m4-bericht');
    await rtlAct(async () => {
      api!.emit('report.sent:botschaften');
      api!.emit('check.closed:botschaften');
    });
    // Abmelden im Passwort-Manager (remote-login), ohne getippten Befehl.
    await user.click(screen.getByRole('button', { name: 'Abmelden' }));
    expect(beat4(state())).toBe('m4-neon');
    expect(state().overlay).toBe('mission-4-end');
    // Alle Befehle kamen aus dem Labor bzw. der Anmeldung; der Schlüssel steht nur maskiert im Verlauf.
    expect(state().terminal.history).toEqual([
      'verbinde kiste-pc',
      'caesar 7 ~/Uebergabe/notiz-technik-ag.txt',
      `pruefsumme ~/Uebergabe/webseite-backup.kiste ${NOTE_CHECKSUM}`,
      `pruefsumme ~/Downloads/webseite-backup-neu.kiste ${NOTE_CHECKSUM}`,
      'entschluessele ~/Uebergabe/webseite-backup.kiste •••',
      'trennen',
    ]);
  });

  it('Stil root nur mit getippten Befehlen, Markieren im Postfach ausgenommen', () => {
    let s = M4_STEPS.accept(directM4({ style: 'root' }));
    for (const cmd of ['cd Uebergabe', 'cat LIESMICH.txt', 'haeufigkeit notiz-technik-ag.txt', 'caesar 7 notiz-technik-ag.txt']) s = term4(s, cmd);
    for (const cmd of ['pruefsumme webseite-backup-alt.kiste ' + NOTE_CHECKSUM, 'pruefsumme webseite-backup.kiste ' + NOTE_CHECKSUM, 'pruefsumme ~/Downloads/webseite-backup-neu.kiste ' + NOTE_CHECKSUM]) s = term4(s, cmd);
    expect(beat4(s)).toBe('m4-postfach');
    for (const id of ['speicher', 'gewinn', 'chef', 'doppel']) s = mark4(s, id);
    s = choose4(s, 'm4-grenze-melden');
    s = choose4(s, 'm4-schluessel-telefon');
    s = term4(s, `entschluessele webseite-backup.kiste ${BACKUP_KEY}`);
    expect(beat4(s)).toBe('m4-bericht');
    s = term4(s, 'caesar 11 gruss-von-kiwi.txt');
    expect(s.flags).toContain('challenge.gruss');
    s = M4_STEPS.logout(M4_STEPS.check(M4_STEPS.report(s)));
    expect(beat4(s)).toBe('m4-neon');
    expect(s.terminal.history.join('\n')).not.toContain(BACKUP_KEY);
  });
});

describe('6.4 Netzwerk- und Speicherprüfung', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keine Netzwerkanfragen, auch nicht bei angeklickten Links und Anhängen im Postfach', async () => {
    const spies = { fetch: vi.fn(), XMLHttpRequest: vi.fn(), WebSocket: vi.fn(), EventSource: vi.fn() };
    for (const [k, v] of Object.entries(spies)) vi.stubGlobal(k, v);
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    const user = userEvent.setup();
    render(
      <GameProvider initial={M4_STEPS.hash(M4_STEPS.notiz(M4_STEPS.accept(directM4({ style: 'root', effects: false }))))}>
        <KistePostApp />
      </GameProvider>,
    );
    for (const subject of [/Webspeicher/, /Neues Passwort/]) {
      await user.click(within(screen.getByRole('list', { name: 'Mails im Postfach der Kiste' })).getByRole('button', { name: subject }));
      await user.click(screen.getByRole('button', { name: /^(netzwelle|kiste)\.example\// }));
      await user.click(screen.getByRole('button', { name: 'Linkziel zeigen' }));
    }
    await user.click(within(screen.getByRole('list', { name: 'Mails im Postfach der Kiste' })).getByRole('button', { name: /Webspeicher/ }));
    await user.click(screen.getByRole('button', { name: /Öffnen/ }));
    expect(document.querySelectorAll('a[href]').length).toBe(0);
    for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
    open.mockRestore();
  });

  it('der Export-Code enthält keine Terminal-Eingaben, keinen Schlüssel und keine Check-Antworten', async () => {
    let s = M4_STEPS.accept(directM4({ style: 'root' }));
    s = M4_STEPS.grenze(M4_STEPS.phishing(M4_STEPS.hash(M4_STEPS.notiz(s))), 'c');
    s = term4(M4_STEPS.key(s), `entschluessele Uebergabe/webseite-backup.kiste ${BACKUP_KEY}`);
    s = M4_STEPS.logout(M4_STEPS.check(M4_STEPS.report(s)));
    const json = JSON.stringify(await decodeCode(await exportCode(s)));
    expect(json).not.toContain(BACKUP_KEY);
    for (const input of [M4_INPUT.caesar, M4_INPUT.hashReal, 'entschluessele Uebergabe', '•••']) expect(json).not.toContain(input);
    expect(json).not.toMatch(/check\.botschaften\.seen|nichts angeklickt/);
    expect(json).toContain('"crypto"');
  });
});
