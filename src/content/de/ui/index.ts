import { COMMON_UI } from './common';
import { PROLOG_UI } from './prolog';
import { M1_UI } from './m1';
import { M2_UI } from './m2';
import { M3_UI } from './m3';
import { M4_UI } from './m4';
import { M5_UI } from './m5';
import { M6_UI } from './m6';
import { M7_UI } from './m7';
import { M8_UI } from './m8';
import { M9_UI } from './m9';
import { ARCADE_UI } from './arcade';
import { PFADE_UI } from './pfade';
import { A2_KARTE_UI } from './a2-karte';
import { A2_KRYPTO_UI } from './a2-krypto';
import { A2_ABSCHLUSS_UI } from './a2-abschluss';
import { A2_BILDER_UI } from './a2-bilder';
import { A2_KISTE_UI } from './a2-kiste';

/**
 * Feste Beschriftungen der Oberfläche und Terminal-Ausgaben (Deutsch).
 * Anders als `TEXTS` hängen sie nicht vom Spielstil ab. Zugriff nur über `ui(key)` (siehe `logic/text.ts`):
 * Ein fehlender Schlüssel ist ein Typfehler. Platzhalter: `{name}`.
 * Weltfakten (Prüfcodes, Passwort, Adressen) stehen in `world.ts`.
 * Je Mission eine Datei; ein doppelter Schlüssel würde still überschrieben, das meldet `parts.content.test.ts`.
 */
export const UI = {
  ...COMMON_UI,
  ...PROLOG_UI,
  ...M1_UI,
  ...M2_UI,
  ...M3_UI,
  ...M4_UI,
  ...M5_UI,
  ...M6_UI,
  ...M7_UI,
  ...M8_UI,
  ...M9_UI,
  ...ARCADE_UI,
  ...PFADE_UI,
  ...A2_KARTE_UI,
  ...A2_KRYPTO_UI,
  ...A2_ABSCHLUSS_UI,
  ...A2_BILDER_UI,
  ...A2_KISTE_UI,
} as const;

export type UiKey = keyof typeof UI;

/** Teile je Mission, nur für die Prüfung auf doppelte Schlüssel. */
export const UI_PARTS: readonly object[] = [COMMON_UI, PROLOG_UI, M1_UI, M2_UI, M3_UI, M4_UI, M5_UI, M6_UI, M7_UI, M8_UI, M9_UI, ARCADE_UI, PFADE_UI, A2_KARTE_UI, A2_KRYPTO_UI, A2_ABSCHLUSS_UI, A2_BILDER_UI, A2_KISTE_UI];
