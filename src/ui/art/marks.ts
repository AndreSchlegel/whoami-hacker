/** Anzeigegrößen der Signets und Rangzeichen in Pixeln bei Schrift „Normal“ (in `styles.css` als rem). */
export type MarkSize = 24 | 32 | 48 | 72 | 96;

/** Klassen: kleine Zeichen bekommen einen kräftigeren Strich und lassen Nebenlinien (`art-fine`) weg. */
export const markClass = (size: MarkSize) => `art-mark art-mark--${size}${size <= 32 ? ' art-mark--small' : ''}`;
