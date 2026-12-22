import { useState } from 'react';
import { useGame } from '../../../engine/GameContext';
import {
  ANSWERS, FEATURES, FITTING, GREETING_B_NEVER, GROUPS, LOG_LINES, SAM_OPTIONS, SORT_GROUPS, SWITCHES,
  type AnswerId, type FeatureId, type LogLineId, type SortGroupId,
} from '../../../content/de/uebungsraum';
import type { TextKey } from '../../../content/de/texts';
import { ui } from '../../../logic/text';
import { dialOf, marksOf } from '../../../logic/registers';
import { greetingDone, groupsDone, groupsOpen, leakDone, protocol, ruleDone, ruleExtra, ruleResult, samDone, samOpen, sentState, switchState } from '../../../logic/uebungsraum';
import { Tabs } from '../../Tabs';
import { useT } from '../../useT';
import { Answer, firstSentence, History, Lines, NextButton, SafetyEvidence, useAnnounce } from './parts';

/** Hängt `id` ans Ende: Das zuletzt Angesehene steht hinten und wird angezeigt. */
const viewed = (items: readonly string[], id: string) => [...items.filter((i) => i !== id), id];
const titleOf = (id: string) => GROUPS.find((g) => g.id === id)!.title;
const quoted = (names: string[], glue: string) => names.map((n) => `„${n}“`).join(glue);

export function FilterStep() {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const ran = marksOf(state, 'm7-filter').length > 0;
  const result = t('room.m7.filter.result');
  return (
    <>
      <p>{t('room.m7.filter.info')}</p>
      <button
        type="button"
        className="btn"
        onClick={() => {
          act({ type: 'setMarks', task: 'm7-filter', items: ['gelaufen'] });
          say(result.replace('\n', ' '));
        }}
      >
        {t('room.m7.filter')}
      </button>
      <Answer change={ran}>
        {ran && (
          <>
            <Lines text={result} />
            <NextButton event="m7.filter.done" />
          </>
        )}
      </Answer>
    </>
  );
}

export function GroupsStep() {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const marks = marksOf(state, 'm7-gruppen');
  const read = (g: SortGroupId) => marks.includes(`${g}-${FITTING[g]}`);
  const [group, setGroup] = useState<SortGroupId>(() => SORT_GROUPS.find((g) => !read(g)) ?? 'kicken');
  const chosen = [...marks].reverse().find((m) => m.startsWith(`${group}-`))?.slice(group.length + 1) as AnswerId | undefined;
  /** Warum es noch kein „Weiter“ gibt; leer, bevor etwas gewählt ist und wenn alles gelesen ist. */
  const openHint = (items: readonly string[]) => {
    const { retry, open } = groupsOpen(items);
    if (items.length === 0 || open.length === 0) return '';
    return retry ? t('room.m7.offen.anders', { gruppe: titleOf(retry) }) : t('room.m7.offen', { gruppen: quoted(open.map(titleOf), ', ') });
  };
  const hint = openHint(marks);
  const [question, names] = t('room.m7.frage').split('\n');
  return (
    <Tabs
      tabs={SORT_GROUPS}
      active={group}
      onSelect={setGroup}
      label={ui('room.m7.groups')}
      tabLabel={titleOf}
      tabBadge={(g) => (read(g) ? <span className="room-read"> ({ui('room.m7.read')})</span> : null)}
    >
      <History text={t(`gruppe.${group}`)} label={ui('room.m7.group', { title: titleOf(group) })} />
      <p id="room-question">{question}</p>
      <div className="room-choices" role="group" aria-labelledby="room-question">
        {names.split(' · ').map((name, i) => (
          <button
            key={name}
            type="button"
            className={`btn ${chosen === ANSWERS[i] ? 'active' : ''}`}
            aria-pressed={chosen === ANSWERS[i]}
            onClick={() => {
              const items = viewed(marks, `${group}-${ANSWERS[i]}`);
              act({ type: 'setMarks', task: 'm7-gruppen', items });
              say(`${firstSentence(t(`gruppe.${group}.${ANSWERS[i]}`))} ${openHint(items)}`.trim());
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <Answer change={`${group}-${chosen}`}>
        {chosen && <Lines text={t(`gruppe.${group}.${chosen}`)} />}
        {hint && <p className="room-open">{hint}</p>}
        {groupsDone(state) && <NextButton event="m7.gruppen.done" />}
      </Answer>
    </Tabs>
  );
}

export function RuleStep() {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const chosen = FEATURES.filter((f) => marksOf(state, 'm7-merkmale').includes(f));
  const run = marksOf(state, 'm7-regel');
  const ran = run.includes('lauf');
  const tested = FEATURES.filter((f) => run.includes(f));
  /** Rückmeldung zur Regel, mit dem Namen der Gruppe, die zu viel gemeldet wird. */
  const feedback = (rule: readonly FeatureId[]) => t(`room.m7.regel.${ruleResult(rule)}`, { gruppe: titleOf(ruleExtra(rule) ?? 'kicken') });
  const labels = t('room.m7.merkmale').split('\n');
  const [runs, setRuns] = useState(0);
  const toggle = (f: FeatureId) => act({ type: 'setMarks', task: 'm7-merkmale', items: chosen.includes(f) ? chosen.filter((x) => x !== f) : [...chosen, f] });
  const test = () => {
    const r = ruleResult(chosen);
    act({ type: 'setMarks', task: 'm7-regel', items: ['lauf', ...(ruleDone(state) || r === 'ok' ? ['gefunden'] : []), ...chosen] });
    say(feedback(chosen));
    setRuns((n) => n + 1);
  };
  return (
    <>
      <p>{t('room.m7.regel.info')}</p>
      <fieldset className="room-checks">
        <legend>{ui('room.m7.features')}</legend>
        {FEATURES.map((f, i) => (
          <label key={f}>
            <input type="checkbox" checked={chosen.includes(f)} onChange={() => toggle(f)} /> {labels[i]}
          </label>
        ))}
      </fieldset>
      <button type="button" className="btn" onClick={test}>
        {labels[FEATURES.length]}
      </button>
      <Answer change={runs}>
        {ran && <Lines text={feedback(tested)} />}
        {ruleDone(state) && (
          <>
            <History text={t('gruppe.party')} label={ui('room.m7.group', { title: titleOf('party') })} />
            <p className="room-key">{t('room.m7.fehlalarm')}</p>
            <NextButton event="m7.regel.done" />
          </>
        )}
      </Answer>
      <details>
        <summary>{ui('room.m7.reread')}</summary>
        {SORT_GROUPS.map((g) => (
          <section key={g}>
            <h4>{titleOf(g)}</h4>
            <History text={t(`gruppe.${g}`)} label={ui('room.m7.group', { title: titleOf(g) })} />
          </section>
        ))}
      </details>
    </>
  );
}

export function SamStep() {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const marks = marksOf(state, 'm7-sam');
  const current = marks[marks.length - 1] as (typeof SAM_OPTIONS)[number] | undefined;
  const labels = t('room.m7.optionen').split('\n');
  const openHint = (items: readonly string[]) => {
    const open = samOpen(items);
    return items.length > 0 && open.length > 0 ? t('room.m7.sam.offen', { wege: quoted(open.map((o) => labels[SAM_OPTIONS.indexOf(o)]), ' und ') }) : '';
  };
  const hint = openHint(marks);
  return (
    <>
      <p>{t('room.m7.sam')}</p>
      <div className="room-choices" role="group" aria-label={ui('room.m7.options')}>
        {SAM_OPTIONS.map((o, i) => (
          <button
            key={o}
            type="button"
            className={`btn small ${current === o ? 'active' : ''}`}
            aria-pressed={current === o}
            onClick={() => {
              const items = viewed(marks, o);
              act({ type: 'setMarks', task: 'm7-sam', items });
              say(`${firstSentence(t(`sam.${o}`))} ${openHint(items)}`.trim());
            }}
          >
            {labels[i]}
            {marks.includes(o) && <span className="room-read"> ({ui('room.m7.read')})</span>}
          </button>
        ))}
      </div>
      <Answer change={current}>
        {current && <Lines text={t(`sam.${current}`)} />}
        {hint && <p className="room-open">{hint}</p>}
        {samDone(state) && (
          <>
            <SafetyEvidence advice="room.beweise" />
            <NextButton event="m7.beistehen.done" />
          </>
        )}
      </Answer>
    </>
  );
}

export function LeakStep() {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const seen = marksOf(state, 'm7-zeilen');
  const sent = marksOf(state, 'm7-meldung');
  const second = sent.includes('zwei');
  const found = seen.includes('gruppe');
  const line = seen[seen.length - 1] as LogLineId | undefined;
  const first = t('room.m7.log1').split('\n');
  const closedLog = t('room.m7.log2').split('\n');
  const labels = t('room.m7.schalter').split('\n');
  const result = protocol(sentState(state));
  const on = switchState(state);
  const [sends, setSends] = useState(0);
  const send = () => {
    act({ type: 'setMarks', task: 'm7-meldung', items: [found ? 'zwei' : 'eins', ...SWITCHES.filter((s) => on[s])] });
    if (!found) say(`${first[0]}. ${t('room.m7.zeile')}`);
    else {
      const next = protocol(on);
      say(next.closed ? closedLog[2] : next.notes.map((n) => t(n)).join(' '));
    }
    setSends((n) => n + 1);
  };
  const sendButton = (
    <button type="button" className="btn" onClick={send}>
      {t('room.m7.senden')}
    </button>
  );
  return (
    <>
      <p className="room-only">{t('room.m7.nurspiel')}</p>
      {!found && sendButton}
      <Answer change={found ? 'zeilen' : sends}>
        {sent.length > 0 && (
          <>
          <p id="room-line-question">{t('room.m7.zeile')}</p>
          <ul className="room-log" aria-labelledby="room-line-question">
            {LOG_LINES.map((id, i) => (
              <li key={id}>
                <button
                  type="button"
                  className={`room-log-line mono ${line === id ? 'active' : ''}`}
                  aria-pressed={line === id}
                  onClick={() => {
                    act({ type: 'setMarks', task: 'm7-zeilen', items: viewed(seen, id) });
                    say(t(`room.m7.zeile.${id}` as TextKey));
                  }}
                >
                  {first[i]}
                </button>
              </li>
            ))}
          </ul>
          {line && <p>{t(`room.m7.zeile.${line}` as TextKey)}</p>}
          </>
        )}
      </Answer>
      {found && (
        <>
          <fieldset className="room-checks">
            <legend>{ui('room.m7.switches')}</legend>
            {SWITCHES.map((s, i) => (
              <label key={s}>
                <input type="checkbox" role="switch" checked={on[s]} aria-checked={on[s]} onChange={() => act({ type: 'setDial', dial: `m7-leck-${s}`, value: on[s] ? 0 : 1 })} /> {labels[i]}
                <span className="room-switch-state" aria-hidden="true">
                  {on[s] ? ui('room.on') : ui('room.off')}
                </span>
              </label>
            ))}
          </fieldset>
          {sendButton}
        </>
      )}
      <Answer change={sends}>
        {second && (
          <>
          <ul className="room-log mono" aria-label={ui('room.m7.log')}>
            <li>{closedLog[0]}</li>
            {result.closed ? <li>{closedLog[1]}</li> : result.lines.map((id) => <li key={id}>{first[LOG_LINES.indexOf(id)]}</li>)}
          </ul>
          {result.closed ? (
            <>
              <p className={`room-closed ${state.settings.effects ? 'room-closed-effect' : ''}`}>{closedLog[2]}</p>
              <p>{t('room.m7.leck.danach')}</p>
            </>
          ) : (
            result.notes.map((n) => <p key={n}>{t(n)}</p>)
          )}
          {leakDone(state) && <NextButton event="m7.leck.done" />}
          </>
        )}
      </Answer>
    </>
  );
}

function LineChoice({ dial, legend, lines }: { dial: string; legend: string; lines: string[] }) {
  const { state, act } = useGame();
  const t = useT();
  const say = useAnnounce();
  const value = dialOf(state, dial);
  return (
    <fieldset className="room-checks">
      <legend>{legend}</legend>
      {lines.map((l, i) => (
        <label key={l}>
          <input
            type="radio"
            name={dial}
            checked={value === i + 1}
            onChange={() => {
              act({ type: 'setDial', dial, value: i + 1 });
              if (dial === 'm7-text-b' && i + 1 === GREETING_B_NEVER) say(firstSentence(t('room.m7.text.b.nie')));
            }}
          />{' '}
          {l}
        </label>
      ))}
    </fieldset>
  );
}

export function GreetingStep() {
  const { state } = useGame();
  const t = useT();
  const b = dialOf(state, 'm7-text-b');
  return (
    <>
      <LineChoice dial="m7-text-a" legend={ui('room.m7.text.line1')} lines={t('room.m7.text.a').split('\n')} />
      <LineChoice dial="m7-text-b" legend={ui('room.m7.text.line2')} lines={t('room.m7.text.b').split('\n')} />
      <Answer change={b}>{b === GREETING_B_NEVER && <p>{t('room.m7.text.b.nie')}</p>}</Answer>
      <p className="muted">{ui('room.m7.text.line3')}</p>
      <p>{t('room.m7.text.c')}</p>
      {greetingDone(state) && <NextButton event="m7.text.done" label={t('room.m7.text.ok')} />}
    </>
  );
}

/** Der übernommene Begrüßungstext, noch einmal im Ganzen. */
export function GreetingDone() {
  const { state } = useGame();
  const t = useT();
  const line = (dial: string, key: TextKey) => t(key).split('\n')[dialOf(state, dial) - 1];
  return (
    <div className="room-paper room-card">
      {[line('m7-text-a', 'room.m7.text.a'), line('m7-text-b', 'room.m7.text.b'), t('room.m7.text.c')].filter(Boolean).map((l) => (
        <p key={l}>{l}</p>
      ))}
    </div>
  );
}
