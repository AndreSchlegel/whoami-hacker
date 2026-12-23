import type { ReactNode } from 'react';
import type { HostId } from '../../engine/types';

/** Linien des Bildschirmhintergrunds je Rechner, damit man auf einen Blick sieht, wo man ist. Raster 240 × 150. */
const MOTIF: Record<HostId, ReactNode> = {
  // Schülerzeitung: gefaltete Zeitung mit Bild und Spalten, davor ein Stift
  'ag-pc': (
    <>
      <path d="M62 30h104v90H72a10 10 0 0 1-10-10z" />
      <path d="M166 48h14v62a10 10 0 0 1-10 10h-4" />
      <path d="M76 44h76M76 54h50" />
      <path d="M76 66h36v28H76zM80 90l10-12 8 8 5-5 7 9" />
      <path d="M122 68h30M122 76h30M122 84h30M122 92h22M76 104h76" />
      <path d="M196 34l8 8-34 34-11 3 3-11z" />
    </>
  ),
  // Jugendtreff „Die Kiste“: Holzkiste, darüber Töne und ein Funkbogen
  'kiste-pc': (
    <>
      <path d="M66 70h108v50H66z" />
      <path d="M66 86h108M66 103h108M84 70v50M156 70v50" />
      <path d="M108 78h24" />
      <path d="M96 56V36l20-5v19" />
      <circle cx="91" cy="56" r="5" />
      <circle cx="111" cy="50" r="5" />
      <path d="M140 54a14 14 0 0 1 20 0M133 45a24 24 0 0 1 34 0" />
      <circle cx="150" cy="60" r="1.5" />
    </>
  ),
  // Testgerät: Handy mit Lupe
  'test-handy': (
    <>
      <path d="M92 22h50a8 8 0 0 1 8 8v90a8 8 0 0 1-8 8H92a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8z" />
      <path d="M110 30h14M112 120h10" />
      <path d="M94 46h34M94 58h26M94 70h34M94 82h20" />
      <circle cx="154" cy="82" r="17" />
      <path d="M166 95l16 17" />
    </>
  ),
};

/** Bild des fremden Rechners in der Farbe `remote`: groß als Bildschirmhintergrund, klein neben seinem Namen. Rein schmückend. */
export function HostArt({ host, small = false }: { host: HostId; small?: boolean }) {
  return (
    <svg className={small ? 'host-art small' : 'host-art'} viewBox={small ? '55 15 135 120' : '0 0 240 150'} aria-hidden="true" focusable="false" data-host={host}>
      {MOTIF[host]}
    </svg>
  );
}

/** Zwei Rechner mit Kabel: getrennt (Stecker offen) oder verbunden. Der Text daneben sagt dasselbe. */
export function CableArt({ connected = false }: { connected?: boolean }) {
  return (
    <svg className={`cable-art ${connected ? 'on' : ''}`} viewBox="0 0 240 90" aria-hidden="true" focusable="false">
      <g className="cable-own">
        <path d="M14 16h56v38H14zM34 54v10M50 54v10M26 64h32" />
        <path d="M28 28l8 7-8 7M40 42h12" />
      </g>
      <g className="cable-far">
        <path d="M170 16h56v38h-56zM190 54v10M206 54v10M182 64h32" />
        <path d="M184 30h28M184 38h18" />
      </g>
      {connected ? (
        <path className="cable-line" d="M70 35c20 0 20 14 50 14s30-14 50-14" />
      ) : (
        <>
          <path className="cable-line" d="M70 35c14 0 16 12 30 12M170 35c-14 0-16 12-30 12" />
          <path className="cable-plug" d="M100 41h8v12h-8zM108 44h5M108 50h5M140 41h-8v12h8z" />
        </>
      )}
    </svg>
  );
}
