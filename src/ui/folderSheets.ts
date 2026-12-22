import type { ComponentType } from 'react';
import type { MissionId } from '../engine/types';
import { AushangM6 } from './AushangM6';

/**
 * Eigenes Element einer Mission auf ihrem Blatt in der Auftragsmappe (z. B. die Zeitungsseite von Mission 5). Nur für
 * Missionen ohne Vorwarnung: Heikle zeigen immer dasselbe hinter „Noch einmal lesen“.
 */
export const FOLDER_SHEETS: Partial<Record<MissionId, ComponentType>> = {
  m6: AushangM6,
};
