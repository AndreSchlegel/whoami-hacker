import { describe, expect, it } from 'vitest';
import type { FsNode } from '../engine/types';
import { access, completePath, displayPath, findNode, listDir, readFile, resolvePath, suggestName } from './fs';

/** Kleiner Test-Baum, unabhängig vom echten Inhalt. */
const ROOT: FsNode = {
  name: '',
  children: [
    {
      name: 'home',
      children: [
        {
          name: 'ag',
          children: [
            { name: 'Dokumente', children: [{ name: 'AG-Orga', children: [{ name: 'Probleme.txt', lines: [{ text: 'a' }] }] }] },
            { name: 'Downloads', children: [] },
            { name: '.skingen', children: [{ name: 'config.txt', lines: [{ text: 'x' }] }] },
            { name: '.einstellungen', children: [] },
          ],
        },
        { name: 'lena', children: [{ name: 'privat', locked: true, children: [{ name: 'kopie', children: [{ name: 'l.txt', lines: [{ text: 'l' }] }] }, { name: 'tagebuch.txt', lines: [{ text: 't' }] }] }] },
      ],
    },
  ],
};
const HOME = '/home/ag';
const res = (cwd: string, input: string, granted: string[] = []) => resolvePath(ROOT, HOME, cwd, input, granted);

describe('3.1 Pfade auflösen', () => {
  it('relativ, absolut, .., ~, Groß-/Kleinschreibung, / am Ende', () => {
    expect(res(HOME, 'Dokumente')).toMatchObject({ ok: true, path: '/home/ag/Dokumente' });
    expect(res(HOME, 'DOKUMENTE/')).toMatchObject({ ok: true, path: '/home/ag/Dokumente' });
    expect(res('/home/ag/Dokumente', '..')).toMatchObject({ ok: true, path: '/home/ag' });
    expect(res('/home/ag/Dokumente', '~')).toMatchObject({ ok: true, path: '/home/ag' });
    expect(res('/', '~/dokumente/ag-orga/probleme.txt')).toMatchObject({ ok: true, path: '/home/ag/Dokumente/AG-Orga/Probleme.txt' });
    expect(res(HOME, '/home/ag/./Dokumente//AG-Orga')).toMatchObject({ ok: true, path: '/home/ag/Dokumente/AG-Orga' });
    expect(res('/', '../..')).toMatchObject({ ok: true, path: '/' });
    expect(res(HOME, '  Dokumente  ')).toMatchObject({ ok: true, path: '/home/ag/Dokumente' });
  });

  it('unbekannte Pfade nennen den fehlenden Namen und einen Vorschlag', () => {
    expect(res(HOME, 'dokumnete')).toEqual({ ok: false, reason: 'unknown', name: 'dokumnete', suggestion: 'Dokumente' });
    expect(res(HOME, 'Dokumente/xyz')).toEqual({ ok: false, reason: 'unknown', name: 'xyz', suggestion: null });
    expect(res(HOME, 'Dokumente/AG-Orga/Probleme.txt/mehr')).toMatchObject({ ok: false, reason: 'notDir' });
  });

  it('gesperrter Ordner vor und nach der Zustimmung (nur der freigegebene Unterordner)', () => {
    expect(res(HOME, '/home/lena/privat')).toEqual({ ok: false, reason: 'denied', path: '/home/lena/privat' });
    expect(res(HOME, '/home/lena/privat/kopie/l.txt')).toEqual({ ok: false, reason: 'denied', path: '/home/lena/privat' });
    // Auch ein erfundener Name im gesperrten Ordner verrät nichts.
    expect(res(HOME, '/home/lena/privat/gibtsnicht')).toEqual({ ok: false, reason: 'denied', path: '/home/lena/privat' });
    const g = ['/home/lena/privat/kopie'];
    expect(res(HOME, '/home/lena/privat/kopie/l.txt', g)).toMatchObject({ ok: true, path: '/home/lena/privat/kopie/l.txt' });
    expect(res(HOME, '/home/lena/privat', g)).toMatchObject({ ok: true, path: '/home/lena/privat' });
    expect(res(HOME, '/home/lena/privat/tagebuch.txt', g)).toEqual({ ok: false, reason: 'denied', path: '/home/lena/privat' });
    expect(access(ROOT, '/home/lena/privat', g)).toBe('partial');
    expect(access(ROOT, '/home/lena/privat/kopie', g)).toBe('full');
    expect(access(ROOT, '/home/lena/privat', [])).toBe('denied');
    expect(access(ROOT, '/home/ag', [])).toBe('full');
  });

  it('auflisten mit und ohne versteckte Einträge, gesperrte mit Schloss, teilweise freigegeben nur der Weg', () => {
    expect(listDir(ROOT, '/home/ag', [], false).map((e) => e.name)).toEqual(['Dokumente', 'Downloads']);
    expect(listDir(ROOT, '/home/ag', [], true).map((e) => e.name)).toEqual(['Dokumente', 'Downloads', '.skingen', '.einstellungen']);
    expect(listDir(ROOT, '/home/lena', [], false)).toEqual([{ name: 'privat', type: 'locked', path: '/home/lena/privat' }]);
    expect(listDir(ROOT, '/home/lena/privat', ['/home/lena/privat/kopie'], false)).toEqual([{ name: 'kopie', type: 'dir', path: '/home/lena/privat/kopie' }]);
    expect(listDir(ROOT, '/home/lena', ['/home/lena/privat/kopie'], false)[0].type).toBe('dir');
  });

  it('lesen liefert Zeilen nur bei vollem Zugriff', () => {
    expect(readFile(ROOT, '/home/ag/Dokumente/AG-Orga/Probleme.txt', [])).toEqual([{ text: 'a' }]);
    expect(readFile(ROOT, '/home/lena/privat/tagebuch.txt', ['/home/lena/privat/kopie'])).toBeNull();
    expect(readFile(ROOT, '/home/ag/Dokumente', [])).toBeNull();
    expect(findNode(ROOT, '/home/ag/.skingen')?.children).toHaveLength(1);
  });

  it('zeigt Pfade mit ~ für das Home', () => {
    expect(displayPath('/home/ag', HOME)).toBe('~');
    expect(displayPath('/home/ag/Dokumente', HOME)).toBe('~/Dokumente');
    expect(displayPath('/home/lena', HOME)).toBe('/home/lena');
    expect(displayPath('/', HOME)).toBe('/');
  });
});

describe('3.2 Vorschläge und Vervollständigung', () => {
  it('Levenshtein-Vorschlag ohne Beachtung der Schreibweise', () => {
    expect(suggestName('dokumnete', ['Dokumente', 'Downloads'])).toBe('Dokumente');
    expect(suggestName('xyz', ['Dokumente', 'Downloads'])).toBeNull();
    expect(suggestName('downlods', ['Dokumente', 'Downloads'])).toBe('Downloads');
  });

  it('eindeutig ergänzen (Ordner mit /), mehrdeutig auflisten', () => {
    expect(completePath(ROOT, HOME, HOME, 'Dok', [])).toEqual({ kind: 'one', value: 'Dokumente/' });
    expect(completePath(ROOT, HOME, HOME, 'dok', [])).toEqual({ kind: 'one', value: 'Dokumente/' });
    expect(completePath(ROOT, HOME, HOME, 'Dokumente/AG-Orga/Pro', [])).toEqual({ kind: 'one', value: 'Dokumente/AG-Orga/Probleme.txt' });
    expect(completePath(ROOT, HOME, HOME, '.', [])).toEqual({ kind: 'many', options: ['.skingen', '.einstellungen'] });
    expect(completePath(ROOT, HOME, HOME, 'Do', [])).toEqual({ kind: 'many', options: ['Dokumente', 'Downloads'] });
    expect(completePath(ROOT, HOME, HOME, 'zz', [])).toEqual({ kind: 'none' });
    expect(completePath(ROOT, HOME, HOME, '/home/lena/privat/k', [])).toEqual({ kind: 'none' });
  });
});
