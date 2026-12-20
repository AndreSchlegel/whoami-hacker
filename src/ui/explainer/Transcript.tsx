import type { VideoDef } from '../../content/de/videos';
import { ui } from '../../logic/text';
import { useT } from '../useT';

/**
 * Textfassung eines Videos („Alles als Text“): alle Untertitel im aktuellen Stil. Liegt im Hauptbündel, damit sie auch
 * dann da ist, wenn der Player nicht geladen werden konnte.
 */
export function Transcript({ video, open = false }: { video: VideoDef; open?: boolean }) {
  const t = useT();
  return (
    <details className="video-transcript" open={open}>
      <summary>{ui('video.transcript')}</summary>
      <ol>
        {video.scenes.map((s) => (
          <li key={s.id}>{t.def(s.caption)}</li>
        ))}
      </ol>
    </details>
  );
}
