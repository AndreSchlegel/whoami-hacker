import { useId, useState } from 'react';
import { MISSIONS } from '../content/de/missions';
import { PATHS, type PathDef } from '../content/de/paths';
import { useGame } from '../engine/GameContext';
import { MISSION_CLOSED_EVENT, type MissionDef } from '../engine/types';
import { ui } from '../logic/text';
import { Art } from './art/Art';
import { markClass } from './art/marks';
import { MissionMark } from './art/MissionMark';
import { ConfirmReplace } from './StartScreen';

/** Rückfrage vor einem Missionsstart mit Spielstand. Wer Mission 9 geschafft hat, liest dazu, was bleibt (`keepArcade`). */
export function ConfirmMission({ mission, onYes, onCancel }: { mission: MissionDef; onYes: () => void; onCancel: () => void }) {
  const { state } = useGame();
  const done = state.flags.includes(MISSION_CLOSED_EVENT('m9'));
  const note = done ? ui(mission.id === 'm9' ? 'paths.again' : 'paths.keep') : undefined;
  return <ConfirmReplace title={ui('select.confirm.title')} yesLabel={ui('select.confirm.yes')} note={note} onYes={onYes} onCancel={onCancel} />;
}

/** Drei Schieberegler: das Zeichen fürs Basteln. */
function SlidersMark() {
  return (
    <Art w={96} h={96} tone="lime" className={markClass(48)}>
      <path className="art-second" d="M22 12v72M48 12v72M74 12v72" />
      <path className="art-plate art-main" d="M12 52h20v12H12zM38 24h20v12H38zM64 42h20v12H64z" />
    </Art>
  );
}

/**
 * Die drei Einstiege nach dem Schnellstart und oben in „Mission wählen“. Mit Spielstand fragt der Missionsstart nach;
 * die Spielwerkstatt ändert keinen Spielstand und fragt nicht.
 */
export function PathCards({ title, onMission, onWorkshop }: { title: string; onMission: (m: MissionDef) => void; onWorkshop: () => void }) {
  const { state } = useGame();
  const [pending, setPending] = useState<MissionDef | null>(null);
  const titleId = useId();
  const pick = (path: PathDef) => {
    const mission = MISSIONS.find((m) => m.id === path.mission);
    if (!mission) onWorkshop();
    else if (state.beat >= 0) setPending(mission);
    else onMission(mission);
  };
  return (
    <section className="paths" aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      <ul className="path-list">
        {PATHS.map((p) => (
          <li key={p.id}>
            <button type="button" className={`path-card path-card--${p.id}`} onClick={() => pick(p)}>
              {p.mission ? <MissionMark mission={p.mission} size={48} /> : <SlidersMark />}
              <span>
                <strong>{ui(p.title)}</strong>
                <span>{ui(p.text)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {pending && <ConfirmMission mission={pending} onYes={() => onMission(pending)} onCancel={() => setPending(null)} />}
    </section>
  );
}
