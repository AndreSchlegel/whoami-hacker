import { useEffect, useState } from 'react';
import { Modal } from './Modal';
import { ui } from '../logic/text';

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
    <Modal title={ui('small.title')}>
      <p>{ui('small.text')}</p>
      <button className="btn primary" onClick={() => setDismissed(true)}>
        {ui('small.continue')}
      </button>
    </Modal>
  );
}
