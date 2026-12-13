import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ENCYCLOPEDIA, findArticle } from '../../content/de/encyclopedia';
import { GameProvider } from '../../engine/GameContext';
import { exportCode, saveLocal, STORAGE_KEY } from '../../engine/persistence';
import type { GameState, Style } from '../../engine/types';
import { App } from '../App';
import { HandbookApp } from '../apps/Handbook';
import { afterHack, desktopStart } from '../../test/states';
import { ArticleList } from './ArticleList';
import { ArticleView } from './ArticleView';
import { EncyclopediaScreen } from './Encyclopedia';

function setup(ui: ReactNode, state?: GameState) {
  const user = userEvent.setup();
  return { user, ...render(<GameProvider initial={state}>{ui}</GameProvider>) };
}

const withStyle = (s: GameState, style: Style): GameState => ({ ...s, settings: { ...s.settings, style } });
const article = (id: string) => findArticle(id)!;

describe('Lexikon: Übersicht und Suche (ArticleList)', () => {
  const renderList = (query = '') => {
    const onQuery = vi.fn();
    const onOpen = vi.fn();
    const utils = render(<ArticleList query={query} onQuery={onQuery} onOpen={onOpen} level={2} />);
    return { onQuery, onOpen, ...utils };
  };

  it('gruppiert alle Artikel nach Themenblöcken', () => {
    renderList();
    for (const name of ['Dateien & Betriebssystem', 'Netzwerke & Internet', 'Passwörter & Kryptografie', 'Gesellschaft & Ethik']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
    expect(screen.getAllByRole('button', { name: /./ }).filter((b) => b.dataset.article)).toHaveLength(ENCYCLOPEDIA.length);
    expect(screen.getByText(`${ENCYCLOPEDIA.length} von ${ENCYCLOPEDIA.length} Artikeln`)).toHaveAttribute('aria-live', 'polite');
  });

  it('„verschluesselung“ findet „Verschlüsselung“', () => {
    renderList('verschluesselung');
    expect(screen.getByRole('button', { name: 'Verschlüsselung' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Terminal/ })).not.toBeInTheDocument();
    expect(screen.getByText(/1 von 15 Artikeln/)).toBeInTheDocument();
  });

  it('ohne Treffer: freundlicher Hinweis und „Suche leeren“', async () => {
    const user = userEvent.setup();
    const { onQuery } = renderList('xyzzy');
    expect(screen.getByText(/Dazu gibt es noch keinen Artikel/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Suche leeren' }));
    expect(onQuery).toHaveBeenCalledWith('');
  });

  it('das Suchfeld hat ein sichtbares Label', () => {
    renderList();
    expect(screen.getByLabelText('Im Lexikon suchen')).toHaveAttribute('type', 'search');
  });
});

describe('Lexikon: Artikel (ArticleView)', () => {
  const view = (style: Style | null, unlocked: string[] = [], onOpenHandbook?: (id: string) => void, id = 'passwoerter') =>
    render(
      <ArticleView
        article={article(id)}
        style={style}
        unlockedHandbook={unlocked}
        onOpenHandbook={onOpenHandbook}
        onBack={() => {}}
        level={2}
      />,
    );

  it('zeigt Kernsatz, Kurzfassung, „Im echten Leben“ und „Weiterlesen“ mit Quelle und Zielgruppe', () => {
    view('admin');
    const a = article('passwoerter');
    expect(screen.getByRole('heading', { level: 2, name: a.title })).toBeInTheDocument();
    expect(screen.getByText(a.core)).toBeInTheDocument();
    expect(screen.getByText(a.short)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Im echten Leben/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Weiterlesen' })).toBeInTheDocument();
    expect(screen.getByText(/Internet-ABC · für Kinder/)).toBeInTheDocument();
    expect(screen.getByText(/Wikipedia · für Jugendliche/)).toBeInTheDocument();
  });

  it.each([
    ['user', false],
    ['admin', false],
    ['root', true],
    [null, false],
  ] as const)('Stil %s: Vertiefung offen = %s', (style, open) => {
    view(style);
    const details = document.querySelector('details')!;
    if (open) expect(details).toHaveAttribute('open');
    else expect(details).not.toHaveAttribute('open');
    // „Im echten Leben“ und Links in jedem Stil sichtbar
    expect(screen.getByRole('heading', { name: /Im echten Leben/ })).toBeVisible();
    expect(document.querySelectorAll('.enc-links .ext-link').length).toBeGreaterThanOrEqual(2);
  });

  it('Handbuch-Verweis nur bei freigeschaltetem Eintrag', () => {
    const { unmount } = view('admin', [], () => {});
    expect(screen.queryByText(/Passt zu deinem Handbuch-Eintrag/)).not.toBeInTheDocument();
    unmount();
    view('admin', ['passwoerter'], () => {});
    expect(screen.getByText(/Passt zu deinem Handbuch-Eintrag/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Passwörter' })).toBeInTheDocument();
  });

  it('ohne Handbuch (Startbildschirm) nie ein Verweis', () => {
    view('admin', ['passwoerter']);
    expect(screen.queryByText(/Passt zu deinem Handbuch-Eintrag/)).not.toBeInTheDocument();
  });

  it('Prozesse: kein Verweis, solange kein Handbuch-Eintrag freigeschaltet ist', () => {
    view('admin', ['kodex', 'fake-kontakte'], () => {}, 'prozesse');
    expect(screen.queryByText(/Passt zu deinem Handbuch-Eintrag/)).not.toBeInTheDocument();
  });
});

describe('Lexikon: externe Links (ExternalLink)', () => {
  const view = () =>
    render(<ArticleView article={article('passwoerter')} style="admin" unlockedHandbook={[]} onBack={() => {}} level={2} />);

  it('im Artikel steht kein Link nach außen, nur Knöpfe mit Screenreader-Hinweis', () => {
    view();
    expect(document.querySelectorAll('a[href]')).toHaveLength(0);
    const btn = screen.getByRole('button', { name: /Passwort – einfach erklärt/ });
    expect(btn).toHaveAccessibleDescription('öffnet neuen Tab außerhalb des Spiels');
    expect(btn).toHaveClass('ext-link');
    expect(btn).toHaveTextContent('↗ extern');
  });

  it('Klick öffnet den Hinweis mit Domain, Quelle und Fokus auf „Abbrechen“', async () => {
    const user = userEvent.setup();
    view();
    await user.click(screen.getByRole('button', { name: /Passwort – einfach erklärt/ }));
    const dialog = screen.getByRole('dialog', { name: 'Du verlässt das Spiel' });
    expect(dialog).toHaveTextContent('www.internet-abc.de');
    expect(dialog).toHaveTextContent('Quelle: Internet-ABC (für Kinder)');
    expect(dialog).toHaveTextContent('Schau immer auf die Adresse');
    expect(within(dialog).getByRole('button', { name: 'Abbrechen' })).toHaveFocus();
    const link = within(dialog).getByRole('link', { name: 'Seite öffnen' });
    expect(link).toHaveAttribute('href', 'https://www.internet-abc.de/kinder/lexikon/p/passwort/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('referrerpolicy', 'no-referrer');
  });

  it('Abbrechen und Escape schließen, ohne etwas zu öffnen; der Fokus kehrt zum Link zurück', async () => {
    const user = userEvent.setup();
    const open = vi.spyOn(window, 'open');
    view();
    const btn = screen.getByRole('button', { name: /Passwort – einfach erklärt/ });
    await user.click(btn);
    await user.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(btn).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(btn).toHaveFocus();
    expect(open).not.toHaveBeenCalled();
    open.mockRestore();
  });

  it('„Seite öffnen“ schließt den Hinweis', async () => {
    const user = userEvent.setup();
    view();
    await user.click(screen.getByRole('button', { name: /Sichere Passwörter erstellen/ }));
    const link = screen.getByRole('link', { name: 'Seite öffnen' });
    link.addEventListener('click', (e) => e.preventDefault()); // jsdom navigiert nicht
    await user.click(link);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('Handbuch-App: Reiter „Handbuch“ | „Lexikon“', () => {
  it('zeigt zwei Reiter, die Zählung bezieht sich nur auf das Handbuch', () => {
    setup(<HandbookApp />, desktopStart());
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((t) => t.textContent)).toEqual(['Handbuch', 'Lexikon']);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('2 von 17 entdeckt')).toBeInTheDocument();
  });

  it('Reiterwechsel per Klick und Pfeiltasten; im Lexikon sind alle Artikel lesbar', async () => {
    const { user } = setup(<HandbookApp />, desktopStart());
    await user.click(screen.getByRole('tab', { name: 'Lexikon' }));
    expect(screen.getByRole('tab', { name: 'Lexikon' })).toHaveAttribute('aria-selected', 'true');
    const panel = screen.getByRole('tabpanel', { name: 'Lexikon' });
    expect(within(panel).getByRole('button', { name: 'Prozesse' })).toBeInTheDocument();
    expect(within(panel).getByRole('heading', { level: 3, name: 'Gesellschaft & Ethik' })).toBeInTheDocument();
    screen.getByRole('tab', { name: 'Lexikon' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Handbuch' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Handbuch' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Lexikon' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Handbuch' })).toHaveFocus();
  });

  it('„Mehr dazu im Lexikon“ öffnet den passenden Artikel im selben Fenster', async () => {
    const { user } = setup(<HandbookApp />, afterHack());
    await user.click(screen.getByRole('button', { name: /^Passwörter/ }));
    await user.click(screen.getByRole('button', { name: 'Mehr dazu im Lexikon' }));
    expect(screen.getByRole('tab', { name: 'Lexikon' })).toHaveAttribute('aria-selected', 'true');
    const heading = screen.getByRole('heading', { level: 3, name: 'Passwörter und Passphrasen' });
    expect(heading).toHaveFocus();
    // Rückweg zum Handbuch-Eintrag (freigeschaltet)
    await user.click(screen.getByRole('button', { name: 'Passwörter' }));
    expect(screen.getByRole('tab', { name: 'Handbuch' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { level: 3, name: 'Passwörter' })).toBeInTheDocument();
  });

  it('Stil root: Vertiefung im Lexikon offen', async () => {
    const { user } = setup(<HandbookApp />, withStyle(desktopStart(), 'root'));
    await user.click(screen.getByRole('tab', { name: 'Lexikon' }));
    await user.click(screen.getByRole('button', { name: 'Verschlüsselung' }));
    expect(document.querySelector('.enc-article details')).toHaveAttribute('open');
  });
});

describe('Startbildschirm: Lexikon ohne Spielstand', () => {
  it('„Lexikon“ öffnet die Vollbild-Ansicht und „Zurück zum Start“ führt zurück, ohne Spielstand', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider>
        <App />
      </GameProvider>,
    );
    expect(localStorage.length).toBe(0);
    await user.click(screen.getByRole('button', { name: 'Lexikon' }));
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Lexikon' })).toHaveFocus();
    expect(screen.getByRole('navigation', { name: 'Artikel im Lexikon' })).toBeInTheDocument();
    await user.type(screen.getByLabelText('Im Lexikon suchen'), 'passwort');
    await user.click(screen.getByRole('button', { name: 'Passwörter und Passphrasen' }));
    expect(document.querySelector('details')).not.toHaveAttribute('open');
    expect(screen.queryByText(/Handbuch-Eintrag/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Zur Übersicht/ }));
    expect(screen.getByRole('button', { name: 'Passwörter und Passphrasen' })).toHaveFocus();
    expect(screen.getByLabelText('Im Lexikon suchen')).toHaveValue('passwort');
    await user.click(screen.getByRole('button', { name: 'Zurück zum Start' }));
    expect(screen.getByRole('button', { name: 'Neues Spiel' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Weiterspielen' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lexikon' })).toHaveFocus();
    expect(localStorage.length).toBe(0);
  });

  it('mit Spielstand bleibt localStorage unverändert', async () => {
    saveLocal(desktopStart());
    const before = localStorage.getItem(STORAGE_KEY);
    const user = userEvent.setup();
    render(
      <GameProvider>
        <App />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Lexikon' }));
    await user.click(screen.getByRole('button', { name: 'Terminal und Kommandozeile' }));
    await user.click(screen.getByRole('button', { name: 'Zurück zum Start' }));
    expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
  });

  it('das Panel „Für Erwachsene“ verweist auf das Lexikon', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider>
        <App />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Für Erwachsene' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Knopf „Lexikon“');
  });
});

describe('Lexikon: kein Netz, keine Einbettung, kein Spielstand (4.1, 4.2)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('beim Öffnen aller Artikel entstehen keine Anfragen und keine fremden Einbettungen', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const xhr = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const user = userEvent.setup();
    render(<EncyclopediaScreen onBack={() => {}} />);
    for (const a of ENCYCLOPEDIA) {
      await user.click(screen.getByRole('button', { name: a.title }));
      expect(document.querySelectorAll('img, iframe, object, embed, video, audio, source, script[src]')).toHaveLength(0);
      expect(document.querySelectorAll('link')).toHaveLength(0);
      expect(document.querySelectorAll('a[href]')).toHaveLength(0);
      await user.click(screen.getByRole('button', { name: /Zur Übersicht/ }));
    }
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhr).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('die CSP in vite.config.ts ist unverändert', () => {
    const raw = Object.values(import.meta.glob<string>('/vite.config.ts', { query: '?raw', import: 'default', eager: true }))[0];
    const csp = raw.match(/export const CSP = \[([\s\S]*?)\]\.join/)?.[1].replace(/\s+/g, ' ').trim();
    expect(csp).toBe(
      `"default-src 'none'", "script-src 'self'", "style-src 'self'", "img-src 'self'", "font-src 'self'", "connect-src 'none'", "manifest-src 'none'", "media-src 'none'", "object-src 'none'", "worker-src 'none'", "base-uri 'none'", "form-action 'none'",`,
    );
  });

  it('Artikel lesen und suchen ändert weder Spielstand noch Export-Code', async () => {
    const start = afterHack();
    saveLocal(start);
    const savedBefore = localStorage.getItem(STORAGE_KEY);
    const codeBefore = await exportCode(start);
    let current: GameState = start;
    const { useGame } = await import('../../engine/GameContext');
    const Probe = () => {
      current = useGame().state;
      return null;
    };
    const { user } = setup(
      <>
        <HandbookApp />
        <Probe />
      </>,
      start,
    );
    await user.click(screen.getByRole('tab', { name: 'Lexikon' }));
    await user.type(screen.getByLabelText('Im Lexikon suchen'), 'internet');
    for (const title of ['Netzwerk und Internet', 'IP-Adresse und DNS']) {
      await user.click(screen.getByRole('button', { name: title }));
      await user.click(screen.getByRole('button', { name: /Zur Übersicht/ }));
    }
    await user.click(screen.getByRole('button', { name: 'Suche leeren' }));
    await user.click(screen.getByRole('button', { name: 'Prozesse' }));
    expect(localStorage.getItem(STORAGE_KEY)).toBe(savedBefore);
    expect(await exportCode(current)).toBe(codeBefore);
  });
});
