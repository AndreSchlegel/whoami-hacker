/** Paket Bilder (Gremium 23.12.2026): Kopfbilder, Erlaubnis-Karte, Fotobox, leere Zustände. */
import { render, screen, waitFor, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ENCYCLOPEDIA, findArticle } from '../content/de/encyclopedia';
import { findSpoilers } from '../content/de/encyclopedia/spoilers';
import { HANDBOOK } from '../content/de/handbook';
import { HEAD_PICTURES, type HeadPictureId } from '../content/de/headPictures';
import { MAILS } from '../content/de/mails';
import { METAPHERN, begriffMuster, fremdMuster, type MetaphorId } from '../content/de/metaphern';
import { pictureTexts } from '../content/de/videos';
import { joinPermission, parsePermission } from '../logic/permission';
import { ui } from '../logic/text';
import { CameraMark } from './art/CameraMark';
import { OpenSafeArt, TrayArt } from './art/EmptyArt';
import { BallArt, PhotoArt, type PhotoId } from './art/FotoboxArt';
import { MotifArt } from './art/HandbookArt';
import { HeadPicture } from './art/HeadPicture';
import { ArticleView } from './encyclopedia/ArticleView';
import { PermissionCard } from './PermissionCard';

const PHOTOS: PhotoId[] = ['schlaf', 'einzug', 'pizza', 'torte'];
const IDS = Object.keys(HEAD_PICTURES) as HeadPictureId[];
const squash = (s: string) => s.replace(/\s+/g, '');

describe('Kopfbilder in Handbuch und Lexikon', () => {
  it('Schutzthemen bleiben ohne Bild', () => {
    for (const id of ['mobbing-gruppen', 'vertrauen', 'fake-kontakte']) expect(HANDBOOK.find((e) => e.id === id)!.picture, id).toBeUndefined();
    for (const id of ['cybermobbing', 'cybergrooming']) expect(findArticle(id)!.picture, id).toBeUndefined();
  });

  it('jedes Bild wird benutzt', () => {
    const used = new Set([...HANDBOOK, ...ENCYCLOPEDIA].flatMap((e) => (e.picture ? [e.picture] : [])));
    expect([...used].sort()).toEqual([...IDS].sort());
  });

  it('kein Bild und keine Bildbeschreibung verrät eine Lösung oder widerspricht der Bilderliste', () => {
    for (const id of IDS) {
      const def = HEAD_PICTURES[id];
      const drawn = 'scene' in def ? pictureTexts(def.scene).join(' ') : render(<MotifArt id={def.motif} />).container.textContent!;
      const text = `${ui(def.alt)} ${drawn}`;
      expect(findSpoilers(text), id).toEqual([]);
      for (const m of Object.keys(METAPHERN) as MetaphorId[]) {
        if (!begriffMuster(m).test(ui(def.alt))) continue;
        for (const f of METAPHERN[m].fremd) expect(fremdMuster(f).test(ui(def.alt)), `${id}: ${m}/${f}`).toBe(false);
      }
    }
  });

  it('der Rahmen steht sofort mit Beschreibung und Seitenverhältnis da, das Bild kommt nach', async () => {
    for (const id of ['tresor', 'dns'] as const) {
      const { container, unmount } = render(<HeadPicture id={id} />);
      const frame = screen.getByRole('img', { name: ui(HEAD_PICTURES[id].alt) });
      expect(Number(frame.style.getPropertyValue('--ratio'))).toBeGreaterThan(1);
      await waitFor(() => expect(container.querySelector('path, rect')).not.toBeNull());
      expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
      unmount();
    }
  });

  it('im Artikel steht das Bild direkt unter dem Kernsatz, der Kurztext in Absätzen', () => {
    const a = findArticle('ports-dienste')!;
    const { container } = render(<ArticleView article={a} style={null} unlockedHandbook={[]} onBack={() => {}} level={2} />);
    const core = container.querySelector('.core')!;
    expect(core.nextElementSibling).toHaveAttribute('data-picture', 'ports');
    for (const p of a.short.split('\n\n')) expect(screen.getByText(p).tagName).toBe('P');
  });

  it('Kurztexte im Lexikon: Absätze mit höchstens drei Sätzen (Schutzthemen unverändert)', () => {
    for (const a of ENCYCLOPEDIA) {
      if (a.block === 'sicher' && !a.picture) continue;
      const parts = a.short.split('\n\n');
      expect(parts.length, a.id).toBeGreaterThan(2);
      for (const p of parts) expect(p.split(/(?<=[.!?])\s+/).length, p).toBeLessThanOrEqual(3);
    }
  });
});

describe('Linienbilder: Regeln der Bildsprache', () => {
  const all: Array<[string, string]> = [
    ...PHOTOS.map((id): [string, string] => [id, renderToStaticMarkup(<PhotoArt id={id} />)]),
    ...IDS.flatMap((id): Array<[string, string]> => {
      const def = HEAD_PICTURES[id];
      return 'motif' in def ? [[id, renderToStaticMarkup(<MotifArt id={def.motif} />)]] : [];
    }),
    ['ball', renderToStaticMarkup(<BallArt />)],
    ['kamera', renderToStaticMarkup(<CameraMark />)],
    ['ablage', renderToStaticMarkup(<TrayArt />)],
    ['tresor-leer', renderToStaticMarkup(<OpenSafeArt />)],
  ];
  it.each(all)('%s: schmückend, ohne Verweise, feste Farben, Styles und IDs', (_, svg) => {
    expect(svg).toContain('aria-hidden="true"');
    expect(svg).not.toMatch(/url\(|https?:|href|#[0-9a-f]{3,8}\b|style=|\sid=/i);
  });

  it('die Fotos der Fotobox enthalten keine Schrift: kein Name, keine Zahl', () => {
    for (const id of PHOTOS) expect(render(<PhotoArt id={id} />).container.textContent, id).toBe('');
  });
});

describe('Erlaubnis als Karte', () => {
  const mails = Object.values(MAILS).flatMap((m) => (m.permission ? [[m.id, m.permission] as const] : []));

  it.each(mails)('%s: der zusammengesetzte Text entspricht dem Original', (id, text) => {
    const parsed = parsePermission(text);
    expect(parsed).not.toBeNull();
    expect(joinPermission(parsed!)).toBe(text);
    const { container } = render(<PermissionCard text={text} plain={id === 'm7-anfrage'} />);
    container.querySelectorAll('[data-added]').forEach((e) => e.remove());
    expect(squash(container.textContent!)).toBe(squash(text));
  });

  it('trennt beide Seiten mit Überschrift und Symbol, die Schlusszeile steht darunter', () => {
    const { container } = render(<PermissionCard text={MAILS['kiste-anfrage'].permission!} />);
    const yes = container.querySelector<HTMLElement>('.permission-side.yes')!;
    const no = container.querySelector<HTMLElement>('.permission-side.no')!;
    expect(within(yes).getByRole('heading')).toHaveTextContent('Erlaubt:');
    expect(within(no).getByRole('heading')).toHaveTextContent('Nicht erlaubt:');
    for (const s of [yes, no]) expect(s.querySelector('h4 svg')).toHaveAttribute('aria-hidden', 'true');
    expect(within(yes).getAllByRole('listitem')).toHaveLength(3);
    expect(within(no).getAllByRole('listitem')).toHaveLength(4);
    expect(container.querySelector('.permission-closing')).toHaveTextContent('Die Freigabe endet mit dem Auftrag.');
  });

  it('Texte ohne „Nicht erlaubt:“ und Mission 7 bleiben ein unveränderter Block', () => {
    for (const el of [<PermissionCard key="a" text="Nur schauen." />, <PermissionCard key="b" text={MAILS['m7-anfrage'].permission!} plain />]) {
      const { container, unmount } = render(el);
      expect(container.querySelector('pre.permission')).not.toBeNull();
      expect(container.querySelector('.permission-card')).toBeNull();
      unmount();
    }
  });
});
