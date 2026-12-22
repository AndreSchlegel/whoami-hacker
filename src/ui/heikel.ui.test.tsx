/** Schutzrahmen mit den echten Missionen 7 und 8, je als mittlere und als letzte Mission (Aufgaben 4.4, 7.1, 7.2 bzw. 6.1, 6.2). */
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BEATS } from '../content/de/story';
import { MISSIONS } from '../content/de/missions';
import { TEXTS } from '../content/de/texts';
import { UI } from '../content/de/ui';
import { GameProvider, useGame } from '../engine/GameContext';
import { exportCode, saveLocal, STORAGE_KEY, TAB_KEY } from '../engine/persistence';
import type { GameState, MissionId } from '../engine/types';
import { endBeat } from '../logic/sensitive';
import { decodeCode } from '../logic/saveCodec';
import { directSensitive, M7_WAY } from '../test/m7';
import { M8_WAY } from '../test/m8';
import { M98_BEATS, m98Def } from '../test/m99';
import { missionStart } from '../test/states';
import { say } from '../test/heikel';
import { App } from './App';

const NOW = 1_700_000_000_000;
type Id = 'm7' | 'm8';
const WAY = { m7: M7_WAY, m8: M8_WAY };
let game: ReturnType<typeof useGame>;
const Probe = () => {
  game = useGame();
  return null;
};

let restore: () => void = () => undefined;
/** Schneidet die Geschichte nach `id` ab und hängt für „mittlere Mission“ eine einfache Folgemission an. */
function arrange(id: MissionId, follow: boolean) {
  const [beats, missions] = [[...BEATS], [...MISSIONS]];
  BEATS.splice(BEATS.findIndex((b) => b.id === endBeat(id)) + 1, Infinity, ...(follow ? M98_BEATS : []));
  MISSIONS.splice(MISSIONS.findIndex((m) => m.id === id) + 1, Infinity, ...(follow ? [m98Def] : []));
  Object.assign(TEXTS, { 'm98.aufgabe': 'Schau in den nächsten Auftrag.' });
  Object.assign(UI, { 'mission.m98.title': 'Mission 98: Danach', 'mission.m98.teaser': 'Folgt.' });
  restore = () => {
    BEATS.splice(0, Infinity, ...beats);
    MISSIONS.splice(0, Infinity, ...missions);
    for (const k of ['m98.aufgabe']) delete (TEXTS as Record<string, unknown>)[k];
    for (const k of ['mission.m98.title', 'mission.m98.teaser']) delete (UI as Record<string, unknown>)[k];
    restore = () => undefined;
  };
}
const net = { fetch: vi.fn(), XMLHttpRequest: vi.fn(), WebSocket: vi.fn(), EventSource: vi.fn() };
beforeEach(() => {
  vi.spyOn(Date, 'now').mockReturnValue(NOW);
  for (const [k, v] of Object.entries(net)) vi.stubGlobal(k, v);
});
afterEach(() => {
  restore();
  for (const v of Object.values(net)) {
    expect(v).not.toHaveBeenCalled();
    v.mockClear();
  }
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const local = () => localStorage.getItem(STORAGE_KEY);
const decoded = async (s: GameState) => JSON.stringify(await decodeCode(await exportCode(s)));
const beat = () => BEATS[game.state.beat]?.id;
const open = (state?: GameState) => {
  if (state) saveLocal(state);
  const user = userEvent.setup();
  return { user, ...render(<GameProvider><Probe /><App /></GameProvider>) };
};
type User = ReturnType<typeof userEvent.setup>;
const click = (user: User, name: string | RegExp) => user.click(screen.getByRole('button', { name }));
async function toGate(user: User) {
  await click(user, 'Weiterspielen');
  await click(user, /^Aufgabe:/);
  await click(user, 'Auftragsmappe öffnen');
  await click(user, 'Auftrag ansehen');
  return screen.getByRole('dialog', { name: 'Bevor du anfängst' });
}
const altQ = () => fireEvent.keyDown(document.activeElement ?? window, { altKey: true, code: 'KeyQ', key: 'œ' });
/** Wörter, die nach dem Ausstieg nirgends stehen dürfen. */
const CONTENT = { m7: /Robin|Mobbing|Übungsraum|Gruppenchat|Meldestelle/, m8: /Levin|Wolke77|Übungsraum|Nur unter uns|sexuell/ };

describe.each([
  ['m7', 'mittlere', true],
  ['m7', 'letzte', false],
  ['m8', 'mittlere', true],
  ['m8', 'letzte', false],
] as Array<[Id, string, boolean]>)('%s als %s Mission', (id, _n, follow) => {
  beforeEach(() => arrange(id, follow));

  it('Nach jeder Aktion stehen localStorage und Export-Code am Tor; Spielen, Lesen und Überspringen an jedem Beat enden gleich', async () => {
    const gate = directSensitive(id);
    const results: string[] = [];
    const finish = async (unmount: () => void) => {
      expect([game.session, sessionStorage.getItem(TAB_KEY)]).toEqual([null, null]);
      results.push(await decoded(game.saved));
      unmount();
      localStorage.clear();
      sessionStorage.clear();
    };
    // Ganz gespielt.
    const played = open(gate);
    await toGate(played.user);
    const T = local();
    const code = await decoded(game.saved);
    await click(played.user, 'Spielen');
    for (const [at, actions] of WAY[id]) {
      expect(beat()).toBe(at);
      for (const a of actions) {
        act(() => game.act(a));
        if (beat() !== endBeat(id) && game.session) {
          expect(local(), at).toBe(T);
          expect(await decoded(game.saved), at).toBe(code);
        }
        expect(document.querySelector('.hint-offer')).toBeNull();
      }
    }
    expect(game.ended).toBe(id);
    expect(screen.getByRole('dialog', { name: say(`end.${id}.title`) })).toBeInTheDocument();
    await click(played.user, 'Zum Laptop zurück');
    await finish(played.unmount);
    // Lesen und Überspringen am Tor.
    for (const way of [['Nur das Wichtigste lesen', 'Fertig'], ['Überspringen', 'Weiter']]) {
      const { user, unmount } = open(gate);
      await toGate(user);
      for (const b of way) await click(user, b);
      await finish(unmount);
    }
    // Raus und überspringen an jedem Beat.
    for (let n = 0; n < WAY[id].length; n++) {
      const { user, unmount } = open(gate);
      await toGate(user);
      await click(user, 'Spielen');
      for (const [, actions] of WAY[id].slice(0, n)) for (const a of actions) act(() => game.act(a));
      expect(beat()).toBe(WAY[id][n][0]);
      altQ();
      expect(document.body.textContent, WAY[id][n][0]).not.toMatch(CONTENT[id]);
      expect(local()).toBe(T);
      await click(user, 'Weiterspielen');
      await click(user, 'Auftrag überspringen');
      await click(user, 'Weiter');
      await finish(unmount);
    }
    expect(results).toHaveLength(3 + WAY[id].length);
    expect(new Set(results).size).toBe(1);
  }, 60_000);
});

describe.each(['m7', 'm8'] as Id[])('%s im Schutzrahmen', (id) => {
  it('Vorwarnung wie geprüft; „Lesen“ zeigt den Lesetext, „Überspringen“ die Schutzkarte', async () => {
    const { user } = open(directSensitive(id));
    const d = await toGate(user);
    expect(d).toHaveTextContent(`In diesem Auftrag geht es um ${say(`warn.${id}.topic`)}. Alle Figuren und Nachrichten sind erfunden. ${say(`warn.${id}.note`)} Du kannst jederzeit aufhören oder überspringen. Niemand fragt, warum. Unter „Hilfe für dich“ steht, wer dir im echten Leben hilft.`);
    await click(user, 'Nur das Wichtigste lesen');
    for (const p of say(`essentials.${id}`).split('\n')) expect(screen.getByRole('dialog')).toHaveTextContent(p);
    await user.keyboard('{Escape}');
    await click(user, /^Aufgabe:/);
    await click(user, 'Auftragsmappe öffnen');
    await click(user, 'Auftrag ansehen');
    await click(user, 'Überspringen');
    expect(screen.getByRole('dialog')).toHaveTextContent(say(`schutzkarte.${id}`));
  });

  it('Neuladen im selben Tab setzt jeden Beat fort, ein neuer Tab beginnt am Tor', async () => {
    const gate = directSensitive(id);
    const first = open(gate);
    await toGate(first.user);
    await click(first.user, 'Spielen');
    first.unmount();
    for (const [at, actions] of WAY[id]) {
      const { user, unmount } = open();
      expect(document.body.textContent).not.toMatch(CONTENT[id]);
      await click(user, 'Weiterspielen');
      await user.click(within(screen.getByRole('dialog', { name: 'Dein Auftrag ist noch offen.' })).getByRole('button', { name: 'Weiterspielen' }));
      expect([beat(), game.session?.id]).toEqual([at, id]);
      const tab = sessionStorage.getItem(TAB_KEY)!;
      unmount();
      // Tab geschlossen: Der dauerhafte Stand kennt nur das Tor.
      sessionStorage.clear();
      const fresh = open();
      expect([beat(), game.session]).toEqual([`${id}-tor`, null]);
      fresh.unmount();
      sessionStorage.setItem(TAB_KEY, tab);
      const again = open();
      for (const a of actions) act(() => game.act(a));
      again.unmount();
    }
  }, 60_000);

  it('Direkteinstieg lässt einen vorhandenen Spielstand bis „Spielen“ unverändert', async () => {
    const { user } = open(missionStart());
    const before = local();
    await click(user, 'Mission wählen');
    await click(user, new RegExp(id === 'm7' ? 'Mission 7' : 'Mission 8'));
    await click(user, 'Ja, Spielstand ersetzen');
    await click(user, 'Weiter');
    await click(user, /Kodex|annehmen|Ich/);
    await user.type(screen.getByRole('textbox'), 'Nova');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog', { name: 'Bevor du anfängst' })).toBeInTheDocument();
    await click(user, 'Überspringen');
    await click(user, 'Weiter');
    expect(screen.getByRole('button', { name: 'Neues Spiel' })).toBeInTheDocument();
    expect(local()).toBe(before);
  });

  it('Hilfe-Knopf zeigt den festen Satz, bietet den Chat nur an, wenn es ihn gibt', async () => {
    const { user } = open(directSensitive(id));
    await toGate(user);
    await click(user, 'Spielen');
    await click(user, 'Hilfe');
    const panel = screen.getByRole('dialog', { name: 'Tipps' });
    expect(panel).toHaveTextContent(say(`hint.${id}.frei`));
    expect(!!within(panel).queryByRole('button', { name: /Chat/ })).toBe(id === 'm7');
  });

  it('„Noch einmal lesen“ in der Mappe zeigt Lesetext, Schutzkarte und Abschluss', async () => {
    const { user } = open(directSensitive(id));
    await toGate(user);
    await click(user, 'Überspringen');
    await click(user, 'Weiter');
    await click(user, /^Rang: Neon/);
    const folder = screen.getByRole('region', { name: 'Auftragsmappe' });
    expect(folder).toHaveTextContent(say(`folder.${id}`));
    await click(user, /^Noch einmal lesen/);
    const text = screen.getByRole('dialog', { name: id === 'm7' ? /^Mission 7/ : /^Mission 8/ }).textContent!;
    expect(text).toContain(say(`schutzkarte.${id}`));
    expect(text).toContain(id === 'm7' ? say('end.m7.lagen.betroffen') : say('end.m8.text'));
  });
});

it('Kette 7 → 8: Mission 8 beginnt nicht von allein, sondern wieder am Tor in der Mappe', async () => {
  const { user } = open(directSensitive('m7'));
  await toGate(user);
  await click(user, 'Spielen');
  for (const [, actions] of M7_WAY) for (const a of actions) act(() => game.act(a));
  expect(game.ended).toBe('m7');
  await click(user, 'Zum Laptop zurück');
  expect([beat(), game.session]).toEqual(['m8-tor', null]);
  expect(sessionStorage.getItem(TAB_KEY)).toBeNull();
  const T = local();
  await click(user, /^Aufgabe:/);
  if (!screen.queryByRole('button', { name: 'Auftrag ansehen' })) await click(user, 'Auftragsmappe öffnen');
  await click(user, 'Auftrag ansehen');
  expect(screen.getByRole('dialog', { name: 'Bevor du anfängst' })).toHaveTextContent(say('warn.m8.topic'));
  await click(user, 'Spielen');
  expect([beat(), game.session?.id]).toEqual(['m8-anfang', 'm8']);
  for (const [at, actions] of M8_WAY) {
    expect(beat()).toBe(at);
    expect(local()).toBe(T);
    for (const a of actions) act(() => game.act(a));
  }
  expect(game.ended).toBe('m8');
  await click(user, 'Zum Laptop zurück');
  expect(game.session).toBeNull();
  expect(await decoded(game.saved)).not.toMatch(/uebungsraum|m[78]-(sam|karte|weg|gruppen)/);
});
