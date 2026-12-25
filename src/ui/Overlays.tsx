import { useState } from 'react';
import { useGame } from '../engine/GameContext';
import { conditionsMet, RANKS } from '../engine/reducer';
import { RANK_INFO, RANK_TOOLS } from '../content/de/ranks';
import { NameForm } from './NameForm';
import { Modal } from './Modal';
import { ExportCodeBox } from './Settings';
import { useT } from './useT';
import { ui } from '../logic/text';
import { PROFILES } from '../content/de/world';
import type { UiKey } from '../content/de/ui';
import { MISSION_ENDS, RANK_ENDS, type RankEndDef } from '../content/de/missionEnds';
import { HANDBOOK } from '../content/de/handbook';
import type { AppId, MissionId } from '../engine/types';
import { hasMissionsAfterNeon } from '../logic/orientation';
import { sensitiveMission } from '../logic/sensitive';
import { AppIcon } from './AppIcon';
import { MissionMark } from './art/MissionMark';
import { RankMark } from './art/RankMark';
import { TakeawayArt } from './art/TakeawayArt';
import { GameText } from './lexikon';

export function Overlays() {
  const { state, startStory } = useGame();
  const close = useClose();
  const o = state.overlay;
  if (!o) return null;
  if (o === 'name') return <NameOverlay />;
  if (o === 'reallife') return <RealLifeOverlay />;
  if (o.startsWith('rank-')) return <RankOverlay rank={Number(o.slice(5))} />;
  const end = /^mission-(\d+)-end$/.exec(o);
  if (end) return <RankOverlay rank={Number(end[1])} final />;
  const ended = /^mission-(m\d+)-end$/.exec(o)?.[1];
  if (ended) return <MissionEndOverlay mission={ended as MissionId} onClose={close} onStory={ended === 'm9' && state.flags.includes('start.direct:m9') ? startStory : undefined} />;
  if (o === 'hack') return <HackOverlay />;
  if (o === 'reallife-hack') return <RealLifeHackOverlay />;
  if (o === 'check') return <CheckOverlay />;
  return null;
}

function useClose() {
  const { act } = useGame();
  return () => act({ type: 'closeOverlay' });
}

export function NameOverlay() {
  const { state, act } = useGame();
  return (
    <Modal title={ui('name.title')}>
      <p>
        {ui('name.introBefore')}
        <strong>{ui('name.introStrong')}</strong>.
      </p>
      <NameForm
        submitLabel={ui('name.submit')}
        initialName={state.name ?? ''}
        initialLook={{ avatar: state.settings.avatar, color: state.settings.color }}
        onSubmit={(name, look) => {
          act({ type: 'setSettings', settings: look });
          act({ type: 'setName', name });
        }}
      />
    </Modal>
  );
}

function RealLifeOverlay() {
  const close = useClose();
  const t = useT();
  return (
    <Modal title={ui('reallife.title')} className="real-life-modal">
      <p>{t('reallife.intro')}</p>
      <ul>
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <li key={n}>{t(`reallife.${n}`)}</li>
        ))}
      </ul>
      <p>
        <strong>{t('reallife.fiction')}</strong>
      </p>
      <button className="btn primary" onClick={close}>
        {ui('common.understood')}
      </button>
    </Modal>
  );
}

function RealLifeHackOverlay() {
  const close = useClose();
  const t = useT();
  return (
    <Modal title={t('reallife.hack.title')} className="real-life-modal">
      <p>{t('reallife.hack.1')}</p>
      <p>
        <strong>{t('reallife.hack.2')}</strong>
      </p>
      <p>{t('reallife.hack.3')}</p>
      <button className="btn primary" onClick={close}>
        {ui('common.understood')}
      </button>
    </Modal>
  );
}

const RANK_TEXT: Record<number, UiKey> = { 0: 'rank.text.0', 1: 'rank.text.1', 2: 'rank.text.2', 3: 'rank.text.3', 4: 'rank.text.4' };
const END_TITLE: Record<number, UiKey> = { 1: 'end.title', 2: 'end.title.2', 3: 'end.title.3', 4: 'end.title.4' };
/** Ausblick ohne Druck nur am Ende der Geschichte (Mission 4, design.md D12): ohne Datum, ohne „bald“, ohne Teaser. */
const endNote = (rank: number): UiKey | undefined => (rank !== 4 ? undefined : hasMissionsAfterNeon() ? 'end.note.4.more' : 'end.note.4');
const appName = (app: AppId) => ui(`desktop.app.${app}` as UiKey);

/** Was der Rang freischaltet, so wie es das Overlay zeigt: Namen der Apps, dann Befehle; vor Rang 1 die Sätze aus `RANK_INFO`. */
export function rankOverlayItems(rank: number): string[] {
  const tools = RANK_TOOLS[rank];
  return tools ? [...tools.apps.map(appName), ...tools.commands] : (RANK_INFO[rank]?.unlocks ?? []);
}

/**
 * Alle Texte des Missionsendes 1 bis 4 für die Lesebudgets, auch die zugeklappten. Von den Entscheidungssätzen zählt der
 * längste; einer davon steht am Ende einer gespielten Mission immer da. `abschluss.ui.test.tsx` vergleicht mit dem Bildschirm.
 */
export function rankOverlayTexts(rank: number): string[] {
  const end = RANK_ENDS[rank];
  if (!end) return [];
  const count = (t: string) => t.split(/\s+/).length;
  const decision = end.decisions.map((d) => ui(d.text)).reduce((a, b) => (count(b) > count(a) ? b : a));
  const note = endNote(rank);
  return [
    ui(END_TITLE[rank]),
    ui('ranks.current'),
    RANKS[rank],
    decision,
    ui('rankEnd.takeaways'),
    ...end.takeaways.map((t) => ui(t.text)),
    ui('rankEnd.tools'),
    ...rankOverlayItems(rank),
    ui('rankEnd.saved'),
    ui('exportOverlay.title'),
    ui('end.pause'),
    ...(note ? [ui(note)] : []),
    ui('end.back'),
  ];
}

/** Bühne: Rangzeichen, Name des Rangs, Signet der Mission. */
function RankStage({ rank, mission }: { rank: number; mission: MissionId }) {
  const { state } = useGame();
  return (
    <div className="rank-stage">
      <RankMark rank={rank} />
      <div>
        <p>{ui('ranks.current')}</p>
        <p className={`rank-name ${state.settings.effects ? 'glow3' : ''}`}>{RANKS[rank]}</p>
      </div>
      <MissionMark mission={mission} size={96} />
    </div>
  );
}

/** Aufstieg ohne Missionsende: Rang Signal im Prolog. */
function RankOverlay({ rank, final = false }: { rank: number; final?: boolean }) {
  const close = useClose();
  if (RANK_ENDS[rank] && (final || rank === 1)) return <RankEndOverlay rank={rank} end={RANK_ENDS[rank]} />;
  return (
    <Modal title={ui('rank.title')} className="rank-modal" focusTitle>
      <RankStage rank={rank} mission="prolog" />
      <p>{ui(RANK_TEXT[rank] ?? 'rank.text.0')}</p>
      <h3>{ui('rank.new')}</h3>
      <ul>
        {rankOverlayItems(rank).map((u) => (
          <li key={u}>{u}</li>
        ))}
      </ul>
      <button className="btn primary" onClick={close}>
        {ui('common.next')}
      </button>
    </Modal>
  );
}

/**
 * Abschluss von Mission 1 bis 4 in einem Overlay (progression): sichtbar nur Bühne, ein Satz mit der eigenen Entscheidung
 * und drei Merkbilder. Werkzeuge und Export-Code sind zugeklappt; konnte der Browser nicht speichern, ist der Code offen.
 */
function RankEndOverlay({ rank, end }: { rank: number; end: RankEndDef }) {
  const close = useClose();
  const { state, localStored } = useGame();
  const [entryId, setEntryId] = useState<string | null>(null);
  const entry = HANDBOOK.find((h) => h.id === entryId);
  const decision = end.decisions.find((d) => conditionsMet(state.flags, d.if));
  const tools = RANK_TOOLS[rank];
  const note = endNote(rank);
  return (
    <>
      <Modal title={ui(END_TITLE[rank])} className="rank-modal" focusTitle>
        <RankStage rank={rank} mission={end.mission} />
        <p>{ui(decision?.text ?? RANK_TEXT[rank])}</p>
        <h3>{ui('rankEnd.takeaways')}</h3>
        <ul className="takeaways">
          {end.takeaways.map(({ picture, text, handbook }) => (
            <li key={picture}>
              {state.handbook.includes(handbook) ? (
                <button type="button" className="takeaway" aria-haspopup="dialog" aria-label={ui('rankEnd.lookupAria', { text: ui(text) })} onClick={() => setEntryId(handbook)}>
                  <TakeawayArt id={picture} />
                  <span>{ui(text)}</span>
                  <span className="takeaway-more">
                    <AppIcon app="handbook" />
                  </span>
                </button>
              ) : (
                <div className="takeaway">
                  <TakeawayArt id={picture} />
                  <span>{ui(text)}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
        {tools && (
          <details>
            <summary>{ui('rankEnd.tools')}</summary>
            <ul className="rank-tools">
              {tools.apps.map((app) => (
                <li key={app} className="rank-tool">
                  <AppIcon app={app} size="tile" />
                  {appName(app)}
                </li>
              ))}
              {tools.commands.map((c) => (
                <li key={c}>
                  <code className="rank-tool">{c}</code>
                </li>
              ))}
            </ul>
          </details>
        )}
        {/* `key`: Scheitert das Speichern erst, während das Fenster offen ist, klappt der Code von selbst auf. */}
        <details key={String(localStored)} open={!localStored}>
          <summary>{ui('exportOverlay.title')}</summary>
          <ExportCodeBox />
        </details>
        <p>{ui(localStored ? 'rankEnd.saved' : 'exportOverlay.failed')}</p>
        <p className="muted">
          {ui('end.pause')}
          {note && ` ${ui(note)}`}
        </p>
        <button className="btn primary" onClick={close}>
          {ui('end.back')}
        </button>
      </Modal>
      {/* Nachlesen, ohne den Abschluss zu schließen: Sonst liefe die Geschichte weiter. */}
      {entry && (
        <Modal title={entry.title} onClose={() => setEntryId(null)} focusTitle>
          <p>
            <strong>{entry.core}</strong>
          </p>
          <p>
            <GameText text={entry.short} />
          </p>
          <button className="btn" onClick={() => setEntryId(null)}>
            {ui('common.close')}
          </button>
        </Modal>
      )}
    </>
  );
}

/** Texte des Abschlusses: Rückblick und Mitnehm-Text. Auch „Noch einmal lesen“ in der Auftragsmappe zeigt sie. */
export function MissionEndText({ mission }: { mission: MissionId }) {
  const { state } = useGame();
  const t = useT();
  const end = MISSION_ENDS[mission];
  if (!end) return null;
  // Mit `if` nur, wenn die Bedingung gilt: Folge einer Wahl (Mission 5 D10).
  const recap = end.recap.flatMap((r) => (typeof r === 'string' ? [r] : conditionsMet(state.flags, r.if) ? [r.text] : []));
  return (
    <>
      {recap.map((k) => (
        <p key={k}>{t(k)}</p>
      ))}
      {end.takeaway?.collapsed && end.takeaway.title && (
        <details>
          <summary>{t(end.takeaway.title)}</summary>
          {end.takeaway.texts.map((k) => (
            <p key={k}>{t(k)}</p>
          ))}
        </details>
      )}
      {end.takeaway && !end.takeaway.collapsed && (
        <>
          {end.takeaway.title && <h3>{t(end.takeaway.title)}</h3>}
          {end.takeaway.texts.map((k) => (
            <p key={k}>{t(k)}</p>
          ))}
        </>
      )}
    </>
  );
}

/**
 * Abschluss einer Mission ab Mission 5 (progression „Missionsende ohne Rangaufstieg“): Titel, Rückblick, Export-Code und
 * Pause aus `MISSION_ENDS`. Kein Rang, keine Belohnung, kein Zähler, keine Vorschau.
 * `onStory`: Nach dem Direkteinstieg in Mission 9 führt der Hauptknopf in den Prolog.
 */
export function MissionEndOverlay({ mission, onClose, onStory }: { mission: MissionId; onClose: () => void; onStory?: () => void }) {
  const t = useT();
  const { localStored } = useGame();
  const end = MISSION_ENDS[mission];
  return (
    <Modal title={end ? t(end.title) : ui('missionEnd.title')} onClose={onClose} className="mission-end-modal" focusTitle>
      {/* Missionen mit Vorwarnung (7 und 8) bleiben ohne Bild. */}
      {!sensitiveMission(mission) && (
        <div className="mission-end-mark">
          <MissionMark mission={mission} />
        </div>
      )}
      <MissionEndText mission={mission} />
      <h3>{ui('exportOverlay.title')}</h3>
      <p>{ui(localStored ? 'exportOverlay.text' : 'exportOverlay.failed')}</p>
      <ExportCodeBox />
      <p className="muted">{ui('end.pause')}</p>
      {onStory && (
        <div className="end-story">
          <button className="btn primary" onClick={onStory}>
            {ui('paths.neon')}
          </button>
          <p>{ui('paths.neon.text')}</p>
        </div>
      )}
      <button className={onStory ? 'btn' : 'btn primary'} onClick={onClose}>
        {ui('end.back')}
      </button>
    </Modal>
  );
}

function HackOverlay() {
  const close = useClose();
  const { state } = useGame();
  const t = useT();
  return (
    <Modal title={ui('hack.title')} className="hack-modal">
      <p className={`hack-banner ${state.settings.effects ? 'glitch' : ''}`} data-text={ui('hack.banner')}>
        {ui('hack.banner')}
      </p>
      <p>
        <strong>{PROFILES.nyx.name}:</strong> {t('nyx.hack')}
      </p>
      <p className="muted">{ui('hack.handbook')}</p>
      <button className="btn primary" onClick={close}>
        {ui('common.next')}
      </button>
    </Modal>
  );
}

const CHECK_QUESTIONS = [ui('check.q1'), ui('check.q2'), ui('check.q3')];

export function CheckOverlay() {
  const close = useClose();
  // Antworten bleiben bewusst nur in diesem Fenster und werden nirgends gespeichert.
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const answered = Object.keys(answers).length === CHECK_QUESTIONS.length;
  const anyYes = Object.values(answers).some(Boolean);

  return (
    <Modal title={ui('check.title')}>
      <p>
        {ui('check.introBefore')}
        <strong>{ui('check.introStrong')}</strong>
      </p>
      {CHECK_QUESTIONS.map((q, i) => (
        <fieldset key={q} className="check-q">
          <legend>{q}</legend>
          <label className="inline">
            <input type="radio" name={`q${i}`} checked={answers[i] === true} onChange={() => setAnswers((a) => ({ ...a, [i]: true }))} />
            {ui('common.yes')}
          </label>
          <label className="inline">
            <input type="radio" name={`q${i}`} checked={answers[i] === false} onChange={() => setAnswers((a) => ({ ...a, [i]: false }))} />
            {ui('common.no')}
          </label>
        </fieldset>
      ))}
      {answered && (
        <p className="tip-box">
          {anyYes ? ui('check.tipYes') : ui('check.tipNo')}
        </p>
      )}
      <div className="row">
        <button className="btn primary" onClick={close} disabled={!answered}>
          {ui('common.done')}
        </button>
        <button className="btn" onClick={close}>
          {ui('check.skip')}
        </button>
      </div>
    </Modal>
  );
}
