import { useId, useState } from 'react';
import { NAME_PARTS } from '../content/de/texts';
import { ui } from '../logic/text';
import { DEFAULT_SETTINGS } from '../engine/initial';
import { PlayerLookFields, type PlayerLook } from './PlayerLookFields';

/** Erlaubte Hackernamen: 3–16 Zeichen, Buchstaben, Zahlen, - und _. */
export const NAME_PATTERN = /^[A-Za-z0-9ÄÖÜäöüß_-]{3,16}$/;

export function randomName(): string {
  const pick = (l: string[]) => l[Math.floor(Math.random() * l.length)];
  return `${pick(NAME_PARTS.first)}-${pick(NAME_PARTS.second)}`.slice(0, 16);
}

/**
 * Namensformular mit Hinweis (kein echter Name), Zufallsvorschlag und Prüfung auf 3–16 Zeichen.
 * Genutzt im Prolog (Overlay `name`) und beim Direkteinstieg in eine Mission.
 */
export function NameForm({
  onSubmit,
  submitLabel,
  autoFocus = false,
  initialName = '',
  initialLook = { avatar: DEFAULT_SETTINGS.avatar, color: DEFAULT_SETTINGS.color },
}: {
  onSubmit: (name: string, look: PlayerLook) => void;
  submitLabel: string;
  autoFocus?: boolean;
  /** Schon bekannter Name als Vorschlag. */
  initialName?: string;
  initialLook?: PlayerLook;
}) {
  const [name, setName] = useState(initialName);
  // Avatar und Farbe: vorausgewählt Initiale und Standardfarbe (design.md D19), änderbar auch später in den Einstellungen.
  const [look, setLook] = useState<PlayerLook>(initialLook);
  const [touched, setTouched] = useState(false);
  const valid = NAME_PATTERN.test(name);
  const inputId = useId();

  return (
    <>
      <p className="warning">{ui('name.warning')}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (valid) onSubmit(name, look);
        }}
      >
        <label htmlFor={inputId}>{ui('name.label')}</label>
        <div className="row">
          <input
            id={inputId}
            value={name}
            maxLength={16}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            autoFocus={autoFocus}
            aria-invalid={touched && !valid}
            aria-describedby={touched && !valid ? `${inputId}-error` : undefined}
          />
          <button type="button" className="btn" onClick={() => setName(randomName())}>
            {ui('name.suggest')}
          </button>
        </div>
        {touched && !valid && (
          <p className="error" role="alert" id={`${inputId}-error`}>
            {ui('name.error')}
          </p>
        )}
        <PlayerLookFields value={look} name={name} onChange={(l) => setLook((x) => ({ ...x, ...l }))} />
        <button className="btn primary" type="submit">
          {submitLabel}
        </button>
      </form>
    </>
  );
}
