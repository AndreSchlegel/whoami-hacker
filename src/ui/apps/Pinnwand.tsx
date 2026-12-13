import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { CLUES } from '../../content/de/clues';
import { useT } from '../useT';
import { ui } from '../../logic/text';
import type { UiKey } from '../../content/de/ui';
import { MISSIONS } from '../../content/de/missions';
import { currentMission } from '../../logic/orientation';
import { MissionGroup, missionGroupTitle } from '../MissionGroup';
import { useVisibleUpTo } from '../useVisibleUpTo';
import { useWindowActive } from '../windowActive';
import { useReducedMotion } from '../backgroundStatus';

/** Dauer der drei Pulse (wie im Chat). */
const FLASH_MS = 4200;

interface Token {
  key: number;
  text: string;
}

export function PinnwandApp() {
  const { state, act } = useGame();
  const t = useT();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [extra, setExtra] = useState('');
  const [nextKey, setNextKey] = useState(1);
  const solved = state.flags.includes('login.success');
  const candidate = tokens.map((x) => x.text).join('');
  const attempts = state.attempts;
  const last = attempts[attempts.length - 1];

  // Gruppen je Mission (design.md D18): Karten mit ihrem Index in `state.clues`; leere Gruppen nur für die aktuelle Mission.
  const current = currentMission(state);
  const groups = MISSIONS.map((mission) => ({
    mission,
    items: state.clues.flatMap((id, index) => (Object.hasOwn(CLUES, id) && CLUES[id].mission === mission.id ? [{ id, index, c: CLUES[id] }] : [])),
  })).filter((g) => g.items.length > 0 || g.mission.id === current.id);
  const [openGroups, setOpenGroups] = useState<Partial<Record<string, boolean>>>({});
  // Offen: eigene Wahl, sonst Standard (aktuelle Mission). So gilt auch nach einem Missionswechsel bei offenem
  // Fenster die neue Mission als offen (Review Kann 3).
  const isOpen = (mission: string) => openGroups[mission] ?? mission === current.id;

  // Gesehen = Pinnwand vorn, Gruppe offen, Karte zur Hälfte sichtbar (gleiche Logik wie im Chat, D13).
  const active = useWindowActive();
  const reduced = useReducedMotion();
  const cardsRef = useRef<HTMLElement>(null);
  const visibleUpTo = useVisibleUpTo(cardsRef, '.card[data-index]', [state.clues.length, openGroups, current.id], false);
  let seenNow = state.cluesSeen;
  if (active) {
    while (seenNow < state.clues.length && seenNow < visibleUpTo) {
      const c = Object.hasOwn(CLUES, state.clues[seenNow]) ? CLUES[state.clues[seenNow]] : null;
      if (c && !isOpen(c.mission)) break;
      seenNow++;
    }
  }
  const [flash, setFlash] = useState<{ from: number; to: number } | null>(null);
  useEffect(() => {
    if (seenNow <= state.cluesSeen) return;
    setFlash({ from: state.cluesSeen, to: seenNow });
    act({ type: 'seeClues', n: seenNow });
  }, [seenNow, state.cluesSeen, act]);
  // Leuchten nur beim Übergang: drei Pulse, danach aus; ohne Effekte ein statischer Rahmen bis zum Verlassen.
  const pulsing = state.settings.effects && !reduced;
  useEffect(() => {
    if (!flash || !pulsing) return;
    const id = setTimeout(() => setFlash(null), FLASH_MS);
    return () => clearTimeout(id);
  }, [flash, pulsing]);

  const builderRef = useRef<HTMLDivElement>(null);
  const removeToken = (key: number) => {
    setTokens((ts) => ts.filter((x) => x.key !== key));
    // Das ×-Knöpfchen verschwindet: Fokus auf den Baukasten, nicht auf <body>.
    builderRef.current?.focus();
  };

  const add = (text: string) => {
    if (!text) return;
    setTokens((ts) => [...ts, { key: nextKey, text }]);
    setNextKey((k) => k + 1);
  };

  return (
    <div className="pinnwand">
      <section aria-label={ui('pinn.cluesAria')} ref={cardsRef}>
        <h3>{ui('pinn.clues')}</h3>
        {state.clues.length === 0 && <p className="muted">{ui('pinn.noClues')}</p>}
        {groups.map(({ mission, items }) => (
          <MissionGroup
            key={mission.id}
            title={missionGroupTitle(ui(`mission.${mission.id}.title` as UiKey))}
            count={items.length}
            isNew={items.some(({ index }) => index >= state.cluesSeen)}
            defaultOpen={isOpen(mission.id)}
            onToggle={(o) => setOpenGroups((g) => ({ ...g, [mission.id]: o }))}
            level={4}
          >
            {items.length === 0 ? (
              // Ohne jede Karte steht der allgemeine Hinweis schon oben; nicht doppelt (Browser-Abnahme B3).
              state.clues.length > 0 && <p className="muted">{ui('pinn.groupEmpty')}</p>
            ) : (
              <ul className="cards">
                {items.map(({ id, index, c }) => {
                  const isNew = index >= state.cluesSeen;
                  const fresh = !!flash && index >= flash.from && index < flash.to;
                  return (
                    <li
                      key={id}
                      data-index={index}
                      className={`card ${isNew ? 'card-new' : ''} ${fresh ? 'attn' : ''}`}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', c.token)}
                    >
                      <strong>
                        {c.label}
                        {isNew && <span className="badge">{ui('common.newBig')}</span>}
                      </strong>
                      <span className="muted small">{ui('pinn.source', { source: c.source })}</span>
                      <button className="btn small" disabled={solved} onClick={() => add(c.token)} aria-label={ui('pinn.addAria', { label: c.label })}>
                        {ui('pinn.add')}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </MissionGroup>
        ))}
      </section>

      <section aria-label={ui('pinn.builder')}>
        <h3>{ui('pinn.builder')}</h3>
        <div
          className="builder"
          ref={builderRef}
          tabIndex={-1}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            add(e.dataTransfer.getData('text/plain'));
          }}
        >
          {tokens.length === 0 && <span className="muted">{ui('pinn.builderHint')}</span>}
          {tokens.map((tok) => (
            <span key={tok.key} className="token mono">
              {tok.text}
              <button
                className="token-remove"
                aria-label={ui('pinn.removeAria', { text: tok.text })}
                onClick={() => removeToken(tok.key)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            add(extra.trim());
            setExtra('');
          }}
        >
          <label htmlFor="builder-extra">{ui('pinn.extraLabel')}</label>
          <input id="builder-extra" maxLength={100} value={extra} onChange={(e) => setExtra(e.target.value)} size={8} autoComplete="off" />
          <button className="btn small" type="submit" disabled={!extra.trim()}>
            {ui('pinn.extraAdd')}
          </button>
        </form>
        <p role="status">
          {ui('pinn.attempt')} <strong className="mono">{candidate || '–'}</strong>
        </p>
        {last && !solved && (
          <p className={last.result === 'near' ? 'warn-text' : 'error'} role="alert">
            {last.result === 'near' ? '≈' : '✖'} {t(`pw.${last.code}`)}
          </p>
        )}
        <div className="row">
          <button
            className="btn primary"
            disabled={!candidate || solved}
            onClick={() => act({ type: 'attemptPassword', candidate })}
          >
            {ui('pinn.try')}
          </button>
          <button className="btn" disabled={tokens.length === 0} onClick={() => {
              setTokens([]);
              builderRef.current?.focus();
            }}>
            {ui('pinn.clear')}
          </button>
        </div>
        {solved && <p className="success">{ui('pinn.success')}</p>}
      </section>

      {attempts.length > 0 && (
        <section aria-label={ui('pinn.attemptsAria')}>
          <h3>{ui('pinn.attempts')}</h3>
          <ul className="attempts">
            {attempts
              .filter((a) => a.result !== 'repeat')
              .map((a, i) => (
                <li key={i}>
                  {a.key ? <span className="mono">{a.key}</span> : <span className="muted">{t(`attempt.cat.${a.code}`)}</span>}{' '}
                  {ui(a.result === 'success' ? 'pinn.result.success' : a.result === 'near' ? 'pinn.result.near' : 'pinn.result.fail')}
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}
