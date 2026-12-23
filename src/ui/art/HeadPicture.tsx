import type { CSSProperties } from 'react';
import { HEAD_PICTURES, type HeadPictureId } from '../../content/de/headPictures';
import { ui } from '../../logic/text';
import { StillPicture } from '../explainer/lazy';
import { LazyArt } from './LazyArt';

/**
 * Kopfbild eines Handbuch-Eintrags oder Lexikon-Artikels, direkt unter dem Kernsatz. Der Rahmen hat seine Größe schon
 * vor dem Laden (Seitenverhältnis über `--ratio`), damit der Text darunter nicht springt.
 */
export function HeadPicture({ id }: { id: HeadPictureId }) {
  const def = HEAD_PICTURES[id];
  const label = ui(def.alt);
  const [, , w, h] = 'crop' in def ? def.crop : [0, 0, 400, 225];
  return (
    <div className="head-picture" role="img" aria-label={label} data-picture={id} style={{ '--ratio': w / h } as CSSProperties}>
      {'scene' in def ? (
        <StillPicture className="head-picture-scene" picture={def.scene} viewBox={def.crop.join(' ')} />
      ) : (
        <LazyArt>{({ MotifArt }) => <MotifArt id={def.motif} />}</LazyArt>
      )}
    </div>
  );
}
