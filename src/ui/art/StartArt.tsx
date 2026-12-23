import { Art } from './Art';

/** Dächer mit einer Leitung von Haus zu Haus, 1200 breit und an beiden Rändern anschließend. */
function Skyline() {
  return (
    <>
      {/* Leitung über den Dächern */}
      <path className="art-magenta" d="M0 110C50 110 100 104 148 76C230 112 300 108 366 60C460 98 740 100 838 64C910 104 990 108 1056 78C1104 104 1150 110 1200 110" />
      {/* Dächer */}
      <g className="art-env">
        <path d="M0 214v-62l44-28 44 28v62M88 146l60-40 60 40v68M208 214v-54h84v54M292 142l74-48 74 48v72M440 214v-60h60M700 154h64v60M764 140l74-46 74 46v74M912 214v-58h84v58M996 144l60-36 60 36v70M1116 156l42-26 42 26v58" />
        <path d="M148 106V76M366 94V60M838 94V64M1056 108V78" />
        <path d="M182 128v-16h12v24M404 118v-18h12v26M794 120v-18h-12v26" />
        <path d="M224 160v-10h20v10M932 156v-10h20v10" />
      </g>
      {/* Fenster, nur wenige hell */}
      <path className="art-env" d="M32 164h18v18H32zM116 160h18v18h-18zM240 176h18v18h-18zM324 160h18v18h-18zM796 160h18v18h-18zM944 172h18v18h-18zM1030 160h18v18h-18zM1142 168h18v18h-18z" />
      <path className="art-window" d="M162 160h18v18h-18zM357 160h18v18h-18zM862 160h18v18h-18zM1066 160h18v18h-18z" />
    </>
  );
}

/** Startseite unten (gestaltung.md B1), Raster 1200 × 260: Schreibtisch bei Nacht, dahinter Dächer mit einer Leitung von Haus zu Haus. */
export function StartArt() {
  return (
    <Art w={1200} h={260} tone="cyan" className="start-art">
      {/* Die Häuserzeile wiederholt sich zu beiden Seiten: Auf breiten Fenstern ragt sie über das Raster hinaus. */}
      <Skyline />
      <g transform="translate(-1200 0)">
        <Skyline />
      </g>
      <g transform="translate(1200 0)">
        <Skyline />
      </g>
      {/* Schreibtisch */}
      <path className="art-plate art-plate-line" d="M-1200 214h3600v60h-3600z" />
      <path className="art-second" d="M-1200 214h3600" />
      <path className="art-env" d="M-1200 236h3600" />
      {/* Notebook */}
      <path className="art-plate art-main" d="M510 84h180a8 8 0 0 1 8 8v106H502V92a8 8 0 0 1 8-8z" />
      <path className="art-plate art-main" d="M484 198h232l10 16H474z" />
      <path className="art-lime" d="M532 116l18 15-18 15M562 146h30" />
      <path className="art-env" d="M532 170h80M624 170h36" />
      {/* Smartphone an einem kleinen Halter */}
      <path className="art-plate art-second" d="M780 142h34a6 6 0 0 1 6 6v60a6 6 0 0 1-6 6h-34a6 6 0 0 1-6-6v-60a6 6 0 0 1 6-6z" />
      <path className="art-magenta" d="M797 164l10 10-10 10-10-10z" />
      <path className="art-env" d="M791 204h12" />
      {/* Tasse */}
      <path className="art-plate art-second" d="M392 172h42v34a8 8 0 0 1-8 8h-26a8 8 0 0 1-8-8z" />
      <path className="art-second" d="M392 180h-6a10 10 0 0 0 0 20h6" />
      <path className="art-env" d="M406 162c-4-6 4-8 0-14M420 162c-4-6 4-8 0-14" />
    </Art>
  );
}
