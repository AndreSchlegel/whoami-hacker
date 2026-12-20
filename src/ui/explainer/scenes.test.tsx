/** Szenen der Erklärvideos (Task 2.4): reine Bilder aus `progress`, getestet bei 0, 0,5 und 1. */
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BoardPicture, BookPicture, HousePicture, PacketPicture, TerminalPicture, TreePicture, WheelPicture } from '../../content/de/videos';
import { TerminalScene } from './TerminalScene';
import { BoardScene } from './BoardScene';
import { TreeScene, treePaths } from './TreeScene';
import { PacketScene } from './PacketScene';
import { BookScene } from './BookScene';
import { HouseScene } from './HouseScene';
import { WheelScene } from './WheelScene';

const term: TerminalPicture = {
  kind: 'terminal',
  lines: [
    { input: 'wh', complete: 'oami', output: ['gast'] },
    { input: 'whoami', recall: true, output: ['gast'] },
  ],
};

function svg(node: React.ReactNode) {
  const { container } = render(<svg viewBox="0 0 400 225">{node}</svg>);
  return container.querySelector('svg') as SVGSVGElement;
}
const text = (el: Element) => [...el.querySelectorAll('text')].map((t) => t.textContent ?? '').join('\n');

describe('TerminalScene', () => {
  it('progress 0: nur der Prompt mit Cursor, nichts getippt', () => {
    const el = svg(<TerminalScene picture={term} progress={0} />);
    expect(text(el)).toMatch(/^~\$\s*$/m);
    expect(text(el)).not.toMatch(/wh|gast/);
    expect(el.querySelectorAll('.video-cursor')).toHaveLength(1);
  });

  it('progress 0,5: mittendrin, die erste Zeile ist (teilweise) getippt, die zweite noch nicht fertig', () => {
    const el = svg(<TerminalScene picture={term} progress={0.5} />);
    expect(text(el)).toMatch(/~\$ wh/);
    expect(text(el).match(/gast/g)?.length ?? 0).toBeLessThan(2);
  });

  it('progress 1: Endbild mit Ergänzung, zurückgeholtem Befehl, Ausgaben und neuem leeren Prompt', () => {
    const el = svg(<TerminalScene picture={term} progress={1} />);
    const t = text(el);
    expect(t.match(/~\$ whoami/g)).toHaveLength(2);
    expect(t.match(/gast/g)).toHaveLength(2);
    // Die Tasten stehen als Hinweis neben der Eingabe, damit man sieht, wie die Zeile entstand.
    expect(t).toContain('Tab');
    expect(t).toContain('↑');
    expect(el.querySelectorAll('.video-cursor')).toHaveLength(1);
  });

  it('läuft monoton: mehr Fortschritt, nie weniger Text', () => {
    let last = 0;
    for (let p = 0; p <= 1.0001; p += 0.05) {
      const { container, unmount } = render(
        <svg>
          <TerminalScene picture={term} progress={Math.min(1, p)} />
        </svg>,
      );
      const len = text(container).replace(/Tab|↑/g, '').length;
      expect(len, `p=${p}`).toBeGreaterThanOrEqual(last);
      last = len;
      unmount();
    }
  });

  it('kein Name, kein Avatar, keine Inline-Styles', () => {
    const el = svg(<TerminalScene picture={term} progress={1} />);
    expect(text(el)).not.toMatch(/@/);
    expect(el.querySelector('image, style, [style]')).toBeNull();
  });
});

describe('BoardScene', () => {
  const board: BoardPicture = { kind: 'board', lines: ['Wo der Vergleich hinkt', 'Zeile zwei', 'Zeile drei'], icon: 'eis' };

  it('progress 0: nur die Überschrift', () => {
    const el = svg(<BoardScene picture={board} progress={0} />);
    const visible = [...el.querySelectorAll('text')].filter((t) => t.getAttribute('opacity') !== '0');
    expect(visible.map((t) => t.textContent)).toEqual(['Wo der Vergleich hinkt']);
  });

  it('progress 0,5 und 1: Zeilen kommen ruhig dazu, am Ende ist alles da', () => {
    const half = svg(<BoardScene picture={board} progress={0.5} />);
    const shown = (el: Element) => [...el.querySelectorAll('text')].filter((t) => t.getAttribute('opacity') !== '0').length;
    expect(shown(half)).toBeGreaterThanOrEqual(2);
    const end = svg(<BoardScene picture={board} progress={1} />);
    expect(shown(end)).toBe(3);
    expect(end.querySelector('.video-icon')).not.toBeNull();
    expect(end.querySelector('style, [style]')).toBeNull();
  });
});

describe('TreeScene', () => {
  const nodes: TreePicture['nodes'] = [
    {
      name: '/',
      children: [
        {
          name: 'home',
          children: [{ name: 'kim', children: [{ name: 'Musik', children: [{ name: 'lied.mp3' }] }, { name: 'Schule', children: [] }, { name: 'witze.txt' }] }],
        },
      ],
    },
  ];
  const baum: TreePicture = { kind: 'tree', view: 'baum', nodes, open: ['/', '/home', '/home/kim', '/home/kim/Musik'], highlight: '/home/kim/Musik' };
  const schubladen: TreePicture = { kind: 'tree', view: 'schubladen', nodes, open: ['/', '/home', '/home/kim'], highlight: '/home/kim/Musik' };
  const visible = (el: Element, sel = 'text') => [...el.querySelectorAll(sel)].filter((t) => t.closest('[opacity="0"]') === null);
  const lit = (el: Element) => visible(el, '.is-path').length;

  it('Pfade aus den Namen: Wurzel „/“, darunter „/home“, „/home/kim“', () => {
    expect(treePaths('/home/kim/Musik')).toEqual(['/', '/home', '/home/kim', '/home/kim/Musik']);
    expect(treePaths('/')).toEqual(['/']);
  });

  it('Baum, progress 0: nur die Wurzel, nichts leuchtet', () => {
    const el = svg(<TreeScene picture={baum} progress={0} />);
    expect(visible(el).map((t) => t.textContent)).toEqual(['/']);
    expect(lit(el)).toBe(0);
  });

  it('Baum, progress 0,5: Zeilen kommen nacheinander dazu, der Pfad leuchtet noch nicht ganz', () => {
    const el = svg(<TreeScene picture={baum} progress={0.5} />);
    expect(visible(el).length).toBeGreaterThan(1);
    expect(el.querySelector('.video-tree-path')?.textContent ?? '').not.toBe('/home/kim/Musik');
  });

  it('Baum, progress 1: alle offenen Ordner mit Inhalt, Pfad ganz erleuchtet und als Text darunter', () => {
    const el = svg(<TreeScene picture={baum} progress={1} />);
    const names = visible(el).map((t) => t.textContent);
    for (const n of ['/', 'home', 'kim', 'Musik', 'lied.mp3', 'Schule', 'witze.txt']) expect(names).toContain(n);
    expect(el.querySelector('.video-tree-path')?.textContent).toBe('/home/kim/Musik');
    // Wurzel, home, kim, Musik leuchten (Namen), dazu die Linien dazwischen.
    expect([...el.querySelectorAll('text.is-path')].map((t) => t.textContent)).toEqual(['/', 'home', 'kim', 'Musik']);
    expect(el.querySelector('style, [style], image')).toBeNull();
  });

  it('Schubladen: Kästen in Kästen, der innerste zeigt seinen Inhalt als Schubladen und Dateien', () => {
    const start = svg(<TreeScene picture={schubladen} progress={0} />);
    expect(visible(start).map((t) => t.textContent)).toEqual(['/']);
    const end = svg(<TreeScene picture={schubladen} progress={1} />);
    expect(end.querySelectorAll('.video-drawer-frame')).toHaveLength(3);
    expect(end.querySelectorAll('.video-drawer')).toHaveLength(2);
    expect(end.querySelectorAll('.video-file')).toHaveLength(1);
    expect(visible(end).map((t) => t.textContent)).toEqual(['/', 'home', 'kim', 'Musik', 'Schule', 'witze.txt', '/home/kim/Musik']);
    expect([...end.querySelectorAll('.is-path')].length).toBe(4);
  });

  it('läuft monoton und ruhig: nie weniger sichtbar, kein Element verschwindet', () => {
    for (const pic of [baum, schubladen]) {
      let last = 0;
      for (let p = 0; p <= 1.0001; p += 0.05) {
        const { container, unmount } = render(
          <svg>
            <TreeScene picture={pic} progress={Math.min(1, p)} />
          </svg>,
        );
        const n = visible(container).length + lit(container);
        expect(n, `${pic.view} p=${p}`).toBeGreaterThanOrEqual(last);
        last = n;
        unmount();
      }
    }
  });
});

describe('PacketScene', () => {
  const hosts: PacketPicture['hosts'] = [
    { id: 'a', kind: 'haus', label: '198.51.100.10', x: 50, y: 110 },
    { id: 'p1', kind: 'postamt', label: 'Router', x: 150, y: 60 },
    { id: 'p2', kind: 'postamt', label: 'Router', x: 250, y: 60 },
    { id: 'p3', kind: 'postamt', label: 'Router', x: 200, y: 160 },
    { id: 'b', kind: 'haus', label: '203.0.113.20', x: 350, y: 110 },
  ];
  const links: PacketPicture['links'] = [
    ['a', 'p1'],
    ['p1', 'p2'],
    ['p2', 'b'],
    ['p1', 'p3'],
    ['p3', 'p2'],
  ];
  const direct = ['a', 'p1', 'p2', 'b'];
  const umweg = ['a', 'p1', 'p3', 'p2', 'b'];
  const pakete: PacketPicture = {
    kind: 'packets',
    hosts,
    links,
    cards: [
      { label: '1', path: direct },
      { label: '2', path: umweg },
      { label: '3', path: direct },
    ],
    sort: true,
  };
  const pos = (g: Element) => {
    const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(g.getAttribute('transform') ?? '');
    return { x: Number(m?.[1]), y: Number(m?.[2]) };
  };
  const cards = (el: Element) => [...el.querySelectorAll('.video-card')].filter((c) => c.getAttribute('opacity') !== '0');
  const label = (c: Element) => c.querySelector('text')?.textContent;

  it('progress 0: Häuser mit Hausnummer und Postämter stehen da, noch keine Karte unterwegs', () => {
    const el = svg(<PacketScene picture={pakete} progress={0} />);
    expect(text(el)).toContain('198.51.100.10');
    expect(text(el)).toContain('203.0.113.20');
    expect(el.querySelectorAll('.video-house')).toHaveLength(2);
    expect(el.querySelectorAll('.video-postamt')).toHaveLength(3);
    expect(el.querySelectorAll('.video-link')).toHaveLength(5);
    expect(cards(el)).toHaveLength(0);
  });

  it('progress 0,25: die erste Karte ist unterwegs, zwischen Absender und Ziel', () => {
    const el = svg(<PacketScene picture={pakete} progress={0.25} />);
    const first = cards(el).find((c) => label(c) === '1')!;
    expect(first).toBeDefined();
    const { x } = pos(first);
    expect(x).toBeGreaterThan(50);
    expect(x).toBeLessThan(350);
  });

  it('progress 1: alle Karten am Ziel, nach Nummer sortiert; ohne Sortieren in Ankunftsreihenfolge (Umweg kommt später)', () => {
    const sorted = svg(<PacketScene picture={pakete} progress={1} />);
    const order = (el: Element) =>
      cards(el)
        .sort((a, b) => pos(a).x - pos(b).x)
        .map(label);
    expect(order(sorted)).toEqual(['1', '2', '3']);
    for (const c of cards(sorted)) expect(pos(c).x).toBeGreaterThan(300);
    const arrival = svg(<PacketScene picture={{ ...pakete, sort: false }} progress={1} />);
    expect(order(arrival)).toEqual(['1', '3', '2']);
    expect(sorted.querySelector('style, [style], image')).toBeNull();
  });

  it('Antwortkarte: kommt nach der Ankunft auf dem umgekehrten Weg zurück und liegt am Ende beim Absender', () => {
    const ping: PacketPicture = { kind: 'packets', hosts, links, cards: [{ label: 'ping', path: direct }], reply: 'Antwort' };
    const mid = svg(<PacketScene picture={ping} progress={0.3} />);
    expect(cards(mid).map(label)).toEqual(['ping']);
    const end = svg(<PacketScene picture={ping} progress={1} />);
    const reply = cards(end).find((c) => label(c) === 'Antwort')!;
    expect(reply.classList.contains('is-reply')).toBe(true);
    expect(pos(reply).x).toBeLessThan(100);
    const out = cards(end).find((c) => label(c) === 'ping')!;
    expect(pos(out).x).toBeGreaterThan(300);
  });

  it('Bewegung nur über progress: gleicher Wert, gleiches Bild', () => {
    const a = svg(<PacketScene picture={pakete} progress={0.4} />).innerHTML;
    const b = svg(<PacketScene picture={pakete} progress={0.4} />).innerHTML;
    expect(a).toBe(b);
  });
});

describe('BookScene', () => {
  const entries = [
    { name: 'musik.example', address: '203.0.113.40' },
    { name: 'schule.example', address: '203.0.113.20' },
    { name: 'spiele.example', address: '198.51.100.30' },
  ];
  const book: BookPicture = { kind: 'book', title: 'Telefonbuch · DNS', entries };
  const lookup: BookPicture = { ...book, lookup: 'schule.example' };
  const shownTexts = (el: Element) => [...el.querySelectorAll('text')].filter((t) => t.closest('[opacity="0"]') === null).map((t) => t.textContent);

  it('ohne Nachschlagen: Überschrift sofort, Einträge kommen ruhig dazu, am Ende alle Namen mit Adresse', () => {
    expect(shownTexts(svg(<BookScene picture={book} progress={0} />))).toEqual(['Telefonbuch · DNS']);
    const end = shownTexts(svg(<BookScene picture={book} progress={1} />));
    for (const e of entries) {
      expect(end).toContain(e.name);
      expect(end).toContain(e.address);
    }
  });

  it('Nachschlagen, progress 0: Frage steht da, noch keine Antwort, keine Zeile markiert', () => {
    const el = svg(<BookScene picture={lookup} progress={0} />);
    expect(shownTexts(el).join(' ')).toContain('schule.example');
    expect(el.querySelector('.video-book-answer')).toBeNull();
    expect(el.querySelector('.is-scan, .is-hit')).toBeNull();
  });

  it('Nachschlagen, progress 0,4: die Suche geht Zeile für Zeile, noch ohne Antwort', () => {
    const el = svg(<BookScene picture={lookup} progress={0.4} />);
    expect(el.querySelectorAll('.is-scan, .is-hit')).toHaveLength(1);
    expect(el.querySelector('.video-book-answer')).toBeNull();
  });

  it('Nachschlagen, progress 1: der passende Eintrag ist markiert, darunter die Adresse als Antwort', () => {
    const el = svg(<BookScene picture={lookup} progress={1} />);
    const hit = el.querySelector('.is-hit')!;
    expect(hit.getAttribute('data-name')).toBe('schule.example');
    expect(el.querySelector('.video-book-answer')?.textContent).toContain('203.0.113.20');
    expect(el.querySelector('style, [style], image')).toBeNull();
  });
});

describe('HouseScene', () => {
  const zu: HousePicture = { kind: 'house', address: '203.0.113.20', doors: [{ nr: 25 }, { nr: 443 }, { nr: 8080 }] };
  const dienste: HousePicture = { ...zu, doors: [{ nr: 25, label: 'Mail' }, { nr: 443, label: 'Webseite' }, { nr: 8080 }] };
  const klopfen: HousePicture = { ...dienste, knock: 443 };
  const shownTexts = (el: Element) => [...el.querySelectorAll('text')].filter((t) => t.closest('[opacity="0"]') === null).map((t) => t.textContent);
  const door = (el: Element, nr: number) => el.querySelector(`[data-door="${nr}"]`)!;

  it('Haus mit Hausnummer und nummerierten Türen; ohne Dienst sind alle Türen zu', () => {
    const el = svg(<HouseScene picture={zu} progress={1} />);
    expect(shownTexts(el)).toEqual(['203.0.113.20', '25', '443', '8080']);
    for (const nr of [25, 443, 8080]) expect(door(el, nr).classList.contains('is-closed')).toBe(true);
  });

  it('Dienste: offene Türen zeigen nacheinander ihren Dienst, eine Tür ohne Dienst bleibt zu', () => {
    expect(shownTexts(svg(<HouseScene picture={dienste} progress={0} />))).not.toContain('Mail');
    const end = svg(<HouseScene picture={dienste} progress={1} />);
    expect(shownTexts(end)).toEqual(expect.arrayContaining(['Mail', 'Webseite']));
    expect(door(end, 25).classList.contains('is-open')).toBe(true);
    expect(door(end, 8080).classList.contains('is-closed')).toBe(true);
  });

  it('Anklopfen: eine Anfrage wandert zur Tür, kommt am Ende dort an, die Tür ist markiert', () => {
    const pos = (el: Element) => {
      const m = /translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(el.querySelector('.video-knock')?.getAttribute('transform') ?? '');
      return { x: Number(m?.[1]), y: Number(m?.[2]) };
    };
    const start = svg(<HouseScene picture={klopfen} progress={0.05} />);
    const mid = svg(<HouseScene picture={klopfen} progress={0.3} />);
    const end = svg(<HouseScene picture={klopfen} progress={1} />);
    expect(pos(mid).x).toBeGreaterThan(pos(start).x);
    expect(end.querySelector('.video-knock text')?.textContent).toBe('Port 443');
    expect(door(end, 443).classList.contains('is-knock')).toBe(true);
    expect(door(mid, 443).classList.contains('is-knock')).toBe(false);
    expect(end.querySelector('style, [style], image')).toBeNull();
  });
});

describe('WheelScene', () => {
  const karte: WheelPicture = { kind: 'wheel', view: 'karte', shift: 4, text: 'HALLO WELT', address: ['An Empfänger:in', 'Sonnenweg 5'] };
  const scheibe: WheelPicture = { kind: 'wheel', view: 'scheibe', shift: 4, text: 'HALLO WELT' };
  const msg = (el: Element, cls: string) => el.querySelector(`.${cls}`)?.textContent ?? '';
  /** Buchstabe ganz oben auf einem Ring (dort zeigt der Zeiger hin). */
  const top = (el: Element, ring: string) =>
    [...el.querySelectorAll(`.${ring} text`)].sort((a, b) => Number(a.getAttribute('y')) - Number(b.getAttribute('y')))[0]?.textContent;

  it('Postkarte: die Adresse bleibt lesbar, der Text wird Buchstabe für Buchstabe zur Geheimschrift', () => {
    const start = svg(<WheelScene picture={karte} progress={0} />);
    const mid = svg(<WheelScene picture={karte} progress={0.45} />);
    const end = svg(<WheelScene picture={karte} progress={1} />);
    expect(msg(start, 'video-wheel-message')).toBe('HALLO WELT');
    expect(msg(mid, 'video-wheel-message')).not.toBe('HALLO WELT');
    expect(msg(mid, 'video-wheel-message')).not.toBe('LEPPS AIPX');
    expect(msg(end, 'video-wheel-message')).toBe('LEPPS AIPX');
    for (const el of [start, end]) expect(text(el)).toMatch(/An Empfänger:in[\s\S]*Sonnenweg 5/);
  });

  it('Scheibe: der äußere Ring dreht sich um die Verschiebung, dann wird der Text daneben verschlüsselt', () => {
    const start = svg(<WheelScene picture={scheibe} progress={0} />);
    const end = svg(<WheelScene picture={scheibe} progress={1} />);
    expect(start.querySelectorAll('.video-wheel-inner text')).toHaveLength(26);
    expect(start.querySelectorAll('.video-wheel-outer text')).toHaveLength(26);
    expect([top(start, 'video-wheel-inner'), top(start, 'video-wheel-outer')]).toEqual(['A', 'A']);
    expect([top(end, 'video-wheel-inner'), top(end, 'video-wheel-outer')]).toEqual(['A', 'E']);
    expect(msg(start, 'video-wheel-cipher')).toBe('');
    expect(msg(end, 'video-wheel-plain')).toBe('HALLO WELT');
    expect(msg(end, 'video-wheel-cipher')).toBe('LEPPS AIPX');
    expect(text(end)).toContain('A wird zu E');
    expect(text(end)).not.toContain('Schlüssel');
  });

  it('mit Schlüssel: Scheibe schon gedreht, daneben „Schlüssel: 4“; keine Styles, keine Bilder', () => {
    const start = svg(<WheelScene picture={{ ...scheibe, showKey: true }} progress={0} />);
    const end = svg(<WheelScene picture={{ ...scheibe, showKey: true }} progress={1} />);
    expect(top(start, 'video-wheel-outer')).toBe('E');
    expect(msg(start, 'video-wheel-cipher')).toBe('LEPPS AIPX');
    expect(msg(end, 'video-wheel-key')).toBe('Schlüssel: 4');
    for (const el of [start, end]) expect(el.querySelector('style, [style], image')).toBeNull();
  });
});
