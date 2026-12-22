import { useEffect, useId, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { clearLocal, exportCode } from '../engine/persistence';
import type { FontSize, Settings, Style } from '../engine/types';
import { Modal } from './Modal';
import { createPortal } from 'react-dom';
import { PlayerLookFields } from './PlayerLookFields';
import { useSlot } from './useSlot';
import { useMissionSelect } from './missionSelectContext';
import { ui } from '../logic/text';
import { BACKGROUNDS, backgroundDef } from '../content/de/backgrounds';
import { useReducedMotion, useSaverLevel } from './backgroundStatus';

export const STYLE_OPTIONS: Array<{ value: Style; title: string; description: string }> = [
  { value: 'user', title: 'user', description: ui('style.user') },
  { value: 'admin', title: 'admin', description: ui('style.admin') },
  { value: 'root', title: 'root', description: ui('style.root') },
];

const FONT_OPTIONS: Array<{ value: FontSize; label: string }> = [
  { value: 'normal', label: ui('display.font.normal') },
  { value: 'gross', label: ui('display.font.gross') },
  { value: 'sehrgross', label: ui('display.font.sehrgross') },
];

export function StyleFields({ value, onChange }: { value: Style; onChange: (s: Style) => void }) {
  return (
    <fieldset className="style-options">
      <legend>{ui('style.legend')}</legend>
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
      <legend>{ui('display.legend')}</legend>
      <div className="row" role="radiogroup" aria-label={ui('display.fontLabel')}>
        <span>{ui('display.fontColon')}</span>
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
        {ui('display.effects')}
      </label>
    </fieldset>
  );
}

/**
 * Abschnitt „Notebook“ (nur im Einstellungsdialog, nicht im Setup): Rahmen an/aus und Hintergrund.
 * Die Hintergründe sind eine native Radiogruppe (Pfeiltasten); animierte tragen den Zusatz „bewegt“.
 */
export function NotebookFields({ settings, onChange }: { settings: Settings; onChange: (s: Partial<Settings>) => void }) {
  const saver = useSaverLevel() !== 'full';
  const reduced = useReducedMotion();
  const selected = backgroundDef(settings.background);
  const groupId = useId();
  return (
    <fieldset className="notebook-fields">
      <legend>{ui('notebook.legend')}</legend>
      <label className="inline block">
        <input type="checkbox" checked={settings.frame} onChange={(e) => onChange({ frame: e.target.checked })} />
        {ui('notebook.frame')}
      </label>
      <div className="bg-options" role="radiogroup" aria-labelledby={`${groupId}-label`}>
        <span id={`${groupId}-label`} className="bg-options-label">
          {ui('notebook.background')}
        </span>
        {BACKGROUNDS.map((b) => (
          <div key={b.id} className={`bg-option ${settings.background === b.id ? 'selected' : ''}`}>
            <label>
              <input
                type="radio"
                name="background"
                value={b.id}
                checked={settings.background === b.id}
                aria-describedby={`${groupId}-${b.id}`}
                onChange={() => onChange({ background: b.id })}
              />
              <span className={`bg-swatch bg-${b.id}`} aria-hidden="true" />
              <span className="bg-name">{b.name}</span>
              {b.animated && ' '}
              {b.animated && <span className="bg-tag">{ui('notebook.moving')}</span>}
            </label>
            <span id={`${groupId}-${b.id}`} className="bg-desc muted">
              {b.description}
            </span>
          </div>
        ))}
      </div>
      {selected.animated && (!settings.effects || reduced) && <p className="muted">{ui('notebook.still')}</p>}
      {selected.animated && saver && (
        <p className="warn-text">
          <strong>{ui('notebook.saver')}</strong> {ui('notebook.saverHint')}
        </p>
      )}
    </fieldset>
  );
}

export function ExportCodeBox() {
  // In einer heiklen Mission ist das der Stand am Tor (sensitive-missions).
  const { saved: state } = useGame();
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
      <label htmlFor="export-code">{ui('export.label')}</label>
      <textarea id="export-code" readOnly rows={3} value={code} onFocus={(e) => e.target.select()} />
      <button
        className="btn"
        disabled={!code}
        onClick={() => {
          void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => setCopied(false));
        }}
      >
        {copied ? ui('export.copied') : ui('export.copy')}
      </button>
      <p className="muted">{ui('export.note')}</p>
    </div>
  );
}

/**
 * Zahnrad-Knopf: auf dem Desktop per Portal in der System-Zone der Taskleiste (design.md D20), sonst fest oben rechts.
 */
export function SettingsButton() {
  const [open, setOpen] = useState(false);
  const slot = useSlot('.taskbar-settings');
  const btn = (
    <button
      className={slot ? 'taskbar-item taskbar-tool settings-tool' : 'settings-btn'}
      aria-label={ui('settings.open')}
      title={ui('settings.open')}
      aria-haspopup="dialog"
      onClick={() => setOpen(true)}
    >
      ⚙
    </button>
  );
  return (
    <>
      {slot ? createPortal(btn, slot) : btn}
      {open && <SettingsDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { state, act } = useGame();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const selectMission = useMissionSelect();
  const update = (settings: Partial<Settings>) => act({ type: 'setSettings', settings });

  return (
    <Modal title={ui('settings.open')} onClose={onClose} className="wide">
      <StyleFields value={state.settings.style} onChange={(style) => update({ style })} />
      <DisplayFields settings={state.settings} onChange={update} />
      <NotebookFields settings={state.settings} onChange={update} />
      <PlayerLookFields value={{ avatar: state.settings.avatar, color: state.settings.color }} name={state.name ?? ''} onChange={update} />
      {selectMission && (
        <fieldset>
          <legend>{ui('select.list')}</legend>
          <p className="muted">{ui('select.fromGame')}</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              onClose();
              selectMission();
            }}
          >
            {ui('select.title')}
          </button>
        </fieldset>
      )}
      <fieldset>
        <legend>{ui('settings.save')}</legend>
        <ExportCodeBox />
        {!confirmDelete ? (
          <button className="btn danger" onClick={() => setConfirmDelete(true)}>
            {ui('settings.delete')}
          </button>
        ) : (
          <div className="confirm" role="alert">
            <p>{ui('settings.deleteConfirm')}</p>
            <button
              className="btn danger"
              onClick={() => {
                clearLocal();
                act({ type: 'reset' });
                onClose();
              }}
            >
              {ui('settings.deleteYes')}
            </button>
            <button className="btn" onClick={() => setConfirmDelete(false)}>
              {ui('common.cancel')}
            </button>
          </div>
        )}
      </fieldset>
      <button className="btn primary" onClick={onClose}>
        {ui('common.done')}
      </button>
    </Modal>
  );
}
