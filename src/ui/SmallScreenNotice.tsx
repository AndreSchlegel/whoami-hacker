import { useEffect, useState } from 'react';
import { Modal } from './Modal';

export const MIN_WIDTH = 1024;

export function SmallScreenNotice() {
  const [narrow, setNarrow] = useState(() => window.innerWidth < MIN_WIDTH);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < MIN_WIDTH);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!narrow || dismissed) return null;
  return (
    <Modal title="Am besten am PC oder Laptop">
      <p>
        whoami: Hacker ist für einen PC oder Laptop mit Tastatur gemacht. Auf kleinen Bildschirmen passt nicht alles hin,
        und das Terminal braucht eine echte Tastatur.
      </p>
      <button className="btn primary" onClick={() => setDismissed(true)}>
        Trotzdem weiter
      </button>
    </Modal>
  );
}
