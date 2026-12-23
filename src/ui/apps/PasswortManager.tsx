import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { ACCESS_MASK, accessById } from '../../content/de/zugaenge';
import { PWMANAGER_SETUP_EVENT, type AccessState } from '../../engine/types';
import { ui } from '../../logic/text';
import { requestOpenApp } from '../bridge';
import { OpenSafeArt } from '../art/EmptyArt';

const SETUP_STEPS = ['pw.setup.1', 'pw.setup.2', 'pw.setup.3'] as const;

/**
 * Passwort-Manager (remote-login, design.md D1/D14): Es gibt kein Eingabefeld. Am Ende von Mission 1 richten drei
 * Karten ihn ein; ab Mission 2 liegen dort geteilte Zugänge, verdeckt und nur zum Einfügen. „Anmelden“ geht immer über
 * den Terminal-Runner (`verbinde <gerät>`), dann wird der Zugang eingefügt.
 */
export function PasswortManagerApp() {
  const { state, act, emit } = useGame();
  const [justSetUp, setJustSetUp] = useState(false);
  const after = useRef<HTMLDivElement>(null);
  // Nach „Fertig“ landet der Fokus auf dem Inhalt, nicht auf body (Review Kann 2).
  useEffect(() => {
    if (justSetUp) after.current?.focus();
  }, [justSetUp]);
  // Karten, solange nicht eingerichtet oder solange der Beat noch auf die Einrichtung wartet (Review Kann 1).
  const setup = !state.flags.includes(PWMANAGER_SETUP_EVENT) || state.puzzle?.id === 'pwsetup';
  if (setup)
    return (
      <Setup
        onDone={() => {
          emit(PWMANAGER_SETUP_EVENT);
          setJustSetUp(true);
        }}
      />
    );

  const login = (entry: AccessState) => {
    const def = accessById(entry.id);
    if (!def) return;
    // Wartet das Terminal schon auf dieses Gerät, wird nur eingefügt; sonst erst `verbinde` (gleicher Weg wie getippt).
    if (state.login !== def.host) act({ type: 'terminalRun', raw: `verbinde ${def.host}` });
    act({ type: 'loginInsert', access: entry.id });
    requestOpenApp('terminal');
  };

  // Neueste Freigabe zuerst, beendete darunter.
  const entries = [...state.access].reverse().sort((a, b) => Number(b.active) - Number(a.active));
  return (
    <div className="pwmanager" ref={after} tabIndex={-1}>
      <p className="muted">{ui('pw.hint')}</p>
      {entries.length === 0 ? (
        <div className="empty-state">
          <OpenSafeArt />
          <p>{ui('pw.empty')}</p>
        </div>
      ) : (
        <ul className="pw-list" aria-label={ui('pw.listLabel')}>
          {entries.map((e) => {
            const def = accessById(e.id);
            if (!def) return null;
            const status = e.active ? ui('pw.active') : ui('pw.ended', { by: def.endedBy });
            const name = ui('pw.entryAria', { host: def.host, account: def.account, by: def.sharedBy, status });
            const busy = state.remote?.host === def.host;
            return (
              <li key={e.id} className={`pw-entry ${e.active ? '' : 'ended'}`} aria-labelledby={`pw-${e.id}`}>
                <h3 className="pw-head" id={`pw-${e.id}`}>
                  <span aria-hidden="true">
                    <strong>{def.host}</strong> <span className="muted">{status}</span>
                  </span>
                  <span className="sr-only">{name}</span>
                </h3>
                <dl className="pw-fields">
                  <dt>{ui('pw.account')}</dt>
                  <dd className="mono">{def.account}</dd>
                  <dt>{ui('pw.secret')}</dt>
                  <dd className="mono">
                    <span aria-hidden="true">{ACCESS_MASK}</span>
                    <span className="sr-only">{ui('pw.secretHidden')}</span>
                  </dd>
                  <dt>{ui('pw.sharedBy')}</dt>
                  <dd>{def.sharedBy}</dd>
                  <dt>{ui('pw.purpose')}</dt>
                  <dd>{def.purpose}</dd>
                </dl>
                {e.active &&
                  (busy ? (
                    // Abmelden geht ebenfalls über den Terminal-Runner (`trennen`), damit es nur einen Weg gibt.
                    <button type="button" className="btn small" onClick={() => act({ type: 'terminalRun', raw: 'trennen' })}>
                      {ui('pw.logout')}
                    </button>
                  ) : (
                    <button type="button" className="btn small primary" onClick={() => login(e)}>
                      {ui('pw.login')}
                    </button>
                  ))}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Drei Karten mit „Weiter“ und „Zurück“; nichts zu tippen. Fokus wandert auf die Überschrift jeder Karte. */
function Setup({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const head = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    head.current?.focus();
  }, [step]);
  const key = SETUP_STEPS[step];
  const last = step === SETUP_STEPS.length - 1;
  return (
    <section className="pwmanager pw-setup" aria-label={ui('pw.setup.label')}>
      <p className="muted">{ui('pw.setup.progress', { n: String(step + 1), total: String(SETUP_STEPS.length) })}</p>
      <h3 ref={head} tabIndex={-1}>
        {ui(`${key}.title`)}
      </h3>
      <p>{ui(`${key}.text`)}</p>
      <div className="row">
        {step > 0 && (
          <button type="button" className="btn small" onClick={() => setStep(step - 1)}>
            {ui('pw.setup.back')}
          </button>
        )}
        <button type="button" className="btn small primary" onClick={() => (last ? onDone() : setStep(step + 1))}>
          {last ? ui('pw.setup.done') : ui('pw.setup.next')}
        </button>
      </div>
    </section>
  );
}
