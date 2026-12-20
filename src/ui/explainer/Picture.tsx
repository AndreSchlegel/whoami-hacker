import type { ScenePicture } from '../../content/de/videos';
import { TerminalScene } from './TerminalScene';
import { BoardScene } from './BoardScene';
import { TreeScene } from './TreeScene';
import { PacketScene } from './PacketScene';
import { BookScene } from './BookScene';
import { HouseScene } from './HouseScene';
import { WheelScene } from './WheelScene';

/**
 * Bild einer Szene bei einem Fortschritt (reine Funktion, design.md D10). Genutzt vom Player und, mit `progress = 1`
 * als statisches Endbild, von den Einführungskarten (Task 9.1).
 */
export function Picture({ picture, progress }: { picture: ScenePicture; progress: number }) {
  switch (picture.kind) {
    case 'terminal':
      return <TerminalScene picture={picture} progress={progress} />;
    case 'board':
      return <BoardScene picture={picture} progress={progress} />;
    case 'tree':
      return <TreeScene picture={picture} progress={progress} />;
    case 'packets':
      return <PacketScene picture={picture} progress={progress} />;
    case 'book':
      return <BookScene picture={picture} progress={progress} />;
    case 'house':
      return <HouseScene picture={picture} progress={progress} />;
    case 'wheel':
      return <WheelScene picture={picture} progress={progress} />;
    default: {
      const unknown: never = picture;
      return unknown;
    }
  }
}
