import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { GameProvider } from '../engine/GameContext';
import type { GameState } from '../engine/types';
import { afterHack, beforeDesktop, desktopStart, readAllBut } from '../test/states';
import { Desktop } from './Desktop';
import { Phone } from './Phone';
import { GameText, LexikonContext, type LexikonApi } from './lexikon';

function setup(ui: ReactNode, state?: GameState) {
  const user = userEvent.setup();
  return { user, ...render(<GameProvider initial={state}>{ui}</GameProvider>) };
}

describe('5.1 GameText und Verweis-Knopf', () => {
  const withLex = (open: LexikonApi['open'], text: string, state: GameState) =>
    setup(
      <LexikonContext.Provider value={{ open }}>
        <p>
          <GameText text={text} />
        </p>
      </LexikonContext.Provider>,
      state,
    );

  it('aktiver Verweis: Knopf mit Linktext, Name „…, im Lexikon nachschlagen“, Lexikon-Symbol nur zur Zierde', () => {
    withLex(vi.fn(), 'Lies mehr über [[passwoerter|Passwörter]] nach.', afterHack());
    const btn = screen.getByRole('button', { name: 'Passwörter, im Lexikon nachschlagen' });
    expect(btn).toHaveClass('lex-link');
    expect(btn).toHaveTextContent(/^Passwörter$/);
    // Symbol ohne Text, ohne Schein (add-neon-optik: `plain` in Textfarbe), für Hilfstechnik verborgen.
    const mark = btn.querySelector('.lex-mark[aria-hidden="true"] svg.app-icon--ui');
    expect(mark?.getAttribute('data-icon')).toBe('lexikon');
    expect(document.body.textContent).not.toMatch(/\[\[|\]\]/);
  });

  it('Enter und Leertaste öffnen mit Ziel und Auslöser', async () => {
    const open = vi.fn();
    const { user } = withLex(open, '[[passwoerter|Passwörter]]', afterHack());
    const btn = screen.getByRole('button', { name: /Passwörter/ });
    btn.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(open).toHaveBeenCalledTimes(2);
    expect(open).toHaveBeenCalledWith('passwoerter', btn);
  });

  it('gesperrter Verweis ist nur Text, ohne Knopf und ohne Hinweis', () => {
    withLex(vi.fn(), 'Mit [[ip-dns#ping|Ping]] prüfst du das.', desktopStart());
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Mit Ping prüfst du das.')).toBeInTheDocument();
  });

  it('ohne Lexikon (z. B. Einzeltest) ist jeder Verweis nur Text; Markup wird nie als HTML gedeutet', () => {
    setup(<GameText text="[[passwoerter|<b>fett</b>]] und [[kaputt" />, afterHack());
    expect(screen.queryByRole('button')).toBeNull();
    expect(document.querySelector('b')).toBeNull();
    expect(document.body.textContent).toBe('<b>fett</b> und [[kaputt');
  });
});

describe('3.3 Verweis im Chat öffnet das Lexikon-Fenster', () => {
  async function openOsint() {
    const r = setup(<Desktop />, readAllBut(afterHack()));
    await r.user.click(within(screen.getByRole('list', { name: 'Apps' })).getByRole('button', { name: /^NEON-Chat/ }));
    const link = await screen.findByRole('button', { name: 'OSINT, im Lexikon nachschlagen' }, { timeout: 6000 });
    await r.user.click(link);
    return { ...r, link };
  }

  it('springt zum Artikel; Escape schließt und gibt den Fokus an den Verweis zurück', async () => {
    const { user, link } = await openOsint();
    const win = screen.getByRole('region', { name: 'Lexikon' });
    expect(within(win).getByRole('heading', { level: 3, name: /OSINT/ })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Lexikon' })).not.toBeInTheDocument();
    expect(link).toHaveFocus();
  });

  it('ein zweiter Verweis holt dasselbe Fenster nach vorn', async () => {
    const { user, link } = await openOsint();
    await user.click(link);
    expect(screen.getAllByRole('region', { name: 'Lexikon' })).toHaveLength(1);
  });

  it('ist der Verweis verschwunden, geht der Fokus nach der Desktop-Regel an das Symbol', async () => {
    const { user } = await openOsint();
    await user.click(screen.getByRole('button', { name: 'NEON-Chat schließen' }));
    await user.click(screen.getByRole('button', { name: 'Lexikon schließen' }));
    expect(within(screen.getByRole('list', { name: 'Apps' })).getByRole('button', { name: 'Lexikon' })).toHaveFocus();
  });
});

describe('3.4 Smartphone: Verweis im Prolog-Chat öffnet den Lexikon-Dialog', () => {
  it('Dialog mit Artikel; Escape schließt und gibt den Fokus zurück', async () => {
    const { user } = setup(<Phone />, readAllBut(beforeDesktop()));
    await user.click(screen.getByRole('button', { name: /^NEON/ }));
    await user.click((await screen.findAllByRole('button', { name: /Nyx/ }))[0]);
    const link = await screen.findByRole('button', { name: 'Hacker-Arbeit, im Lexikon nachschlagen' }, { timeout: 6000 });
    await user.click(link);
    const dialog = screen.getByRole('dialog', { name: 'Lexikon' });
    expect(within(dialog).getByRole('heading', { level: 3 })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(link).toHaveFocus();
  });
});

describe('Review S1: Smartphone-Dialog gibt den Fokus an den Auslöser, auch ohne Klick-Fokus (Safari)', () => {
  it('Klick ohne vorherigen Fokus → Escape → Fokus auf dem Verweis', async () => {
    const { user } = setup(<Phone />, readAllBut(beforeDesktop()));
    await user.click(screen.getByRole('button', { name: /^NEON/ }));
    await user.click((await screen.findAllByRole('button', { name: /Nyx/ }))[0]);
    const link = await screen.findByRole('button', { name: 'Hacker-Arbeit, im Lexikon nachschlagen' }, { timeout: 6000 });
    (document.activeElement as HTMLElement | null)?.blur();
    expect(document.activeElement).toBe(document.body);
    fireEvent.click(link);
    expect(screen.getByRole('dialog', { name: 'Lexikon' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(link).toHaveFocus();
  });
});

describe('5.2 Keine Auszeichnung sichtbar', () => {
  it('Smartphone-Benachrichtigung zeigt Klartext', () => {
    setup(<Phone />, readAllBut(beforeDesktop(), ['nyx']));
    expect(document.body.textContent).not.toMatch(/\[\[|\]\]/);
  });

  it('Ende Mission 4: Chat, Mail und Handbuch ohne [[ und ]] im DOM-Text', async () => {
    const { playAll } = await import('../test/story');
    const states = playAll();
    const { user } = setup(<Desktop />, readAllBut(states[states.length - 1]));
    const apps = within(screen.getByRole('list', { name: 'Apps' }));
    await user.click(apps.getByRole('button', { name: /^NEON-Chat/ }));
    await user.click(apps.getByRole('button', { name: /^Mail/ }));
    await user.click(apps.getByRole('button', { name: /^Handbuch/ }));
    for (const entry of ['IP-Adresse & Router', 'Caesar-Verschlüsselung']) {
      const btn = screen.queryByRole('button', { name: new RegExp(`^${entry}`) });
      if (btn) await user.click(btn);
    }
    expect(document.body.textContent).not.toMatch(/\[\[|\]\]/);
    expect(screen.getAllByRole('button', { name: /, im Lexikon nachschlagen$/ }).length).toBeGreaterThan(0);
  });
});

describe('6.1, 6.3, 6.4 Lexikon aus Terminal, Kryptolabor und Netzwerkkarte', () => {
  const desktopWith = async (state: GameState, app: RegExp) => {
    const r = setup(<Desktop />, readAllBut(state));
    // Mit laufender Sitzung liegen Terminal, Karte und Kryptolabor im Fenster „Fernwartung“.
    await r.user.click(within(screen.queryByRole('list', { name: /^Apps auf / }) ?? screen.getByRole('list', { name: 'Apps' })).getByRole('button', { name: app }));
    return r;
  };

  it('„lexikon scan“ im Terminal springt zum Portscan; Escape gibt den Fokus an die Eingabezeile', async () => {
    const { M3_STEPS } = await import('../test/m3');
    const { directM3 } = await import('../test/m3');
    const s = M3_STEPS.where(M3_STEPS.accept(directM3({ effects: false })));
    const { user } = await desktopWith(s, /^Terminal/);
    const input = document.getElementById('term-input') as HTMLInputElement;
    await user.click(input);
    await user.type(input, 'lexikon scan{Enter}');
    const win = screen.getByRole('region', { name: 'Lexikon' });
    expect(within(win).getByRole('heading', { name: 'Portscan' })).toHaveFocus();
    expect(screen.getByText('Lexikon geöffnet: Portscan. Esc bringt dich zurück ins Terminal.')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(input).toHaveFocus();
  });

  it.each(['lexikon quantencomputer', 'man', 'lexikon __proto__'])('Browser-Befund B2: „%s“ fokussiert nie das Suchfeld; Tippen landet nicht in der Suche, Esc führt zurück', async (cmd) => {
    const { M3_STEPS, directM3 } = await import('../test/m3');
    const s = M3_STEPS.where(M3_STEPS.accept(directM3({ effects: false })));
    const { user } = await desktopWith(s, /^Terminal/);
    const input = document.getElementById('term-input') as HTMLInputElement;
    await user.click(input);
    await user.type(input, `${cmd}{Enter}`);
    const win = screen.getByRole('region', { name: 'Lexikon' });
    const search = within(win).getByLabelText('Im Lexikon suchen') as HTMLInputElement;
    expect(search).not.toHaveFocus();
    expect(document.activeElement).toHaveClass('enc-results');
    const before = search.value;
    await user.keyboard('abc');
    expect(search.value).toBe(before);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Lexikon' })).not.toBeInTheDocument();
    expect(input).toHaveFocus();
  });

  it('Klick auf das Symbol öffnet weiter mit Fokus im Suchfeld (gewünscht zum Stöbern)', async () => {
    const { user } = setup(<Desktop />, desktopStart());
    await user.click(within(screen.getByRole('list', { name: 'Apps' })).getByRole('button', { name: 'Lexikon' }));
    expect(screen.getByLabelText('Im Lexikon suchen')).toHaveFocus();
  });

  it('Review K3: Symbol bei offenem Lexikon holt es nur nach vorn, der gelesene Artikel bleibt', async () => {
    const { user } = setup(<Desktop />, desktopStart());
    const icon = () => within(screen.getByRole('list', { name: 'Apps' })).getByRole('button', { name: 'Lexikon' });
    await user.click(icon());
    const win = screen.getByRole('region', { name: 'Lexikon' });
    await user.click(within(win).getAllByRole('button')[1]);
    const heading = within(win).getByRole('heading', { level: 3 }).textContent;
    await user.click(icon());
    expect(within(screen.getByRole('region', { name: 'Lexikon' })).getByRole('heading', { level: 3 }).textContent).toBe(heading);
  });

  it('Netzwerkkarte: „Scannen nachschlagen“ in Karte und Liste gleichwertig', async () => {
    const { M3_STEPS, directM3, term3 } = await import('../test/m3');
    const s = term3(M3_STEPS.where(M3_STEPS.accept(directM3({ effects: false }))), 'router geraete');
    const { user } = await desktopWith(s, /^Netzwerkkarte/);
    await user.click(screen.getByRole('button', { name: /^cam-werkstatt/ }));
    const btn = screen.getByRole('button', { name: 'Scannen im Lexikon nachschlagen' });
    await user.click(btn);
    expect(within(screen.getByRole('region', { name: 'Lexikon' })).getByRole('heading', { name: 'Portscan' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(btn).toHaveFocus();
    await user.click(screen.getByRole('tab', { name: 'Liste' }));
    expect(screen.getByRole('button', { name: 'Scannen im Lexikon nachschlagen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anpingen im Lexikon nachschlagen' })).toBeInTheDocument();
  });

  it('Kryptolabor: „Häufigkeit nachschlagen“ springt zur Häufigkeitsanalyse; gesperrte Ziele ohne Knopf', async () => {
    const { M4_STEPS, directM4 } = await import('../test/m4');
    const s = M4_STEPS.accept(directM4({ effects: false }));
    const { user } = await desktopWith(s, /^Kryptolabor/);
    await user.click(screen.getByRole('tab', { name: 'Häufigkeit' }));
    await user.click(screen.getByRole('button', { name: 'Häufigkeit im Lexikon nachschlagen' }));
    expect(within(screen.getByRole('region', { name: 'Lexikon' })).getByRole('heading', { name: 'Häufigkeitsanalyse' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Schlüssel im Lexikon nachschlagen' })).toBeNull();
  });
});

describe('7.1 Lexikon ändert keinen Spielstand', () => {
  it('Verweise, Handbuch-Brücke und „lexikon ping“: Export-Code identisch, keine neuen Flags, keine neue Version', async () => {
    const { exportCode, SAVE_VERSION } = await import('../engine/persistence');
    const { useGame } = await import('../engine/GameContext');
    const { M3_STEPS, directM3 } = await import('../test/m3');
    const start = readAllBut(M3_STEPS.where(M3_STEPS.accept(directM3({ effects: false }))));
    let current: GameState = start;
    const Probe = () => {
      current = useGame().state;
      return null;
    };
    const { user } = setup(
      <>
        <Desktop />
        <Probe />
      </>,
      start,
    );
    const apps = within(screen.getByRole('list', { name: 'Apps' }));
    await user.click(apps.getByRole('button', { name: /^Handbuch/ }));
    await user.click(screen.getByRole('button', { name: /^IP-Adressen/ }));
    // Vergleichspunkt nach dem Lesen des Eintrags („Neu“ verschwindet, das ist kein Lexikon-Effekt).
    const before = await exportCode(current);
    const flags = current.flags;
    for (const name of ['ping, im Lexikon nachschlagen', 'Router, im Lexikon nachschlagen', 'ipconfig, im Lexikon nachschlagen']) {
      await user.click(screen.getByRole('button', { name }));
      await user.click(screen.getByRole('button', { name: 'Lexikon schließen' }));
    }
    await user.click(screen.getByRole('button', { name: 'Mehr dazu im Lexikon' }));
    await user.click(screen.getByRole('button', { name: 'Lexikon schließen' }));
    expect(await exportCode(current)).toBe(before);
    expect(current.flags).toEqual(flags);
    // Terminal: Nur der Verlauf (nicht im Export-Code) bekommt eine Zeile.
    await user.click(apps.getByRole('button', { name: /^Terminal/ }));
    await user.type(document.getElementById('term-input') as HTMLInputElement, 'lexikon ping{Enter}');
    await user.keyboard('{Escape}');
    expect(current.terminal.lines.some((l) => l.key === 'lexikon.open')).toBe(true);
    expect(current.flags).toEqual(flags);
    expect(current.puzzle).toEqual(start.puzzle);
    // Der Terminal-Verlauf gehört nicht zum Export-Code: weiterhin identisch.
    expect(await exportCode(current)).toBe(before);
    expect(SAVE_VERSION).toBe(current.version);
  });
});
