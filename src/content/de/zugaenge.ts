import type { AccessDef } from '../../engine/types';

/**
 * Geteilte Zugänge (Capability `password-manager`, design.md D4): je Auftrag mit Fernanmeldung genau einer. Es gibt kein
 * Passwortfeld, nur Gerät, Konto, wer teilt, Zweck und wer die Freigabe beendet. Nachschlagen nur über `accessById`.
 */
export const ACCESS: Readonly<Record<string, AccessDef>> = {
  'm2-ag-pc': {
    host: 'ag-pc',
    account: 'ag',
    sharedBy: 'Frau Demir über Nyx',
    purpose: 'Fernwartung für den Auftrag der Schülerzeitungs-AG',
    endedBy: 'Frau Demir',
  },
  'm3-kiste-netz': {
    host: 'kiste-pc',
    account: 'kiste',
    sharedBy: 'Herr Okafor über Nyx',
    purpose: 'Netz der Kiste prüfen',
    endedBy: 'Herrn Okafor',
  },
  'm4-kiste-ag': {
    host: 'kiste-pc',
    account: 'kiste',
    sharedBy: 'Herr Okafor über Nyx',
    purpose: 'Übergabe der Technik-AG',
    endedBy: 'Herrn Okafor',
  },
  'm6-test-handy': {
    host: 'test-handy',
    account: 'test',
    sharedBy: 'Frau Demir',
    purpose: 'Planino prüfen',
    endedBy: 'Frau Demir',
  },
};

/** Zugang zu einer Kennung, nur über eigene Schlüssel (kein `__proto__` und Co.). */
export function accessById(id: string | undefined): AccessDef | undefined {
  return id !== undefined && Object.hasOwn(ACCESS, id) ? ACCESS[id] : undefined;
}

/** Feste Maske für einen geteilten Zugang (UI-Text, kein Passwort; acht Punkte, unabhängig von irgendeiner Länge). */
export const ACCESS_MASK = '••••••••';
