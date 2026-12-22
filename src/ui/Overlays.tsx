import { useState } from 'react';
import { useGame } from '../engine/GameContext';
import { conditionsMet, RANKS } from '../engine/reducer';
import { RANK_INFO } from '../content/de/ranks';
import { NameForm } from './NameForm';
import { Modal } from './Modal';
import { ExportCodeBox } from './Settings';
import { useT } from './useT';
import { ui } from '../logic/text';
import { PROFILES } from '../content/de/world';
import type { UiKey } from '../content/de/ui';
import { MISSION_ENDS } from '../content/de/missionEnds';
import type { MissionId } from '../engine/types';
import { hasMissionsAfterNeon } from '../logic/orientation';

export function Overlays() {
  const { state } = useGame();
  const close = useClose();
  const o = state.overlay;
  if (!o) return null;
  if (o === 'name') return <NameOverlay />;
  if (o === 'reallife') return <RealLifeOverlay />;
  if (o.startsWith('rank-')) return <RankOverlay rank={Number(o.slice(5))} />;
  const end = /^mission-(\d+)-end$/.exec(o);
  if (end) return <RankOverlay rank={Number(end[1])} final />;
  const ended = /^mission-(m\d+)-end$/.exec(o)?.[1];
  if (ended) return <MissionEndOverlay mission={ended as MissionId} onClose={close} />;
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

/** Freischaltungen plus Ausblick (`next`), wie sie das Aufstiegs- bzw. Abschluss-Overlay zeigt. */
export function rankOverlayItems(rank: number): string[] {
  const info = RANK_INFO[rank];
  if (!info) return [];
  return info.next ? [...info.unlocks, info.next] : info.unlocks;
}

const RANK_TEXT: Record<number, UiKey> = { 0: 'rank.text.0', 1: 'rank.text.1', 2: 'rank.text.2', 3: 'rank.text.3', 4: 'rank.text.4' };
const END_TITLE: Record<number, UiKey> = { 1: 'end.title', 2: 'end.title.2', 3: 'end.title.3', 4: 'end.title.4' };
/** Ausblick ohne Druck nur am Ende der Geschichte (Mission 4, design.md D12): ohne Datum, ohne „bald“, ohne Teaser. */
const END_NOTE: Partial<Record<number, UiKey>> = { 4: 'end.note.4' };

/**
 * Aufstieg bzw. kombinierter Abschluss einer Mission (Rang, Freischaltungen, Export-Code, Pause) in einem Overlay.
 * Rang 1 (`rank-1`, Ende von Mission 1) und `mission-<rang>-end` (Effekt `rank` mit `final`) sind Abschlüsse.
 */
function RankOverlay({ rank, final = false }: { rank: number; final?: boolean }) {
  const close = useClose();
  const { state } = useGame();
  const abschluss = final || rank === 1;
  const note = rank === 4 && hasMissionsAfterNeon() ? 'end.note.4.more' : END_NOTE[rank];
  return (
    <Modal title={abschluss ? ui(END_TITLE[rank] ?? 'rank.title') : ui('rank.title')} className="rank-modal" focusTitle>
      <p className={`rank-name ${state.settings.effects ? 'glow3' : ''}`}>{RANKS[rank]}</p>
      <p>{ui(RANK_TEXT[rank] ?? 'rank.text.1')}</p>
      <h3>{ui('rank.new')}</h3>
      <ul>
        {rankOverlayItems(rank).map((u) => (
          <li key={u}>✦ {u}</li>
        ))}
      </ul>
      {abschluss && (
        <>
          <h3>{ui('exportOverlay.title')}</h3>
          <p>{ui('exportOverlay.text')}</p>
          <ExportCodeBox />
          <p className="muted">{ui('end.pause')}</p>
          {note && <p className="muted">{ui(note)}</p>}
        </>
      )}
      <button className="btn primary" onClick={close}>
        {abschluss ? ui('end.back') : ui('common.next')}
      </button>
    </Modal>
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
 */
export function MissionEndOverlay({ mission, onClose }: { mission: MissionId; onClose: () => void }) {
  const t = useT();
  const { localStored } = useGame();
  const end = MISSION_ENDS[mission];
  return (
    <Modal title={end ? t(end.title) : ui('missionEnd.title')} onClose={onClose} className="mission-end-modal" focusTitle>
      <MissionEndText mission={mission} />
      <h3>{ui('exportOverlay.title')}</h3>
      <p>{ui(localStored ? 'exportOverlay.text' : 'exportOverlay.failed')}</p>
      <ExportCodeBox />
      <p className="muted">{ui('end.pause')}</p>
      <button className="btn primary" onClick={onClose}>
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
