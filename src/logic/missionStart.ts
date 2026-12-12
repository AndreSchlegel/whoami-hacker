import type { GameState, Settings, StartProfile } from '../engine/types';

/** Legt ein Startprofil über den Anfangszustand (design.md D6/D7). */
export function buildStartState(_profile: StartProfile, _settings: Settings, _name: string): GameState {
  throw new Error('not implemented');
}

/** Sucht Lösungsmarker im Spielstand und in allen daraus erreichbaren Texten. Liefert die gefundenen Marker. */
export function findSolutionLeaks(_state: GameState, _markers: string[]): string[] {
  throw new Error('not implemented');
}
