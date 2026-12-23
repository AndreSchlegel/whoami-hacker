import type { ReactNode } from 'react';

/**
 * Rahmen für alle eigenen Linienbilder (docs/reviews/2026-12-23-gremium/gestaltung.md, „Bildsprache“). Farben nur über
 * die Klassen `art-main`, `art-second`, `art-env`, `art-plate`; keine Verweise, keine Inline-Styles, keine IDs.
 * Ohne `label` ist das Bild schmückend und für Screenreader unsichtbar: Die Aussage muss dann im Text daneben stehen.
 */
export function Art({ w, h, tone = 'cyan', className = '', label, children }: { w: number; h: number; tone?: ArtTone; className?: string; label?: string; children: ReactNode }) {
  return (
    <svg
      className={`art art--${tone} ${className}`}
      viewBox={`0 0 ${w} ${h}`}
      focusable="false"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {children}
    </svg>
  );
}

export type ArtTone = 'cyan' | 'sky' | 'magenta' | 'lime' | 'violet' | 'remote' | 'calm';
