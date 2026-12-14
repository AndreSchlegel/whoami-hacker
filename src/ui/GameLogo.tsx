import { useId } from 'react';
import { LOCKUP, WORDMARK, type LogoPart } from './logo';

/**
 * Logo „whoami: Hacker“ als Inline-SVG (docs/design/logo-vorschlag.md). Immer dekorativ (`aria-hidden`): Den Namen
 * trägt das umgebende Element, auf der Startseite der `<h1>`. Farben, Schein und Animation stehen in `styles.css`
 * (Abschnitt „Logo“), nicht im SVG: Die CSP (`style-src 'self'`) erlaubt dort weder `<style>` noch `style=""`.
 *
 * Ebenen je Farbteil: Schein (SVG-Filter, unscharf), Röhre, heller Kern. „Effekte aus“ blendet den Schein aus
 * (Regel N3: Effekte aus heißt kein Leuchten); „Bewegung reduzieren“ hält die Animation an, der Schein ruht dann.
 */
function Paths({ part }: { part: LogoPart }) {
  return (
    <>
      {part.paths.map((p, i) => (
        <path key={i} d={p.d} transform={p.x ? `translate(${p.x} 0)` : undefined} />
      ))}
    </>
  );
}

function LogoSvg({
  variant,
  viewBox,
  parts,
  plate,
  animate,
}: {
  variant: 'wordmark' | 'lockup';
  viewBox: string;
  parts: LogoPart[];
  plate?: { d: string; transform: string };
  animate: boolean;
}) {
  // Jede Instanz braucht eine eigene Filter-ID (Startseite und Elternseite können gleichzeitig im DOM sein).
  const blur = `wh-logo-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}-blur`;
  const anim = (cls: string) => (animate ? ` ${cls}` : '');
  return (
    <svg className={`wh-logo wh-logo--${variant}`} viewBox={viewBox} aria-hidden="true" focusable="false" data-logo={variant}>
      <defs>
        <filter id={blur} x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
      {plate && <path className="wh-logo-plate" d={plate.d} transform={plate.transform} />}
      <g className="wh-logo-glow" filter={`url(#${blur})`}>
        {parts
          .filter((p) => p.glow)
          .map((p) => (
            <g
              key={p.key}
              className={`wh-logo-${p.color}${p.step ? anim(`wh-logo-on-${p.step}`) : ''}`}
              transform={p.transform}
              strokeWidth={p.stroke ?? 2}
            >
              <Paths part={p} />
            </g>
          ))}
      </g>
      {parts.map((p) => (
        <g
          key={p.key}
          className={`wh-logo-tube wh-logo-${p.color}${p.key === 'cursor' ? anim('wh-logo-cursor') : ''}`}
          transform={p.transform}
          strokeWidth={p.stroke ?? 2}
        >
          <Paths part={p} />
        </g>
      ))}
      {parts
        .filter((p) => p.core)
        .map((p) => (
          <g key={p.key} className="wh-logo-core" transform={p.transform}>
            <Paths part={p} />
          </g>
        ))}
    </svg>
  );
}

/** A · Wortmarke für die Startseite: glüht einmal auf, danach atmet der Schein langsam (6 s je Zug). */
export function Wordmark() {
  return <LogoSvg variant="wordmark" viewBox={WORDMARK.viewBox} parts={WORDMARK.parts} animate />;
}

/** B · Zeichen plus Wortmarke, ruhig ohne Animation (Seite „Für Erwachsene“). */
export function LogoLockup() {
  return <LogoSvg variant="lockup" viewBox={LOCKUP.viewBox} parts={LOCKUP.parts} plate={LOCKUP.plate} animate={false} />;
}
