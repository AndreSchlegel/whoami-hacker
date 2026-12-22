import { MO_LOG, MO_LOG_FILE, MO_LOG_FLAG } from './feed';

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
