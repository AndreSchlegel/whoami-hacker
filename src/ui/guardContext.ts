import { createContext, useContext } from 'react';
import type { MissionId } from '../engine/types';

/**
 * Schutzknöpfe der App (personal-help, sensitive-missions). `null` außerhalb der App (einzelne Komponenten in Tests).
 * Taskleiste und `Modal` zeigen damit dieselben Knöpfe, so bleiben sie auch über einem offenen Fenster erreichbar.
 */
export interface Guard {
  /** „Hilfe für dich“ öffnen; `null`, wo es den Knopf nicht gibt (Prolog bis Mission 4). */
  openHelp: ((opener: HTMLElement) => void) | null;
  /** „Pause / Raus hier“, nur in einer laufenden heiklen Mission. */
  pause: (() => void) | null;
  /** Vorwarnung zu einem bereitliegenden Auftrag öffnen (Auftragsmappe). */
  openGate: (id: MissionId) => void;
}
export const GuardContext = createContext<Guard | null>(null);
export const useGuard = () => useContext(GuardContext);
