/** Prüfstand, Pinnwand-Gruppe, Aushang und Abschluss von Mission 6 über Rollen und zugängliche Namen (tasks.md Gruppe 5). */
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { GameProvider, useGame } from '../engine/GameContext';
import { restoreState, serialize } from '../engine/persistence';
import type { GameState, Settings, Style } from '../engine/types';
import { EMPFEHLUNGEN } from '../content/de/planino';
import { beat6, directM6, fails6, M6_STEPS as S, playM6, SCHALTER_LOESUNG, setSwitches, solve6 } from '../test/m6';
import { PruefstandApp } from './apps/Pruefstand';
import { PinnwandApp } from './apps/Pinnwand';
import { TerminalApp } from './apps/Terminal';
import { AushangM6 } from './AushangM6';
import { Desktop } from './Desktop';
import { MissionFolder } from './MissionFolder';
import { Overlays } from './Overlays';

let latest: GameState;
const Spy = () => {
  latest = useGame().state;
  return null;
};
function setup(ui: ReactNode, state: GameState) {
  const user = userEvent.setup();
  return { user, ...render(<GameProvider initial={state}>{ui}<Spy /></GameProvider>) };
}
/** Stand nach den ersten n Schritten. */
const after = (n: number, settings: Partial<Settings> = {}) =>
  [S.accept, S.login, S.ort, S.profil, S.irrtum, S.herkunft, S.geldweg, S.schalter, S.bogen].slice(0, n).reduce<GameState>((s, f) => f(s), directM6(settings));
const tabs = () => screen.getAllByRole('tab').map((t) => t.textContent!.trim());
const select = (name: string | RegExp) => screen.getByRole('combobox', { name });
const check = () => screen.getByRole('button', { name: 'Prüfen' });

describe('5.1 Profil', () => {
  it('zu Beginn nur die Ansicht „Profil“; ohne Belege steht da, wo man sie findet', () => {
    setup(<PruefstandApp />, after(3));
    expect(tabs()).toEqual(['Profil']);
    expect(screen.getByText(/Mitschnitt auf dem test-handy/)).toBeInTheDocument();
    expect(within(select('Wohnort, Beleg 1')).getAllByRole('option')).toHaveLength(1);
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('Ansichten kommen mit ihrem Schritt dazu, nichts ist als gesperrt angekündigt', () => {
    for (const [n, want] of [[5, ['Profil']], [6, ['Profil', 'Geldweg']], [7, ['Profil', 'Geldweg', 'Schalter']], [8, ['Profil', 'Geldweg', 'Schalter', 'Prüfbogen']]] as const) {
      const { unmount } = setup(<PruefstandApp />, after(n));
      expect(tabs(), String(n)).toEqual(want);
      unmount();
    }
  });

  it('user mit der Tastatur: vorgelegte Belege, gesammelte Zeilen zur Wahl, leer, falsch, richtig', async () => {
    const s = ['z16', 'z14', 'z18', 'z24'].reduce<GameState>((acc, z) => ({ ...acc, clues: [...acc.clues, `m6-${z}`] }), after(3, { style: 'user' }));
    const { user } = setup(<PruefstandApp />, s);
    expect(screen.getAllByText('(liegt schon da)')).toHaveLength(3);
    expect(screen.getAllByRole('combobox')).toHaveLength(3);
    expect(within(select('Hobby, Beleg 2')).getAllByRole('option')).toHaveLength(5);
    check().focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('„Wohnort, Beleg 2“ ist noch leer.');
    expect(fails6(latest)).toBe(0);
    await user.selectOptions(select('Wohnort, Beleg 2'), 'z16');
    await user.selectOptions(select('Hobby, Beleg 2'), 'z24');
    await user.selectOptions(select('Schlaf, Beleg 2'), 'z18');
    // Nach dem Umlegen ist die alte Rückmeldung weg.
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await user.click(check());
    expect(screen.getByRole('status')).toHaveTextContent(/^Hobby: Die Regel braucht zweimal denselben Ort\.$/);
    expect(fails6(latest)).toBe(1);
    await user.selectOptions(select('Hobby, Beleg 2'), 'z14');
    await user.click(check());
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Gelöst ✔');
    expect(beat6(latest)).toBe('m6-irrtum');
    expect(screen.getByRole('heading', { name: 'Diese Vermutung durchstreichen:' })).toBeInTheDocument();
  });

  it('Irrtum: Vermutung und Zeile wählen; durchgestrichen steht zusätzlich „falsch“ da; danach die Herkunft', async () => {
    const { user } = setup(<PruefstandApp />, { ...after(4), clues: [...after(4).clues, 'm6-z08'] });
    expect(screen.queryByText('Woher kommt das?')).toBeNull();
    expect(screen.queryByText(/Fehlt eine Zeile/)).toBeNull();
    await user.click(screen.getByRole('radio', { name: /Schläft schlecht/ }));
    await user.selectOptions(select('Stimmt nicht, weil'), 'z08');
    await user.click(check());
    expect(document.querySelectorAll('s')).toHaveLength(2);
    expect(screen.getAllByText('falsch')).toHaveLength(2);
    for (const [name, value] of [['Klasse 7b', 'getippt'], ['Ort: Sporthalle, 16:10', 'nebenbei'], ['Bildschirm an, 03:12', 'nebenbei'], ['Macht gern Sport', 'vermutet']]) await user.selectOptions(select(name), value);
    await user.click(check());
    expect(beat6(latest)).toBe('m6-geldweg');
    // Der Knopf ist weg, der Fokus liegt auf dem Ergebnis.
    expect(screen.getAllByRole('status').at(-1)).toHaveFocus();
    expect(document.activeElement).toHaveTextContent('Gelöst ✔');
    // Die neue Ansicht trägt „Neu“, bis man sie öffnet.
    expect(tabs()).toEqual(['Profil', 'Geldweg Neu']);
    await user.click(screen.getByRole('button', { name: 'Weiter zu „Geldweg“' }));
    expect(screen.getByRole('tab', { name: 'Geldweg' })).toHaveFocus();
    expect(tabs()).toEqual(['Profil', 'Geldweg']);
  });

  it('Irrtum: Solange keine widerlegende Zeile gesammelt ist, steht da, wie man sie bekommt', () => {
    setup(<PruefstandApp />, after(4));
    expect(screen.getByText('Fehlt eine Zeile? Klick sie im Mitschnitt an.')).toBeInTheDocument();
  });

  it('das Symbol erscheint erst mit dem Schritt „Profil“ und trägt „Neu“', () => {
    const icon = () => screen.queryByRole('button', { name: /^Prüfstand/ });
    const { unmount } = setup(<Desktop />, after(2));
    expect(icon()).toBeNull();
    unmount();
    setup(<Desktop />, after(3));
    expect(icon()).toHaveAccessibleName(/neu/i);
  });
});

describe('5.2 Belege sammeln', () => {
  it('Klick im Mitschnitt legt die Karte in die Pinnwand-Gruppe „Mission 6“; keine leeren Gruppen anderer Missionen', async () => {
    const s = S.ort(S.login(S.accept(directM6())));
    const { user, unmount } = setup(<TerminalApp />, s);
    await user.click(screen.getAllByRole('button', { name: /Sporthalle/ })[0]);
    expect(latest.clues).toEqual(['m6-z04']);
    const next = latest;
    unmount();
    setup(<PinnwandApp />, next);
    const heads = screen.getAllByRole('heading', { level: 4 }).map((h) => h.textContent);
    expect(heads).toHaveLength(1);
    expect(heads[0]).toMatch(/Mission 6/);
    expect(screen.getAllByRole('listitem').some((l) => /Sporthalle/.test(l.textContent!))).toBe(true);
  });
});

describe('5.3 Geldweg', () => {
  it.each([['user', 3], ['admin', 7], ['root', 7]] as Array<[Style, number]>)('%s: geordnete Liste mit %i Auswahllisten und „Erfundenes Beispiel“', (style, n) => {
    setup(<PruefstandApp />, after(6, { style }));
    const list = screen.getByRole('tabpanel').querySelector('ol')!;
    expect(within(list).getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByText('Erfundenes Beispiel')).toBeInTheDocument();
    expect(screen.getAllByRole('combobox')).toHaveLength(n);
    if (style === 'user') for (const e of ['50 Euro', '15 Euro', '35 Euro', '14 Euro']) expect(list).toHaveTextContent(e);
  });

  it('admin löst; danach steht alles als Text da', async () => {
    const { user } = setup(<PruefstandApp />, after(6));
    for (const [name, v] of [['Kringel zahlt, Betrag', '50'], ['Glanzwerbung behält, Betrag', '15'], ['Planino bekommt, Betrag', '35'], ['Ohne Gruppe bekäme Planino, Betrag', '20'], ['Kringel zahlt, wofür', 'werbeplaetze'], ['Planino bekommt, wofür', 'platz'], ['Toni gibt', 'aufmerksamkeit']]) await user.selectOptions(select(name), v);
    await user.click(check());
    expect(screen.getByRole('status')).toHaveTextContent(/davon 7 von je 10 Euro/);
    await user.selectOptions(select('Ohne Gruppe bekäme Planino, Betrag'), '14');
    await user.click(check());
    expect(beat6(latest)).toBe('m6-schalter');
    expect(screen.queryByRole('combobox')).toBeNull();
    expect(screen.getByRole('tabpanel')).toHaveTextContent(/Kringel zahlt 50 Euro für Werbeplätze vor einer passenden Gruppe/);
  });
});

describe('5.4 Schalter und Probelauf', () => {
  const status = () => screen.getAllByRole('status').map((s) => s.textContent).join(' ');

  it('ohne Sitzung steht da, wie man sich anmeldet; Profil und Geldweg bleiben lesbar', async () => {
    const { user } = setup(<PruefstandApp />, S.logout(after(7)));
    expect(screen.queryByRole('button', { name: 'Probelauf' })).toBeNull();
    expect(screen.getByRole('tabpanel')).toHaveTextContent(/verbinde|anmelden/i);
    await user.click(screen.getByRole('tab', { name: 'Geldweg' }));
    expect(screen.getByText('Erfundenes Beispiel')).toBeInTheDocument();
  });

  it('Startstellung, Tastatur, Probelauf mit Zusammenfassung in der Live-Region, veraltet nach dem Umstellen', async () => {
    const { user } = setup(<PruefstandApp />, setSwitches(after(7), { ...SCHALTER_LOESUNG, standort: 2 }));
    const ort = within(screen.getByRole('group', { name: 'Standort' }));
    expect(ort.getByRole('radio', { name: 'immer' })).toBeChecked();
    ort.getByRole('radio', { name: 'immer' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(ort.getByRole('radio', { name: 'beim Benutzen' })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Probelauf' }));
    expect(status()).toBe('5 von 6 Zielen erfüllt. 3 Zeilen fließen noch ab.');
    expect(screen.getByText('Nichts geht an Glanzwerbung.', { exact: false }).closest('li')).toHaveTextContent('offen');
    expect(within(screen.getByRole('list', { name: 'Fließt noch ab' })).getAllByRole('listitem')).toHaveLength(3);
    expect(fails6(latest)).toBe(0);
    await user.click(ort.getByRole('radio', { name: 'aus' }));
    expect(status()).toBe('Du hast umgestellt. Starte den Probelauf neu.');
    await user.click(screen.getByRole('button', { name: 'Probelauf' }));
    expect(status()).toBe('ABFLUSS GESTOPPT. 6 von 6 Zielen erfüllt. 0 Zeilen fließen noch ab.');
    expect(document.activeElement).toHaveTextContent(/^ABFLUSS GESTOPPT/);
    expect(screen.getByText(/keine Tonaufnahme/)).toBeInTheDocument();
    expect(screen.queryByRole('radio')).toBeNull();
  });

  it('der Effekt folgt der Einstellung', async () => {
    for (const effects of [true, false]) {
      const { user, unmount } = setup(<PruefstandApp />, after(8, { effects }));
      await user.click(screen.getByRole('tab', { name: 'Schalter' }));
      expect(screen.getByText('ABFLUSS GESTOPPT')).toHaveClass(effects ? 'hack-banner' : 'krypto-hack');
      unmount();
    }
  });
});

describe('5.5 Prüfbogen, Wahl, Aushang', () => {
  it('Karten statt Textfeld; nach dem Lösen drei gleiche Knöpfe', async () => {
    const { user } = setup(<PruefstandApp />, after(8));
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByText('Deine Empfehlung')).toBeNull();
    await user.selectOptions(select('Was macht das Aufhören schwer?'), 'nacht');
    await user.selectOptions(select('Kann ich melden, blockieren, löschen?'), 'mail');
    await user.click(check());
    const buttons = within(screen.getByRole('region', { name: 'Deine Empfehlung' })).getAllByRole('button');
    expect(buttons).toHaveLength(3);
    expect(new Set(buttons.map((b) => b.className)).size).toBe(1);
  });

  it.each(EMPFEHLUNGEN)('%s: gewählt, Aushang im Prüfstand und in der Mappe, auch nach dem Neuladen', async (app) => {
    const name = { planino: 'Planino', stundenfix: 'Stundenfix', offenplan: 'Offenplan' }[app];
    const { user, unmount } = setup(<PruefstandApp />, after(9));
    await user.click(screen.getByRole('button', { name: new RegExp(`^${name}`) }));
    expect(screen.getByRole('button', { name: /gewählt ✔/ })).toHaveAccessibleName(new RegExp(`^${name}`));
    expect(screen.getByRole('region', { name: 'Deine Empfehlung' })).toHaveTextContent(`Wir empfehlen ${name}`);
    unmount();
    const done = S.close(playM6(directM6(), { app }).at(-1)!);
    const reloaded = restoreState(JSON.parse(JSON.stringify(serialize(done))), 1_000);
    setup(<MissionFolder onOpenGate={() => undefined} />, reloaded);
    const sheet = screen.getByText('Mission 6: Der Preis von gratis').closest('li')!;
    expect(sheet).toHaveTextContent('Du hast geprüft, wer für Planino bezahlt.');
    expect(sheet).toHaveTextContent(`Wir empfehlen ${name}`);
    expect(sheet).toHaveTextContent('Fair bauen müssen es die Firmen');
  });

  it('ohne Wahl kein Aushang', () => {
    setup(<AushangM6 />, after(8));
    expect(document.querySelector('.aushang')).toBeNull();
  });
});

describe('5.6 Abschluss', () => {
  it('Rückblick ohne Rang; „Für dein eigenes Handy“ ist freiwillig, ohne Eingabe, und ändert den Spielstand nicht', async () => {
    const end = playM6(directM6()).at(-1)!;
    setup(<Overlays />, end);
    const dialog = screen.getByRole('dialog', { name: 'Mission 6 geschafft' });
    expect(dialog).not.toHaveTextContent(/Neon|Neu für dich/);
    // Anfangs zugeklappt (5.6).
    const own = within(dialog).getByText('Für dein eigenes Handy (freiwillig)').closest('details')!;
    expect(own.open).toBe(false);
    // Das einzige Feld ist der Export-Code, und der ist schreibgeschützt.
    const boxes = within(dialog).getAllByRole('textbox');
    expect(boxes).toHaveLength(1);
    expect(boxes[0]).toHaveAttribute('readonly');
    expect(within(dialog).queryByRole('checkbox')).toBeNull();
    await waitFor(() => expect((boxes[0] as HTMLTextAreaElement).value).not.toBe(''));
    expect(serialize(latest).flags).toEqual(serialize(end).flags);
  });
});

it('ein falscher Versuch im Prüfstand übersteht das Neuladen und bleibt änderbar', () => {
  const s = restoreState(serialize(solve6(after(8), 'm6-bogen', { aufhoeren: 'sterne', loeschen: 'mail' })), 1_000);
  setup(<PruefstandApp />, s);
  expect(select('Was macht das Aufhören schwer?')).toHaveValue('sterne');
});
