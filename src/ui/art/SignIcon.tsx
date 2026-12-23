import type { MailSign } from '../../engine/types';
import { Art } from './Art';

/** Symbole der vier Warnzeichen (mailbox-review), Raster 24 × 24. Schmückend: Der Name steht immer daneben. */
const MOTIF: Record<MailSign, string> = {
  // Umschlag mit Absenderzeile
  absender: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM6.5 9h5M6.5 12h3M16 9h1.5v2H16z',
  // Pfeil, der aus dem Rahmen hinausführt
  link: 'M11 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-6M14.5 3.5h6v6M20 4l-9 9',
  // Stoppuhr
  druck: 'M12 6a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15zM12 10v3.5l2.5 1.5M9.5 2.5h5M12 2.5V6',
  // Eingabefeld mit verdecktem Passwort
  daten: 'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM7 12h.01M10.5 12h.01M14 12h.01M17.5 9.5v5',
};

export function SignIcon({ sign }: { sign: MailSign }) {
  return (
    <Art w={24} h={24} tone="violet" className="sign-icon">
      <path d={MOTIF[sign]} />
    </Art>
  );
}
