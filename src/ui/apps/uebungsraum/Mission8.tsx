import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../../engine/GameContext';
import { CARD_COUNT, CARD_LINES, HELPERS, NOTE_ORDER, SECRETS, SIGNS, type SignId } from '../../../content/de/uebungsraum';
import { ui } from '../../../logic/text';
import { marksOf } from '../../../logic/registers';
import { cardDone, helperOf, notesDone, pathDone, secretsDone } from '../../../logic/uebungsraum';
import { useT } from '../../useT';
import { Answer, firstSentence, Lines, NextButton, SafetyEvidence, useAnnounce } from './parts';

export function CompareStep() {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const seen = marksOf(state, 'm8-vergleich').length > 0;
  return (
    <>
      <ul className="room-notes" aria-label={ui('room.m8.notes')}>
        {t('room.m8.zettel').split('\n').map((l) => (
          <li key={l} className="room-paper">
            {l}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="btn"
        onClick={() => {
          act({ type: 'setMarks', task: 'm8-vergleich', items: ['gesehen'] });
          say(firstSentence(t('room.m8.langsam')));
        }}
      >
        {t('room.m8.vergleich')}
      </button>
      <Answer change={seen}>
        {seen && (
          <>
            <Lines text={t('room.m8.langsam')} />
            <Lines text={t('room.m8.begriff')} />
            <NextButton event="m8.langsam.done" />
          </>
        )}
      </Answer>
    </>
  );
}

export function SignsStep() {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const marks = marksOf(state, 'm8-zettel');
  const names = t('room.m8.namen').split('\n');
  const nameOf = (s: SignId) => names[SIGNS.indexOf(s)];
  const chosenFor = (n: SignId) => marks.find((m) => m.startsWith(`${n}-`))?.slice(n.length + 1) as SignId | undefined;
  const [active, setActive] = useState<SignId>(() => NOTE_ORDER.find((n) => !chosenFor(n)) ?? NOTE_ORDER[0]);
  const chosen = chosenFor(active);
  const [quote, explanation] = t(`zettel.${active}`).split('\n');
  const next = NOTE_ORDER.find((n) => !chosenFor(n));
  const paper = useRef<HTMLParagraphElement>(null);
  const other = (s: SignId) => (s === active ? '' : t('room.m8.anders', { zeichen: nameOf(active) }));
  return (
    <>
      <p>{t('room.m8.zeichen')}</p>
      <div className="room-choices" role="group" aria-label={ui('room.m8.notes')}>
        {NOTE_ORDER.map((n, i) => (
          <button key={n} type="button" className={`btn small ${n === active ? 'active' : ''}`} aria-pressed={n === active} onClick={() => setActive(n)}>
            {chosenFor(n) ? ui('room.m8.noteNamed', { n: String(i + 1), zeichen: nameOf(n) }) : ui('room.m8.note', { n: String(i + 1) })}
          </button>
        ))}
      </div>
      <p className="room-paper" ref={paper} tabIndex={-1}>
        {quote}
      </p>
      <div className="room-choices" role="group" aria-label={ui('room.m8.names')}>
        {SIGNS.map((s) => (
          <button
            key={s}
            type="button"
            className={`btn small ${chosen === s ? 'active' : ''}`}
            aria-pressed={chosen === s}
            onClick={() => {
              act({ type: 'setMarks', task: 'm8-zettel', items: [...marks.filter((m) => !m.startsWith(`${active}-`)), `${active}-${s}`] });
              say(`${other(s)} ${firstSentence(explanation)}`.trim());
            }}
          >
            {nameOf(s)}
          </button>
        ))}
      </div>
      <Answer change={`${active}-${chosen}`}>
        {chosen && (
          <>
            {other(chosen) && <p>{other(chosen)}</p>}
            <p>{explanation}</p>
          </>
        )}
        {chosen && next && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setActive(next);
              paper.current?.focus();
            }}
          >
            {ui('room.m8.nextNote')}
          </button>
        )}
        {notesDone(state) && (
          <>
            <p>{t('room.m8.gefuehl')}</p>
            <NextButton event="m8.zeichen.done" />
          </>
        )}
      </Answer>
    </>
  );
}

export function SecretsStep() {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const marks = marksOf(state, 'm8-geheimnis');
  return (
    <>
      <p>{t('room.m8.umdrehen')}</p>
      <ul className="room-cards">
        {SECRETS.map((k) => {
          const [front, back] = t(`geheimnis.${k}`).split('\n');
          const open = marks.includes(k);
          return (
            <li key={k} className="room-paper">
              <button
                type="button"
                className="btn"
                aria-expanded={open}
                onClick={() => {
                  if (open) return;
                  act({ type: 'setMarks', task: 'm8-geheimnis', items: [...marks, k] });
                  say(firstSentence(back));
                }}
              >
                {front}
              </button>
              {open && <p>{back}</p>}
            </li>
          );
        })}
      </ul>
      <Answer change={secretsDone(state)}>
        {secretsDone(state) && (
          <>
            <p>{t('room.m8.regel')}</p>
            <p>{t('room.m8.kodex')}</p>
            <NextButton event="m8.geheimnis.done" />
          </>
        )}
      </Answer>
    </>
  );
}

/** Levins drei Schritte nacheinander; Gezeigtes bleibt stehen, damit die Ausnahme bis zum „Weiter“ sichtbar ist. */
export function PathStep() {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const marks = marksOf(state, 'm8-weg');
  const helper = helperOf(state);
  const [step2, people] = t('weg.2').split('\n');
  // Ein neuer Abschnitt bekommt den Fokus und wird dadurch vorgelesen; beim Laden bleibt der Fokus, wo er ist.
  const part = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(0);
  useEffect(() => {
    if (opened > 0) part.current?.focus();
  }, [opened]);
  const last = marks.includes('schuld') ? 'schuld' : marks.includes('sichern') ? 'sichern' : 'zeigen';
  const next = (k: 'zeigen' | 'sichern' | 'schuld') => (
    <button
      type="button"
      className="btn"
      onClick={() => {
        act({ type: 'setMarks', task: 'm8-weg', items: [...marks, k] });
        setOpened((n) => n + 1);
      }}
    >
      {ui('room.nextStep')}
    </button>
  );
  const ref = (k: string) => (k === last ? part : undefined);
  return (
    <>
      <p>{t('weg.1')}</p>
      {!marks.includes('zeigen') && next('zeigen')}
      {marks.includes('zeigen') && (
        <div ref={ref('zeigen')} tabIndex={-1} className="room-part">
          <p>{step2}</p>
          <div className="room-choices" role="group" aria-label={ui('room.m8.people')}>
            {people.split(' · ').map((p, i) => (
              <button
                key={p}
                type="button"
                className={`btn small ${helper === HELPERS[i] ? 'active' : ''}`}
                aria-pressed={helper === HELPERS[i]}
                onClick={() => {
                  act({ type: 'setMarks', task: 'm8-weg', items: [...marks.filter((m) => m !== helper), HELPERS[i]] });
                  say(firstSentence(t(`weg.2.${HELPERS[i]}`)));
                }}
              >
                {p}
              </button>
            ))}
          </div>
          <Answer change={helper}>
            {helper && (
              <>
                <p>{t(`weg.2.${helper}`)}</p>
                <p>{t('weg.2.regel')}</p>
                {!marks.includes('sichern') && next('sichern')}
              </>
            )}
          </Answer>
        </div>
      )}
      {marks.includes('sichern') && (
        <div ref={ref('sichern')} tabIndex={-1} className="room-part">
          <SafetyEvidence advice="weg.3" />
          {!marks.includes('schuld') && next('schuld')}
        </div>
      )}
      {marks.includes('schuld') && (
        <div ref={ref('schuld')} tabIndex={-1} className="room-part">
          <Lines text={t('weg.schuld')} />
          {pathDone(state) && <NextButton event="m8.hilfe.done" />}
        </div>
      )}
    </>
  );
}

export function CardStep() {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const marks = marksOf(state, 'm8-karte');
  const full = cardDone(state);
  const lines = t('room.m8.saetze').split('\n');
  return (
    <>
      <fieldset className="room-checks">
        <legend>{t('room.m8.karte')}</legend>
        {CARD_LINES.map((k, i) => {
          const on = marks.includes(k);
          return (
            <label key={k}>
              <input
                type="checkbox"
                checked={on}
                disabled={!on && full}
                onChange={() => {
                  const items = on ? marks.filter((m) => m !== k) : [...marks, k];
                  act({ type: 'setMarks', task: 'm8-karte', items });
                  say(items.length === CARD_COUNT ? firstSentence(t('room.m8.ende')) : ui('room.m8.count', { n: String(items.length) }));
                }}
              />{' '}
              {lines[i]}
            </label>
          );
        })}
      </fieldset>
      <p className="muted">{ui('room.m8.count', { n: String(marks.length) })}</p>
      <Answer change={full}>
        {full && (
          <>
            {/* Fertige Karte: nur Anzeige aus den Marken des Tabs, nichts davon wird gespeichert. */}
            <section className="room-paper room-card" aria-label={ui('room.m8.step.card')}>
              {CARD_LINES.filter((k) => marks.includes(k)).map((k) => (
                <p key={k}>{lines[CARD_LINES.indexOf(k)]}</p>
              ))}
              <p className="room-key">{t('room.m8.karte.hilfe')}</p>
            </section>
            <Lines text={t('room.m8.ende')} />
            <NextButton event="m8.karte.done" />
          </>
        )}
      </Answer>
    </>
  );
}
