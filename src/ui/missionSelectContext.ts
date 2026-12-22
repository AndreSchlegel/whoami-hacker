import { createContext, useContext } from 'react';

/**
 * Öffnet aus dem laufenden Spiel die Missionsauswahl (mission-select). Der Spielstand bleibt dabei unverändert; ersetzt
 * wird er erst nach der Bestätigung dort. `null` außerhalb der App (einzelne Komponenten in Tests).
 */
export const MissionSelectContext = createContext<(() => void) | null>(null);
export const useMissionSelect = () => useContext(MissionSelectContext);
