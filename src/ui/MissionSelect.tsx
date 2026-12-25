import { useState } from 'react';
import { useGame } from '../engine/GameContext';
import type { MissionDef } from '../engine/types';
import { BEATS } from '../content/de/story';
import { MISSIONS } from '../content/de/missions';
import { selectableMissions } from '../logic/missions';
import { ui } from '../logic/text';
import { GuardButtons } from './GuardButtons';
import { useGuard } from './guardContext';
import { MissionMark } from './art/MissionMark';
import { ConfirmMission, PathCards } from './PathCards';

/**
 * Missionsauswahl (Capability `mission-select`): alle Missionen mit vorhandenen Story-Schritten in Story-Reihenfolge,
 * mit neutralem Hinweis zur Reihenfolge, darüber die drei Einstiege. Mit Spielstand wird vor dem Start bestätigt.
 */
export function MissionSelect({ onPick, onWorkshop, onBack, inGame = false }: {
  onPick: (m: MissionDef) => void;
  /** Spielwerkstatt ohne Spielstand. */
  onWorkshop: () => void;
  onBack: () => void;
  /** Aus dem laufenden Spiel geöffnet: „Zurück“ führt ins Spiel. */
  inGame?: boolean;
}) {
  const { state } = useGame();
  const guard = useGuard();
  const hasSave = state.beat >= 0;
  const [pending, setPending] = useState<MissionDef | null>(null);
  const missions = selectableMissions(MISSIONS, BEATS);

  return (
    <section className="setup mission-select">
      <h1>{ui('select.title')}</h1>
      <PathCards title={ui('paths.begin')} onMission={onPick} onWorkshop={onWorkshop} />
      <h2>{ui('paths.all')}</h2>
      <p className="tip-box">{ui('select.hint')}</p>
      <ul className="mission-list" aria-label={ui('select.list')}>
        {missions.map((m) => (
          <li key={m.id}>
            <button className="mission-item" onClick={() => (hasSave ? setPending(m) : onPick(m))}>
              <MissionMark mission={m.id} />
              <span>
                <strong>{ui(m.title)}</strong>
                <span>{ui(m.teaser)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button className="btn" onClick={onBack}>
        {ui(inGame ? 'select.backGame' : 'select.back')}
      </button>
      {/* Während einer heiklen Mission bleiben Ausstieg und Hilfe auch hier erreichbar. */}
      {guard?.pause && (
        <div className="row" role="group" aria-label={ui('guard.tools')}>
          <GuardButtons className="btn small" />
        </div>
      )}
      {pending && <ConfirmMission mission={pending} onYes={() => onPick(pending)} onCancel={() => setPending(null)} />}
    </section>
  );
}
