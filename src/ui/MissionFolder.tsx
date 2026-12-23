import { useState } from 'react';
import { useGame } from '../engine/GameContext';
import { MISSION_CLOSED_EVENT, type MissionId } from '../engine/types';
import { MISSIONS } from '../content/de/missions';
import { MISSION_ENDS } from '../content/de/missionEnds';
import { sensitiveMission, waitingGate, type SensitiveMission } from '../logic/sensitive';
import { ui } from '../logic/text';
import { FOLDER_SHEETS } from './folderSheets';
import { Paragraphs } from './MissionGate';
import { MissionMark } from './art/MissionMark';
import { Modal } from './Modal';
import { MissionEndText } from './Overlays';
import { useT } from './useT';

/** „Noch einmal lesen“: auf jedem Weg dasselbe in fester Reihenfolge, damit die Mappe den Weg nicht verrät. */
function ReadAgain({ mission, onClose }: { mission: SensitiveMission; onClose: () => void }) {
  return (
    <Modal title={ui(mission.title)} onClose={onClose} focusTitle className="read-again">
      <Paragraphs text={mission.sensitive.essentials} />
      <h3>{ui('gate.cardTitle')}</h3>
      <Paragraphs text={mission.sensitive.card} />
      <h3>{ui('folder.end')}</h3>
      <MissionEndText mission={mission.id} />
      <button className="btn" onClick={onClose}>
        {ui('common.close')}
      </button>
    </Modal>
  );
}

/**
 * Auftragsmappe (mission-folder): ein Blatt je abgeschlossenem Auftrag nach dem letzten Rang, dazu ein bereitliegender
 * Auftrag. Ohne beides fehlt der Abschnitt. Kein Zähler, keine leeren Plätze, kein Wort über das, was nicht darin liegt.
 */
export function MissionFolder({ onOpenGate }: { onOpenGate: (id: MissionId) => void }) {
  const { state, session } = useGame();
  const t = useT();
  const [again, setAgain] = useState<SensitiveMission | null>(null);
  const sheets = MISSIONS.filter((m) => state.flags.includes(MISSION_CLOSED_EVENT(m.id)));
  const waiting = session ? null : waitingGate(state);
  if (sheets.length === 0 && !waiting) return null;
  return (
    <section className="mission-folder" aria-labelledby="mission-folder-title">
      <h3 id="mission-folder-title">{ui('folder.title')}</h3>
      <p>{ui('folder.intro')}</p>
      <ul className="folder-list">
        {sheets.map((m) => {
          const sensitive = sensitiveMission(m.id);
          const line = sensitive ? sensitive.sensitive.folder : MISSION_ENDS[m.id]?.folder;
          const Sheet = sensitive ? undefined : FOLDER_SHEETS[m.id];
          return (
            <li key={m.id}>
              <div className="folder-title">
                <MissionMark mission={m.id} size={48} />
                <strong>{ui(m.title)}</strong>
              </div>
              {line && <p>{t(line)}</p>}
              {Sheet && <Sheet />}
              {sensitive && (
                <button className="btn small" aria-label={ui('folder.againAria', { title: ui(m.title) })} onClick={() => setAgain(sensitive)}>
                  {ui('folder.again')}
                </button>
              )}
            </li>
          );
        })}
        {waiting && (
          <li>
            <p>{ui('folder.waiting')}</p>
            <button className="btn small" onClick={() => onOpenGate(waiting.id)}>
              {ui('folder.open')}
            </button>
          </li>
        )}
      </ul>
      {again && <ReadAgain mission={again} onClose={() => setAgain(null)} />}
    </section>
  );
}
