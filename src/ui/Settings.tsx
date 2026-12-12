import { useEffect, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { clearLocal, exportCode } from '../engine/persistence';
import type { FontSize, Settings, Style } from '../engine/types';
import { Modal } from './Modal';

export const STYLE_OPTIONS: Array<{ value: Style; title: string; description: string }> = [
  { value: 'user', title: 'user', description: 'Kurze Texte, viele Tipps, Befehle zum Anklicken.' },
  { value: 'admin', title: 'admin', description: 'Ausgewogen: normale Texte, Tipps, wenn du festhängst.' },
  { value: 'root', title: 'root', description: 'Mehr Hintergrundwissen, Hilfe nur auf Wunsch, alles selbst tippen.' },
];

const FONT_OPTIONS: Array<{ value: FontSize; label: string }> = [
  { value: 'normal', label: 'Normal' },
  { value: 'gross', label: 'Groß' },
  { value: 'sehrgross', label: 'Sehr groß' },
];

export function StyleFields({ value, onChange }: { value: Style; onChange: (s: Style) => void }) {
  return (
    <fieldset className="style-options">
      <legend>Spielstil</legend>
      {STYLE_OPTIONS.map((o) => (
        <label key={o.value} className={`style-option ${value === o.value ? 'selected' : ''}`}>
          <input type="radio" name="style" value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
          <span className="style-title mono">{o.title}</span>
          <span className="style-desc">{o.description}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function DisplayFields({ settings, onChange }: { settings: Settings; onChange: (s: Partial<Settings>) => void }) {
  return (
    <fieldset>
      <legend>Darstellung</legend>
      <div className="row" role="radiogroup" aria-label="Schriftgröße">
        <span>Schriftgröße:</span>
        {FONT_OPTIONS.map((o) => (
          <label key={o.value} className="inline">
            <input
              type="radio"
              name="fontSize"
              checked={settings.fontSize === o.value}
              onChange={() => onChange({ fontSize: o.value })}
            />
            {o.label}
          </label>
        ))}
      </div>
      <label className="inline">
        <input type="checkbox" checked={settings.effects} onChange={(e) => onChange({ effects: e.target.checked })} />
        Animationen und Glitch-Effekte
      </label>
    </fieldset>
  );
}

export function ExportCodeBox() {
  const { state } = useGame();
  const [copied, setCopied] = useState(false);
  // Der Code gehört zu genau einem Zustand; nach einem Zustandswechsel gilt er als veraltet, bis der neue da ist.
  const [made, setMade] = useState<{ for: typeof state; code: string } | null>(null);
  useEffect(() => {
    let live = true;
    exportCode(state).then(
      (c) => live && setMade({ for: state, code: c }),
      () => live && setMade(null),
    );
    return () => {
      live = false;
    };
  }, [state]);
  const code = made?.for === state ? made.code : '';
  return (
    <div className="export-box">
      <label htmlFor="export-code">Dein Export-Code:</label>
      <textarea id="export-code" readOnly rows={3} value={code} onFocus={(e) => e.target.select()} />
      <button
        className="btn"
        disabled={!code}
        onClick={() => {
          void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => setCopied(false));
        }}
      >
        {copied ? 'Kopiert ✔' : 'Code kopieren'}
      </button>
      <p className="muted">
        Heb den Code gut auf (z. B. in einer Notiz). Wenn der Browser-Speicher gelöscht wird oder du an einem anderen Gerät
        spielst, kannst du damit weitermachen.
      </p>
    </div>
  );
}

export function SettingsButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="settings-btn" aria-label="Einstellungen" title="Einstellungen" onClick={() => setOpen(true)}>
        ⚙
      </button>
      {open && <SettingsDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { state, act } = useGame();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const update = (settings: Partial<Settings>) => act({ type: 'setSettings', settings });

  return (
    <Modal title="Einstellungen" onClose={onClose} className="wide">
      <StyleFields value={state.settings.style} onChange={(style) => update({ style })} />
      <DisplayFields settings={state.settings} onChange={update} />
      <fieldset>
        <legend>Spielstand</legend>
        <ExportCodeBox />
        {!confirmDelete ? (
          <button className="btn danger" onClick={() => setConfirmDelete(true)}>
            Spielstand löschen
          </button>
        ) : (
          <div className="confirm" role="alert">
            <p>Wirklich löschen? Ohne Export-Code ist dein Fortschritt danach weg.</p>
            <button
              className="btn danger"
              onClick={() => {
                clearLocal();
                act({ type: 'reset' });
                onClose();
              }}
            >
              Ja, löschen
            </button>
            <button className="btn" onClick={() => setConfirmDelete(false)}>
              Abbrechen
            </button>
          </div>
        )}
      </fieldset>
      <button className="btn primary" onClick={onClose}>
        Fertig
      </button>
    </Modal>
  );
}
