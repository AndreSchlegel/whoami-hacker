import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useGame } from '../engine/GameContext';

/**
 * Notebook-Rahmen um den Desktop (Capability `fake-desktop`, design.md D1/D2). Das innere `.notebook-screen` ist in der
 * Desktop-Szene ein Container (`container-type: size`, `contain: layout paint`): Taskleiste, Tipps, Meldungen und Hilfe
 * ordnen sich darin an, Dialoge (Portal in `document.body`) liegen darüber und werden nie abgeschnitten.
 * Die DOM-Struktur ist in beiden Szenen gleich, damit beim Wechsel nichts neu eingehängt wird.
 */
export function NotebookFrame({ active, children }: { active: boolean; children: ReactNode }) {
  const { state } = useGame();
  const framed = active && state.settings.frame;
  const entered = useRef(false);
  const [enter, setEnter] = useState(false);

  // Einblendung nur beim ersten Erscheinen des Notebooks, nie wieder (auch nicht nach Umschalten des Rahmens).
  useEffect(() => {
    if (!active || entered.current) return;
    entered.current = true;
    setEnter(true);
  }, [active]);
  useEffect(() => {
    if (!enter) return;
    const id = setTimeout(() => setEnter(false), 700);
    return () => clearTimeout(id);
  }, [enter]);

  const cls = ['notebook', active && 'desktop-mode', framed && 'framed', enter && 'enter'].filter(Boolean).join(' ');
  return (
    <div className={cls} onAnimationEnd={(e) => e.target === e.currentTarget && setEnter(false)}>
      <div className="notebook-lid">
        <div className={`notebook-screen ${active ? 'contained' : ''}`}>{children}</div>
      </div>
      {framed && <div className="notebook-base" aria-hidden="true" />}
    </div>
  );
}
