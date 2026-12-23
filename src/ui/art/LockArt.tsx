import { Art } from './Art';

/**
 * Schloss, dessen Bügel sich beim Erscheinen einmal öffnet (crypto-lab, „Ruhiger Hack-Effekt“). Gezeichnet ist der
 * offene Zustand; nur die CSS-Animation beginnt geschlossen. Ohne Effekte ist es deshalb gleich offen.
 */
export function LockArt() {
  return (
    <Art w={96} h={96} tone="violet" className="lock-art">
      <path className="art-main lock-shackle" d="M32 60V34a16 16 0 0 1 32 0v14" />
      <path className="art-main art-plate" d="M24 46h48a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V50a4 4 0 0 1 4-4z" />
      <path className="art-second" d="M48 60a4 4 0 0 1 2 7.5V74h-4v-6.5A4 4 0 0 1 48 60z" />
    </Art>
  );
}
