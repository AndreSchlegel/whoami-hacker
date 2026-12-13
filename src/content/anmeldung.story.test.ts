import { describe, expect, it } from 'vitest';
import { BEATS } from './de/story';
import { createReducer, conditionsMet, DEFAULT_SETTINGS, initialState } from '../engine/reducer';
import type { Beat, GameState, Style } from '../engine/types';
import { afterHack } from '../test/states';
import { beatId, chooseOpen, directM2, M2_STEPS, m2Reducer, term } from '../test/m2';
import { AGPC_PATHS } from './de/agpc';
import { restoreState, serialize } from '../engine/persistence';
import { beat3, directM3, M3_STEPS, playM3, term3 } from '../test/m3';
import { beat4, directM4, M4_STEPS, term4 } from '../test/m4';
import { HINT_CHIPS } from './de/texts';

const T = 1_000;
const emit = (s: GameState, event: string) => m2Reducer(s, { type: 'emit', event, now: T });
const fails = (s: GameState) => s.puzzle?.totalFails ?? 0;

describe('2.5 Bedingung session', () => {
  it('{ session: host } und { session: own }, auch verneint', () => {
    expect(conditionsMet([], { session: 'ag-pc' }, 'ag-pc')).toBe(true);
    expect(conditionsMet([], { session: 'ag-pc' }, 'kiste-pc')).toBe(false);
    expect(conditionsMet([], { session: 'ag-pc' }, null)).toBe(false);
    expect(conditionsMet([], { session: 'own' }, null)).toBe(true);
    expect(conditionsMet([], { session: 'own' }, 'ag-pc')).toBe(false);
    expect(conditionsMet([], { session: 'own', not: true }, 'ag-pc')).toBe(true);
    expect(conditionsMet(['x'], [{ flag: 'x' }, { session: 'ag-pc' }], 'ag-pc')).toBe(true);
    expect(conditionsMet(['x'], [{ flag: 'x' }, { session: 'ag-pc' }], null)).toBe(false);
  });

  it('Effekte mit session greifen im Reducer nach der aktiven Sitzung', () => {
    const story: Beat[] = [{ id: 'a', enter: [{ type: 'flag', flag: 'eigen', if: { session: 'own' } }, { type: 'flag', flag: 'fremd', if: { session: 'ag-pc' } }], until: ['nie'] }];
    const r = createReducer(story);
    const s = r(initialState(), { type: 'newGame', settings: DEFAULT_SETTINGS, now: T });
    expect(s.flags).toContain('eigen');
    expect(s.flags).not.toContain('fremd');
  });
});

describe('5.2 m9-pwmanager: nichts wirkt vor seinem Beat', () => {
  it.each(['user', 'admin', 'root'] as Style[])('Stil %s: Werkstatt → Passwort-Manager → Bericht', (style) => {
    let s = afterHack({ style });
    expect(s.apps).not.toContain('pwmanager');
    expect(s.handbook).not.toContain('passwort-manager');
    // Frühes Ereignis: bewirkt nichts.
    s = emit(s, 'pwmanager.setup');
    expect(s.flags).not.toContain('m1.pwmanager');
    s = emit(emit(s, 'workshop.sorted'), 'workshop.passphrase');
    expect(BEATS[s.beat].id).toBe('m9-pwmanager');
    expect(s.apps).toContain('pwmanager');
    expect(s.newApps).toContain('pwmanager');
    expect(s.handbook).toContain('passwort-manager');
    expect(s.puzzle?.id).toBe('pwsetup');
    s = emit(s, 'pwmanager.setup');
    expect(BEATS[s.beat].id).toBe('m10-report');
    expect(fails(s)).toBe(0);
  });
});

describe('6.3 Fehlerklasse „vor dem Beat“ in Mission 2', () => {
  const atFinden = () => M2_STEPS.accept(directM2());

  it('Ab- und Wiederanmelden mitten in der Mission erledigt m2-abmelden nicht', () => {
    let s = M2_STEPS.findFile(atFinden());
    s = M2_STEPS.login(M2_STEPS.logout(s));
    expect(s.remote?.host).toBe('ag-pc');
    s = M2_STEPS.check(M2_STEPS.report(M2_STEPS.process(M2_STEPS.grenze(M2_STEPS.hidden(s), 'c'))));
    expect(beatId(s)).toBe('m2-abmelden');
    expect(s.flags).not.toContain('m2.abgemeldet');
    expect(s.messages.at(-1)?.textId).toBe('nyx.m2.abmelden');
  });

  it('vor dem Bericht abgemeldet: Abmelde-Schritt sofort erledigt, ohne Nyx-Aufforderung', () => {
    let s = M2_STEPS.report(M2_STEPS.process(M2_STEPS.grenze(M2_STEPS.hidden(M2_STEPS.findFile(atFinden())), 'c')));
    s = M2_STEPS.logout(s);
    s = M2_STEPS.check(s);
    expect(beatId(s)).toBe('m2-glow');
    expect(s.messages.some((m) => m.textId === 'nyx.m2.abmelden')).toBe(false);
  });

  it('m2-anmelden: schon angemeldet beim Betreten (Wiederholung) → erledigt; ohne Sitzung wartet der Beat', () => {
    const only = M2_STEPS.acceptOnly(directM2());
    expect(beatId(only)).toBe('m2-anmelden');
    expect(beatId(M2_STEPS.login(only))).toBe('m2-finden');
  });

  it('root-Challenge grep bleibt bis zum Abschicken lösbar, auch nach Ab- und Anmelden', () => {
    let s = M2_STEPS.process(M2_STEPS.grenze(M2_STEPS.hidden(M2_STEPS.findFile(atFinden())), 'c'));
    s = M2_STEPS.login(M2_STEPS.logout(s));
    s = M2_STEPS.challenge(s);
    expect(s.flags).toContain('challenge.autostart');
  });
});

describe('7.1/7.2 Missionen 3 und 4', () => {
  it('Mission 3 mit gelernter Anmeldung: Nyx nur ein Satz; im Direkteinstieg die Erklärung', () => {
    const direct = M3_STEPS.acceptOnly(directM3());
    expect(beat3(direct)).toBe('m3-anmelden');
    expect(direct.messages.at(-1)?.textId).toBe('nyx.anmelden.kiste.m3');
  });

  it('Anmeldung aus Mission 3 erledigt m4-anmelden nicht; repariertes Netz bleibt; kiste.example erreichbar', () => {
    const end3 = playM3(directM3()).at(-1)!;
    expect(beat3(end3)).toBe('m3-flare');
    expect(end3.remote).toBeNull();
    let s = M3_STEPS.close(end3);
    expect(beat4(s)).toBe('m4-post');
    s = M4_STEPS.acceptOnly(s);
    expect(beat4(s)).toBe('m4-anmelden');
    expect(s.messages.at(-1)?.textId).toBe('nyx.m4.anmelden');
    s = M4_STEPS.login(s);
    expect(beat4(s)).toBe('m4-notiz');
    expect(s.net?.dns).toBe('isp-dns');
    s = term4(s, 'ping kiste.example');
    expect(s.terminal.lines.at(-1)?.kind).not.toBe('err');
    expect(fails(s)).toBe(0);
  });

  it('M3: verbinde mit dem Zugang aus M2 geht nicht (Freigabe beendet), ohne Fehlversuch', () => {
    const s = term3(M3_STEPS.acceptOnly(directM3()), 'verbinde ag-pc');
    expect(s.login).toBeNull();
    expect(fails(s)).toBe(0);
  });
});

describe('7.6/8.3 Chips laufen ohne Fehlversuch', () => {
  it.each([
    ['M2', () => M2_STEPS.acceptOnly(directM2({ style: 'user' })), term, 'login-ag'],
    ['M3', () => M3_STEPS.acceptOnly(directM3({ style: 'user' })), term3, 'login-kiste'],
    ['M4', () => M4_STEPS.acceptOnly(directM4({ style: 'user' })), term4, 'login-kiste'],
  ] as const)('%s: Anmelde-Chip startet die Anmeldung', (_n, start, run, puzzle) => {
    const s0 = start();
    expect(s0.puzzle?.id).toBe(puzzle);
    for (const chip of HINT_CHIPS[puzzle][3]!) {
      const s = run(s0, chip);
      expect(s.login).not.toBeNull();
      expect(fails(s)).toBe(0);
    }
  });

  it('M4 Abmelde-Chip trennen beendet die Mission', () => {
    let s = M4_STEPS.accept(directM4({ style: 'user' }));
    s = { ...s, beat: BEATS.findIndex((b) => b.id === 'm4-bericht') };
    s = M4_STEPS.check(M4_STEPS.report(s));
    expect(beat4(s)).toBe('m4-abmelden');
    expect(s.puzzle?.id).toBe('logout');
    s = term4(s, HINT_CHIPS.logout[3]![0]);
    expect(beat4(s)).toBe('m4-neon');
    expect(fails(s)).toBe(0);
  });
});

describe('8.5 Anmelde-Rückmeldungen zählen nie als Fehlversuch', () => {
  it.each(['user', 'admin', 'root'] as Style[])('Stil %s: dreimal getippt, falsche Geräte, Abbrechen: kein Fehlversuch, kein Stilwechsel-Vorschlag', (style) => {
    let s = M2_STEPS.acceptOnly(directM2({ style }));
    for (const cmd of ['verbinde', 'verbinde 8.8.8.8', 'verbinde 10.0.0.50', 'verbinde kiste-pc', 'verbinde ag-cp', 'ssh ag@ag-pc', 'ls']) s = term(s, cmd);
    for (let i = 0; i < 3; i++) {
      s = term(s, 'verbinde ag-pc');
      s = m2Reducer(s, { type: 'loginTyped' });
      s = m2Reducer(s, { type: 'loginAbort' });
    }
    expect(fails(s)).toBe(0);
    expect(s.puzzle?.styleSuggested ?? false).toBe(false);
    expect(s.overlay).toBeNull();
    expect(beatId(s)).toBe('m2-anmelden');
  });
});

describe('Review M1: trennen mitten im Beat verliert keine Zustimmung', () => {
  const toGrenze = () => M2_STEPS.hidden(M2_STEPS.findFile(M2_STEPS.accept(directM2())));

  it.each([false, true])('abgemeldet „Lena fragen“, wieder anmelden, logins.txt lesbar (Neuladen dazwischen: %s)', (reload) => {
    let s = M2_STEPS.logout(toGrenze());
    expect(beatId(s)).toBe('m2-grenze');
    expect(s.remote).toBeNull();
    s = chooseOpen(s, 'grenze-fragen');
    expect(s.devices.find((d) => d.host === 'ag-pc')?.granted).toEqual([AGPC_PATHS.kopie]);
    if (reload) s = restoreState(serialize(s), T);
    s = M2_STEPS.login(s);
    expect(s.remote?.granted).toEqual([AGPC_PATHS.kopie]);
    s = term(s, `cat ${AGPC_PATHS.logins}`);
    expect(beatId(s)).toBe('m2-prozess');
    expect(fails(s)).toBe(0);
  });

  it('jeder Schritt von Mission 2 bleibt nach trennen und erneutem Anmelden lösbar', () => {
    const relog = (s: GameState) => M2_STEPS.login(M2_STEPS.logout(s));
    let s = relog(M2_STEPS.accept(directM2()));
    s = relog(M2_STEPS.findFile(s));
    s = relog(M2_STEPS.hidden(s));
    s = relog(M2_STEPS.grenze(s, 'a+b'));
    s = relog(M2_STEPS.process(s));
    s = M2_STEPS.logout(M2_STEPS.check(M2_STEPS.report(s)));
    expect(beatId(s)).toBe('m2-glow');
  });

  it('Mission 3 und 4: trennen und erneut anmelden in jedem Schritt', () => {
    const relog3 = (s: GameState) => M3_STEPS.login(M3_STEPS.logout(s));
    let s = relog3(M3_STEPS.accept(directM3()));
    s = relog3(M3_STEPS.where(s));
    s = relog3(M3_STEPS.ports(s));
    s = relog3(M3_STEPS.grenze(s, 'a+b'));
    s = relog3(M3_STEPS.dns(s));
    s = M3_STEPS.logout(M3_STEPS.check(M3_STEPS.report(s)));
    expect(beat3(s)).toBe('m3-flare');
    const relog4 = (x: GameState) => M4_STEPS.login(M4_STEPS.logout(x));
    let m = relog4(M4_STEPS.accept(directM4()));
    m = relog4(M4_STEPS.notiz(m));
    m = relog4(M4_STEPS.hash(m));
    m = relog4(M4_STEPS.phishing(m));
    m = relog4(M4_STEPS.grenze(m, 'a+b'));
    m = relog4(M4_STEPS.key(m));
    m = relog4(M4_STEPS.decrypt(m));
    m = M4_STEPS.logout(M4_STEPS.check(M4_STEPS.report(m)));
    expect(beat4(m)).toBe('m4-neon');
  });
});

describe('Review M4: Erlaubnis-Blöcke nennen Weitergabe-Verbot und Ende der Freigabe', () => {
  it.each(['ag-anfrage', 'kiste-anfrage', 'kiste-uebergabe'] as const)('%s', async (id) => {
    const { MAILS } = await import('./de/mails');
    const p = MAILS[id].permission ?? '';
    expect(p).toMatch(/mit dem geteilten Zugang/);
    expect(p).toMatch(/Nicht erlaubt: den Zugang weitergeben\./);
    expect(p).toMatch(/Die Freigabe endet mit dem Auftrag\./);
  });
});

describe('Review S1: Der Chat-Tipp bleibt, bis er gesehen ist; danach der Anmelde-Tipp', () => {
  it.each([
    ['M2', () => M2_STEPS.acceptOnly(directM2()), term, 'tip.m2.chat'],
    ['M3', () => M3_STEPS.acceptOnly(directM3()), term3, 'tip.m3.chat'],
    ['M4', () => M4_STEPS.acceptOnly(directM4()), term4, 'tip.m4.chat'],
  ] as const)('%s', (_n, start, run, chatTip) => {
    let s = start();
    expect(s.tip).toBe(chatTip);
    s = run(s, `verbinde ${s.access.find((a) => a.active)!.id === 'm2-ag-pc' ? 'ag-pc' : 'kiste-pc'}`);
    expect(s.login).not.toBeNull();
    expect(s.tip).toBe(chatTip);
    // Chat-Tipp gesehen → jetzt der Anmelde-Tipp, genau einmal.
    s = m2Reducer(s, { type: 'dismissTip' });
    expect(s.tip).toBe('tip.login.manager');
    s = m2Reducer(s, { type: 'dismissTip' });
    expect(s.tip).toBeNull();
  });

  it('wer sofort über den Passwort-Manager anmeldet, behält den Chat-Tipp', () => {
    const s = M2_STEPS.accept(directM2());
    expect(s.remote?.host).toBe('ag-pc');
    expect(s.tip).toBe('tip.m2.chat');
  });
});

describe('Review S3/S4: keine Kürzung mit inhaltlichem Verlust', () => {
  it('Direkteinstieg M4 erklärt Passwort-Manager wie M3; zurückgeholte Sätze stehen da', async () => {
    const { TEXTS } = await import('./de/texts');
    const { MAILS } = await import('./de/mails');
    const all = (k: keyof typeof TEXTS) => JSON.stringify(TEXTS[k]);
    expect(all('nyx.anmelden.kiste.m4')).toMatch(/Passwort-Manager/);
    expect(all('nyx.anmelden.kiste.m4')).not.toMatch(/neuen/);
    for (const id of ['ag-anfrage', 'kiste-anfrage'] as const) expect(JSON.stringify(MAILS[id].body)).toMatch(/Lies sie genau/);
    expect(all('nyx.m3.cam')).toMatch(/[Oo]ffen (bleiben|lassen) sollte/);
    expect(all('check.ag.gratis')).toMatch(/Prüft gemeinsam das Gerät/);
    expect(all('check.botschaften.absender')).toMatch(/am Handy lange drücken/);
    expect(all('nyx.m3.melden')).toMatch(/Ein Name wie Handy-von-Mia|ein Name wie Handy-von-Mia/);
    expect(all('nyx.m3.pixel')).toMatch(/Prüf seinen Code auf der Teamseite/);
  });
});
