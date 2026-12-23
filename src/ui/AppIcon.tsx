import type { CSSProperties, ReactNode } from 'react';
import type { AppId, DeviceIconId } from '../engine/types';
import { DEVICE_ICONS, ICONS, UI_ICONS, type UiIconName } from './icons';

/**
 * Gemeinsamer SVG-Baustein für Symbole und Avatare (add-neon-optik D3, chat-presentation D19): immer dekorativ
 * (`aria-hidden`, nicht fokussierbar, ohne `<title>`), Raster 24 × 24. Den Namen trägt stets das umgebende Element.
 */
export function Svg({ className, children, style, ...rest }: { className: string; children: ReactNode; style?: CSSProperties } & Record<`data-${string}`, string>) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false" style={style} {...rest}>
      {children}
    </svg>
  );
}

/** Linienzeichnung: kein Füllen, Strich 2 in `currentColor`, runde Enden und Ecken. */
function Lines({ paths }: { paths: readonly string[] }) {
  return (
    <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  );
}

/**
 * Symbol einer App (Capability `app-icons`): Farbe der Gruppe, ruhiger Linien-Schein aus `styles.css`.
 * `inline` (Standard, 1,2 rem): Fenstertitel, Taskleiste, Liste „+N“. `tile`: Kachel auf Desktop und Smartphone.
 * `plain`: Motiv der App im laufenden Text (Verweis ins Lexikon, gesammelter Hinweis), in Textfarbe und ohne Schein.
 */
export function AppIcon({ app, size = 'inline', plain = false }: { app: AppId; size?: 'inline' | 'tile'; plain?: boolean }) {
  // Unbekannte ID (z. B. aus einem fremden Spielstand, den persistence.ts sonst schon filtert): kein Symbol statt Absturz.
  if (!Object.hasOwn(ICONS, app)) return null;
  const def = ICONS[app];
  return (
    <Svg className={plain ? 'app-icon app-icon--ui' : `app-icon app-icon--${def.group} app-icon--${size}`} data-icon={app}>
      <Lines paths={def.paths} />
    </Svg>
  );
}

/** Bediensymbol (Hilfe, Gerät, fremdes Gerät, Bericht verfassen): Textfarbe des Knopfs, nie ein Schein. */
export function UiIcon({ name }: { name: UiIconName }) {
  return (
    <Svg className="app-icon app-icon--ui" data-icon={name}>
      <Lines paths={UI_ICONS[name].paths} />
    </Svg>
  );
}

/** Gerätebild (Netzwerkkarte, Karte und Liste): Textfarbe, kein Schein, für alle Geräte gleich. */
export function DeviceIcon({ name }: { name: DeviceIconId }) {
  return (
    <Svg className="app-icon app-icon--ui device-icon" data-icon={name}>
      <Lines paths={DEVICE_ICONS[name].paths} />
    </Svg>
  );
}
