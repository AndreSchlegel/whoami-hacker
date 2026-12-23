import type { ReactNode } from 'react';
import type { MotifId } from '../../content/de/headPictures';
import { Art, type ArtTone } from './Art';

/** Schlüssel, Bart nach rechts; Raster-Ursprung ist die Mitte des Rings. */
const Key = ({ x, y, cls = 'art-main' }: { x: number; y: number; cls?: string }) => (
  <g className={cls} transform={`translate(${x} ${y})`}>
    <circle r="8" />
    <path d="M8 0h30M29 0v8M37 0v7" />
  </g>
);

/** Blatt mit umgeknickter Ecke. */
const Sheet = ({ x, y, cls = 'art-second' }: { x: number; y: number; cls?: string }) => (
  <path className={`${cls} art-plate`} d={`M${x} ${y}h46l18 18v64h-64zM${x + 46} ${y}v18h18`} />
);

/** Zwei verschiedene Fingerabdrücke: `a` gleichmäßige Bögen, `b` ein Wirbel. */
const PRINT = {
  a: 'M-20 14C-24-12-12-28 0-28s24 16 20 42M-13 20C-17-6-9-20 0-20s17 14 13 40M-6 23C-9 0-6-12 0-12s9 12 6 35M0-3v25',
  b: 'M-20 14C-24-12-12-28 0-28s24 16 20 42M-14 18c-6-22 2-38 14-38 14 0 18 16 12 28-4 9-16 9-18 0-2-7 2-13 7-11 4 2 3 7 0 8M-8 22c4 3 12 3 18-2',
};
const Print = ({ x, y, kind, cls }: { x: number; y: number; kind: keyof typeof PRINT; cls: string }) => (
  <path className={cls} transform={`translate(${x} ${y})`} d={PRINT[kind]} />
);

/** Ein Schrank mit offener Schublade, darin eine Programmkarte; darüber der Ort. */
const Place = ({ x, place, mark }: { x: number; place: string; mark: string }) => (
  <g transform={`translate(${x} 0)`}>
    <path className="art-mid art-plate" d="M0 92h136v112H0zM0 166h136" />
    <path className="art-mid" d="M56 186h24" />
    <path className="art-second art-paper" d="M30 78h76v50H30z" />
    <circle className="art-second" cx="48" cy="98" r="8" />
    <path className="art-second" d="M48 93v5l4 2" />
    <text className="art-text" x="80" y="104" textAnchor="middle">uhr</text>
    <path className="art-mid art-plate" d="M-6 122h148v32H-6z" />
    <path className="art-mid" d="M56 138h24" />
    <path className="art-main art-paper" d="M6 24h124a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H76l-8 10-8-10H6a6 6 0 0 1-6-6V30a6 6 0 0 1 6-6z" />
    <text className="art-text art-text--main" x="8" y="46">{place}</text>
    <path className="art-main" d={mark} />
  </g>
);

const MOTIFS: Record<MotifId, { tone: ArtTone; art: ReactNode }> = {
  // H1: Hauseingang mit Klingel, daneben eine Karte mit Haken: erst fragen, dann eintreten
  erlaubnis: {
    tone: 'magenta',
    art: (
      <>
        <path className="art-mid" d="M40 204h320" />
        <path className="art-second art-plate" d="M84 20h120v184H84z" />
        <path className="art-second art-paper" d="M98 34h92v170H98z" />
        <path className="art-mid" d="M114 50h60v54h-60zM114 122h60v66h-60z" />
        <circle className="art-second" cx="179" cy="114" r="4" />
        <path className="art-main art-paper" d="M226 34h96v62h-96z" />
        <path className="art-main" d="M240 64l12 12 24-27" />
        <path className="art-mid" d="M290 56h18M290 74h18" />
        <path className="art-second art-plate" d="M228 118h32v52h-32z" />
        <circle className="art-second" cx="244" cy="136" r="7" />
        <path className="art-mid" d="M236 157h16" />
        <path className="art-main" d="M272 126a16 16 0 0 1 0 22M283 118a28 28 0 0 1 0 38" />
      </>
    ),
  },
  // H2: Vier zufällige Dinge an einer Kette gegen ein kurzes Kärtchen
  passphrase: {
    tone: 'violet',
    art: (
      <>
        <path className="art-main" d="M106 72h20M186 72h20M266 72h20" />
        <path className="art-main art-paper" d="M42 36h64v72H42zM126 36h60v72h-60zM206 36h60v72h-60zM286 36h64v72h-64z" />
        {/* Fisch, Baum, Boot, Stern */}
        <path className="art-second" d="M52 73c9-15 26-15 36 0-10 15-27 15-36 0zM88 73l11-10v20zM64 70h.01" />
        <path className="art-second" d="M156 48l-15 21h8l-11 18h36l-11-18h8zM156 87v11" />
        <path className="art-second" d="M216 84h40l-8 13h-24zM236 78V48l15 30zM230 78V58l-10 20z" />
        <path className="art-second" d="M318 50l6.5 14 15.5 2-11.5 10.5 3 15.5-13.5-7.5-13.5 7.5 3-15.5L296 66l15.5-2z" />
        <path className="art-main" d="M42 122v10h308v-10" />
        <path className="art-mid art-paper" d="M42 154h64v32H42z" />
        <path className="art-point" d="M59 170h.01M74 170h.01M89 170h.01" />
        <path className="art-mid" d="M42 198v8h64v-8" />
      </>
    ),
  },
  // H3: Tresor, darin Schlüssel mit Punkten statt Passwörtern
  tresor: {
    tone: 'violet',
    art: (
      <>
        <path className="art-main art-plate" d="M136 22h196v166H136z" />
        <path className="art-main art-paper" d="M152 38h164v134H152z" />
        <path className="art-mid" d="M152 82h164M152 127h164" />
        <path className="art-main" d="M156 188v14h24v-14M288 188v14h24v-14" />
        <path className="art-second art-plate" d="M136 22L64 40v166l72-18z" />
        <circle className="art-second" cx="100" cy="114" r="18" />
        <path className="art-second" d="M100 88v12M100 128v12M78 119l8-2M114 111l8-2" />
        <Key x={174} y={60} cls="art-second" />
        <Key x={174} y={104} cls="art-second" />
        <Key x={174} y={149} cls="art-second" />
        <path className="art-point art-point--main" d="M232 60h.01M248 60h.01M264 60h.01M280 60h.01M296 60h.01M232 104h.01M248 104h.01M264 104h.01M280 104h.01M296 104h.01M232 149h.01M248 149h.01M264 149h.01M280 149h.01M296 149h.01" />
      </>
    ),
  },
  // H4: Vier harmlose Schnipsel ergeben zusammen einen Steckbrief (ohne Gesicht)
  schnipsel: {
    tone: 'sky',
    art: (
      <>
        <path className="art-main" d="M92 58l66 30M92 168l66-30M308 58l-66 30M308 168l-66-30" />
        <path className="art-second art-plate" d="M28 26h64v60H28zM28 138h64v60H28zM308 26h64v60h-64zM308 138h64v60h-64z" />
        {/* Ball */}
        <circle className="art-second" cx="60" cy="56" r="19" />
        <path className="art-second" d="M60 47l9 6.5-3.5 10.5h-11L51 53.5zM60 47V37M69 53.5l9-3M65.5 64l6 8M54.5 64l-6 8M51 53.5l-9-3" />
        {/* Pfote */}
        <path className="art-second" d="M60 168c8 0 15 7 15 13 0 7-9 4-15 4s-15 3-15-4c0-6 7-13 15-13z" />
        <path className="art-second" d="M43 164a4 5.5 0 1 0 .01 0M53 152a4 6 0 1 0 .01 0M67 152a4 6 0 1 0 .01 0M77 164a4 5.5 0 1 0 .01 0" />
        {/* Schulhaus */}
        <path className="art-second" d="M318 76V54h44v22zM328 54l12-12 12 12M336 76V66h8v10M324 62h4M352 62h4M340 42V34h8" />
        {/* Kalenderblatt, ohne Zahl */}
        <path className="art-second" d="M320 152h40v36h-40zM320 163h40M330 147v9M350 147v9M330 172h.01M340 172h.01M350 172h.01M330 180h.01M340 180h.01" />
        <path className="art-main art-paper" d="M158 40h84v146h-84z" />
        <path className="art-main" d="M174 56h52v48h-52z" />
        <path className="art-mid" d="M191 75c0-13 19-13 19-1 0 7-10 7-10 14M200 95h.01" />
        <path className="art-mid" d="M174 122h52M174 138h52M174 154h36M174 170h44" />
      </>
    ),
  },
  // H5: Schublade mit drei Mappen, die hinterste gestrichelt und mit Punkt vor dem Namen
  versteckt: {
    tone: 'lime',
    art: (
      <>
        <path className="art-main" strokeDasharray="7 7" d="M108 110V28h54l12 12h118v70" />
        <path className="art-point art-point--main" d="M126 58h.01" />
        <path className="art-main" strokeDasharray="7 7" d="M138 58h72" />
        <path className="art-second art-plate" d="M96 142V74h54l12 12h142v56z" />
        <path className="art-second" d="M116 102h62" />
        <path className="art-second art-plate" d="M84 160v-44h54l12 12h166v32z" />
        <path className="art-second" d="M104 144h84" />
        <path className="art-mid art-plate" d="M60 152h280v52H60z" />
        <path className="art-mid" d="M176 172h48v10h-48z" />
      </>
    ),
  },
  // H6: Derselbe Name an zwei Orten. Der Beispielname kommt im Spiel nicht vor; das Bild steht nur im Handbuch, dort erst mit dem Prozess-Schritt.
  ort: {
    tone: 'lime',
    art: (
      <>
        <Place x={36} place="/system" mark="M112 41l5 5 9-12" />
        <Place x={228} place="/downloads" mark="M113 37c0-7 12-7 12 0 0 5-6 4-6 9M119 50h.01" />
      </>
    ),
  },
  // H7: Der Link nennt ein Ziel, führt aber woanders hin
  link: {
    tone: 'cyan',
    art: (
      <>
        <path className="art-second art-plate" d="M28 66h150v98H28z" />
        <path className="art-second" d="M28 66l75 46 75-46" />
        <path className="art-main" d="M56 142h94" />
        <path className="art-mid" strokeDasharray="6 7" d="M188 100c40 0 40-42 88-42" />
        <path className="art-mid" d="M268 50l10 8-10 8" />
        <path className="art-main" d="M188 142c40 0 40 26 86 26M264 159l12 9-12 9" />
        <path className="art-mid art-plate" d="M296 82V46l32-22 32 22v36z" />
        <path className="art-mid" d="M318 82V62h20v20" />
        <path className="art-main art-paper" d="M294 130h70v68h-70zM294 146h70" />
        <path className="art-main" d="M332 154v22a9 9 0 0 1-18 0v-4l6 5" />
        <circle className="art-main" cx="332" cy="151" r="2" />
      </>
    ),
  },
  // H8: Gleiches Blatt, gleicher Fingerabdruck; ein geänderter Strich, ein anderer Abdruck
  abdruck: {
    tone: 'violet',
    art: (
      <>
        <Sheet x={36} y={20} />
        <Sheet x={148} y={20} />
        <Sheet x={296} y={20} />
        <path className="art-second" d="M48 46h36M48 60h40M48 74h28M48 88h36M160 46h36M160 60h40M160 74h28M160 88h36M308 46h36M308 60h40M308 88h36" />
        <path className="art-main" d="M308 74l6-5 6 10 6-10 6 10 6-5" />
        <path className="art-mid" d="M68 112v18M180 112v18M328 112v18" />
        <Print x={68} y={170} kind="a" cls="art-second" />
        <Print x={180} y={170} kind="a" cls="art-second" />
        <Print x={328} y={170} kind="b" cls="art-main" />
        <path className="art-second" d="M114 164h20M114 174h20" />
        <path className="art-main" d="M244 164h20M244 174h20M262 154l-16 30" />
      </>
    ),
  },
  // Schlüssel und Datei reisen auf getrennten Wegen
  wege: {
    tone: 'violet',
    art: (
      <>
        <path className="art-mid" strokeDasharray="6 7" d="M92 92c30-44 60-46 74-46M236 46c22 0 44 10 70 44" />
        <path className="art-main" strokeDasharray="6 7" d="M92 134c30 44 60 46 74 46M242 180c18 0 40-6 66-44" />
        <path className="art-second art-plate" d="M28 92l32-24 32 24v44H28zM308 92l32-24 32 24v44h-64z" />
        <path className="art-second" d="M52 136v-22h16v22M332 136v-22h16v22" />
        <path className="art-second art-plate" d="M170 16h44l16 16v54h-60zM214 16v16h16" />
        <path className="art-second" d="M180 46l6-5 6 9 6-9 6 9 6-9 6 5M180 62l6-5 6 9 6-9 6 9 6-9 6 5" />
        <Key x={182} y={180} />
      </>
    ),
  },
};

export function MotifArt({ id }: { id: MotifId }) {
  const m = MOTIFS[id];
  return (
    <Art w={400} h={225} tone={m.tone} className="motif-art">
      {m.art}
    </Art>
  );
}
