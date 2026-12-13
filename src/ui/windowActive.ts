import { createContext, useContext } from 'react';

/**
 * Ist das umgebende Fenster das vordere (design.md D13)? Der Chat zählt Nachrichten nur im vorderen Fenster als
 * gelesen. Außerhalb eines Fensters (Smartphone, Tests) gilt „vorn“.
 */
export const WindowActive = createContext(true);
export const useWindowActive = () => useContext(WindowActive);
