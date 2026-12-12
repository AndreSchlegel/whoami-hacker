import { useState } from 'react';
import { useGame } from '../engine/GameContext';
import { RANKS } from '../engine/reducer';
import { RANK_INFO } from '../content/de/ranks';
import { NAME_PARTS } from '../content/de/texts';
import { Modal } from './Modal';
import { ExportCodeBox } from './Settings';
import { useT } from './useT';
import { ui } from '../logic/text';
import { PROFILES } from '../content/de/world';

export function Overlays() {
  const { state } = useGame();
  const o = state.overlay;
  if (!o) return null;
  if (o === 'name') return <NameOverlay />;
  if (o === 'reallife') return <RealLifeOverlay />;
  if (o.startsWith('rank-')) return <RankOverlay rank={Number(o.slice(5))} />;
  if (o === 'hack') return <HackOverlay />;
  if (o === 'reallife-hack') return <RealLifeHackOverlay />;
  if (o === 'check') return <CheckOverlay />;
  return null;
}

function useClose() {
  const { act } = useGame();
  return () => act({ type: 'closeOverlay' });
}

export const NAME_PATTERN = /^[A-Za-z0-9ÄÖÜäöüß_-]{3,16}$/;

function randomName(): string {
  const pick = (l: string[]) => l[Math.floor(Math.random() * l.length)];
  return `${pick(NAME_PARTS.first)}-${pick(NAME_PARTS.second)}`.slice(0, 16);
}

export function NameOverlay() {
  const { act } = useGame();
  const [name, setName] = useState('');
  const [touched, setTouched] = useState(false);
  const valid = NAME_PATTERN.test(name);

  return (
    <Modal title={ui('name.title')}>
      <p>
        {ui('name.introBefore')}
        <strong>{ui('name.introStrong')}</strong>.
      </p>
      <p className="warning">{ui('name.warning')}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (valid) act({ type: 'setName', name });
        }}
      >
        <label htmlFor="hacker-name">{ui('name.label')}</label>
        <div className="row">
          <input
            id="hacker-name"
            value={name}
            maxLength={16}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            aria-invalid={touched && !valid}
          />
          <button type="button" className="btn" onClick={() => setName(randomName())}>
            {ui('name.suggest')}
          </button>
        </div>
        {touched && !valid && (
          <p className="error" role="alert">
            {ui('name.error')}
          </p>
        )}
        <button className="btn primary" type="submit">
          {ui('name.submit')}
        </button>
      </form>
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

function RankOverlay({ rank }: { rank: number }) {
  const close = useClose();
  const { state } = useGame();
  // Rang 1 ist das Ende von Mission 1: ein einziges Abschluss-Overlay statt drei zum Weiterklicken.
  const abschluss = rank === 1;
  return (
    <Modal title={abschluss ? ui('end.title') : ui('rank.title')} className="rank-modal">
      <p className={`rank-name ${state.settings.effects ? 'glow' : ''}`}>{RANKS[rank]}</p>
      <p>
        {rank === 0 ? ui('rank.text.0') : ui('rank.text.1')}
      </p>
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
          <p className="muted">{ui('end.note')}</p>
        </>
      )}
      <button className="btn primary" onClick={close}>
        {abschluss ? ui('end.back') : ui('common.next')}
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
