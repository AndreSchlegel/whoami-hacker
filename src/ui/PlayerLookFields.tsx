import { useId } from 'react';
import type { PlayerAvatarId, PlayerColorId } from '../engine/types';
import { PLAYER_AVATARS, PLAYER_COLORS } from '../content/de/people';
import { ui } from '../logic/text';
import { Avatar } from './Avatar';

export interface PlayerLook {
  avatar: PlayerAvatarId;
  color: PlayerColorId;
}

/**
 * Eigener Avatar und eigene Farbe (game-settings, design.md D19): zwei sichtbar getrennte Radiogruppen mit nativen Radios (Pfeiltasten),
 * sichtbaren Namen und einer Vorschau. Keine Uploads, keine eigenen Zeichen; die Initiale kommt aus dem Hackernamen.
 */
export function PlayerLookFields({ value, name, onChange }: { value: PlayerLook; name: string; onChange: (look: Partial<PlayerLook>) => void }) {
  const id = useId();
  const colorVar = `--c-me-${value.color}`;
  return (
    <fieldset className="look-fields">
      <legend>{ui('look.legend')}</legend>
      <p className="look-preview" aria-hidden="true">
        <Avatar avatar={value.avatar} initial={name || '?'} colorVar={colorVar} />
        <span style={{ color: `var(${colorVar})` }}>{name || ui('chat.me')}</span>
      </p>
      <div className="look-group" role="radiogroup" aria-labelledby={`${id}-bild`}>
        <p className="look-title" id={`${id}-bild`}>{ui('look.avatar')}</p>
        <div className="look-options look-options--bild">
        {PLAYER_AVATARS.map((a) => (
          <label key={a.id} className={`look-option ${value.avatar === a.id ? 'selected' : ''}`}>
            <input type="radio" name={`${id}-avatar`} value={a.id} checked={value.avatar === a.id} onChange={() => onChange({ avatar: a.id })} />
            <Avatar avatar={a.id} initial={name || '?'} colorVar={colorVar} />
            <span>{a.name}</span>
          </label>
        ))}
        </div>
      </div>
      <div className="look-group" role="radiogroup" aria-labelledby={`${id}-farbe`}>
        <p className="look-title" id={`${id}-farbe`}>{ui('look.color')}</p>
        <div className="look-options look-options--farbe">
        {PLAYER_COLORS.map((c) => (
          <label key={c.id} className={`look-option ${value.color === c.id ? 'selected' : ''}`}>
            <input type="radio" name={`${id}-color`} value={c.id} checked={value.color === c.id} onChange={() => onChange({ color: c.id })} />
            <span className="swatch" aria-hidden="true" style={{ background: `var(--c-me-${c.id})` }} />
            <span>{c.name}</span>
          </label>
        ))}
        </div>
      </div>
    </fieldset>
  );
}
