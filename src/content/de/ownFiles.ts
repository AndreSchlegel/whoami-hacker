import type { FsNode } from '../../engine/types';
import { MO_LOG, MO_LOG_FILE, MO_LOG_FLAG } from './feed';
import { UEBUNGSKISTE } from './uebungskiste';

/**
 * Labor-Dateien auf dem eigenen Laptop (Mission 5, D18). `ls`, `cat` und `grep` lesen sie ohne Anmeldung, sobald die
 * Story das Flag gesetzt hat. Auf einem fremden Gerät gibt es sie nicht.
 */
export interface OwnFile {
  name: string;
  flag: string;
  lines: readonly string[];
}

export const OWN_FILES: readonly OwnFile[] = [{ name: MO_LOG_FILE, flag: MO_LOG_FLAG, lines: MO_LOG }];

/** Home-Ordner auf dem eigenen Laptop und sein Dateibaum: Labor-Dateien und Übungskiste. Kein Ziel für `verbinde`. */
export const OWN_HOME = '/home/neon';
export const OWN_ROOT: FsNode = {
  name: '/',
  children: [
    { name: 'home', children: [{ name: 'neon', children: [...OWN_FILES.map((f): FsNode => ({ name: f.name, flag: f.flag, lines: f.lines.map((text) => ({ text })) })), UEBUNGSKISTE] }] },
  ],
};

/** Pfad ab dem Home-Ordner, wie er in gespeicherten Zeilen steht (`mo-freitag.log`, `uebungskiste/kueche/keks.log`). */
export const ownRel = (path: string): string => path.slice(OWN_HOME.length + 1);

/** Datei zu einem solchen Pfad, sonst `undefined`. */
export function ownFileNode(rel: string | undefined): FsNode | undefined {
  let node: FsNode | undefined = OWN_ROOT.children![0].children![0];
  for (const seg of (rel ?? '').split('/')) node = node?.children?.find((c) => c.name === seg);
  return node?.lines ? node : undefined;
}
