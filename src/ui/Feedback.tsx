import { useEffect, useRef, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { useT } from './useT';
import { ui } from '../logic/text';
import type { UiKey } from '../content/de/ui';
import type { AppId } from '../engine/types';
import { TIP_SELECTORS, tipTarget } from '../content/de/tips';
import { currentTask, taskText } from '../logic/orientation';
import { currentDevice, REMOTE_ONLY_APPS } from '../logic/device';

const APP_LABELS: Record<AppId, UiKey> = {
  messages: 'phone.app.messages',
  phoneBrowser: 'phone.app.phoneBrowser',
  neon: 'phone.app.neon',
  browser: 'desktop.app.browser',
  mail: 'desktop.app.mail',
  handbook: 'desktop.app.handbook',
  chat: 'desktop.app.chat',
  pinnwand: 'desktop.app.pinnwand',
  werkstatt: 'desktop.app.werkstatt',
  terminal: 'desktop.app.terminal',
  dateien: 'desktop.app.dateien',
  netzkarte: 'desktop.app.netzkarte',
  kryptolabor: 'desktop.app.kryptolabor',
  feedlabor: 'desktop.app.feedlabor',
  pwmanager: 'desktop.app.pwmanager',
  pruefstand: 'desktop.app.pruefstand',
  dachkatze: 'desktop.app.dachkatze',
  lexikon: 'desktop.app.lexikon',
  uebungsraum: 'desktop.app.uebungsraum',
  fernwartung: 'desktop.app.fernwartung',
  postfach: 'desktop.app.postfach',
};

/** Satz für neu freigeschaltete Apps: eine App „Neue App: X“, mehrere in einem Satz „Neue Apps: X, Y“. */
export function announceApps(apps: readonly AppId[]): string {
  const names = apps.map((a) => ui(APP_LABELS[a]));
  return names.length === 1 ? ui('announce.app', { name: names[0] }) : ui('announce.apps', { names: names.join(', ') });
}

/**
 * Sagt neu freigeschaltete Apps einmal in der bestehenden höflichen Live-Region (`toast-area`) an (design.md D3).
 * Handbuch-Einträge haben ihre eigene Meldung „Neu im Handbuch“ und werden hier nicht angesagt.
 */
function Announcer() {
  const { state } = useGame();
  const previous = useRef(state.newApps);
  const [text, setText] = useState('');
  const [taskNote, setTaskNote] = useState('');
  // Neue Aufgabe (design.md D12): nicht beim ersten Rendern bzw. nach dem Laden, und erst, wenn kein Overlay offen ist.
  // Verglichen wird der Schlüssel, nicht der Text: Ein Stilwechsel ist keine neue Aufgabe.
  const task = currentTask(state);
  const taskId = `${task.kind}:${task.key}`;
  const lastTask = useRef(taskId);
  const taskLine = taskText(state);
  useEffect(() => {
    if (taskId === lastTask.current || state.overlay) return;
    lastTask.current = taskId;
    setTaskNote(ui('task.announce', { task: taskLine }));
  }, [taskId, taskLine, state.overlay]);
  useEffect(() => {
    if (!taskNote) return;
    const id = setTimeout(() => setTaskNote(''), 5000);
    return () => clearTimeout(id);
  }, [taskNote]);
  // Gerätewechsel (device-context): einmal ansagen, nicht beim ersten Rendern bzw. nach dem Laden.
  const device = currentDevice(state);
  const deviceId = device.kind === 'remote' ? device.host : 'own';
  const lastDevice = useRef(deviceId);
  const [deviceNote, setDeviceNote] = useState('');
  useEffect(() => {
    if (deviceId === lastDevice.current) return;
    lastDevice.current = deviceId;
    setDeviceNote(`${deviceId === 'own' ? ui('device.back') : ui('device.remote', { host: deviceId })}.`);
  }, [deviceId]);
  useEffect(() => {
    if (!deviceNote) return;
    const id = setTimeout(() => setDeviceNote(''), 5000);
    return () => clearTimeout(id);
  }, [deviceNote]);

  useEffect(() => {
    const added = state.newApps.filter((a) => !previous.current.includes(a));
    previous.current = state.newApps;
    if (added.length > 0) setText(announceApps(added));
  }, [state.newApps]);

  useEffect(() => {
    if (!text) return;
    const id = setTimeout(() => setText(''), 5000);
    return () => clearTimeout(id);
  }, [text]);

  const line = [deviceNote, text, taskNote].filter(Boolean).join(' ');
  return line ? <span className="sr-only announce">{line}</span> : null;
}


/** Kurze Rückmeldungen (Toast) und Einblendungen (Tipps zur Bedienung). */
type Box = { left: number; top: number; right: number; bottom: number };
const TIP_WIDTH = 20 * 16;

/**
 * Lage des Tipps relativ zum Display (Browser-Befund B3): rechts neben der Icon-Fläche auf Höhe des Ziels, damit er
 * keine Desktop-Icons überdeckt. Passt er dort nicht hin (schmales Display, Ziel ohne Icon-Fläche), steht er wie
 * bisher unter dem Ziel.
 */
export function tipPlacement(target: Box, icons: Box | null, width: number): { top: number; left: number; side: boolean } {
  if (icons && icons.right + 12 + TIP_WIDTH <= width) return { top: Math.max(8, target.top), left: icons.right + 12, side: true };
  return { top: target.bottom + 10, left: Math.max(8, Math.min(target.left, width - TIP_WIDTH)), side: false };
}

/**
 * Tipps, deren Karte entfällt, solange ein sichtbarer Knopf dasselbe anbietet (Browser-Befund B2): Wartet das Terminal
 * auf den Zugang, steht dort „Passwort-Manager öffnen“. Die Karte läge sonst über der Terminal-Ausgabe, weil das
 * Fenster das Ziel-Symbol verdeckt. Der Rahmen am Symbol bleibt.
 */
const TIP_SUPERSEDED_BY: Record<string, string> = { 'tip.login.manager': '.term-login' };

export function Feedback() {
  const { state, act } = useGame();
  const t = useT();
  const [anchor, setAnchor] = useState<{ top: number; left: number; side: boolean } | null>(null);
  const [superseded, setSuperseded] = useState(false);
  const tip = state.tip && !state.overlay ? state.tip : null;

  useEffect(() => {
    if (!state.toast) return;
    const id = setTimeout(() => act({ type: 'toast', text: null }), 2800);
    return () => clearTimeout(id);
  }, [state.toast, act]);

  // Tipp am Ziel verankern: Ring am Zielelement, Tipp-Karte direkt darunter (ohne Ziel bleibt die Standardposition).
  useEffect(() => {
    // Desktop-Tipps auf eine App (`TIP_TARGET`) werden genauso verankert: Sonst steht der Tipp mittig oben und verdeckt
    // Icons der zweiten Spalte (Browser-Befund B3).
    // Zu welchem Element ein Tipp gehört (S-4/S-7): genau ein Ziel, ein Selektor oder ein App-Symbol (`content/de/tips.ts`).
    // Ziele auf dem fremden Rechner: Der Desktop markiert mit `data-glow` das sichtbare Symbol auf dem Weg dorthin.
    const app = tipTarget(tip);
    const sel = tip ? ((Object.hasOwn(TIP_SELECTORS, tip) ? TIP_SELECTORS[tip] : undefined) ?? (app ? (REMOTE_ONLY_APPS.includes(app) ? '[data-glow]' : `[data-app-icon="${app}"]`) : undefined)) : undefined;
    if (!sel) {
      setAnchor(null);
      setSuperseded(false);
      return;
    }
    // Das Ziel bekommt `tip-target` und `attn` (ein gemeinsamer Rahmen, nie zwei). Entfernt wird nur, was hier
    // ergänzt wurde: Ist das Element ohnehin neu (React setzt `attn`), bleibt sein Rahmen nach dem Tipp stehen.
    let ring: Element | null = null;
    let addedAttn = false;
    const release = () => {
      ring?.classList.remove('tip-target');
      if (addedAttn) ring?.classList.remove('attn');
      addedAttn = false;
    };
    const place = () => {
      const by = tip && Object.hasOwn(TIP_SUPERSEDED_BY, tip) ? TIP_SUPERSEDED_BY[tip] : null;
      setSuperseded(!!by && !!document.querySelector(by));
      const el = document.querySelector(sel);
      if (el !== ring) {
        release();
        ring = el;
      }
      // React schreibt `className` bei jeder Änderung neu; dann fehlen die Klassen wieder.
      if (el && !el.classList.contains('tip-target')) {
        el.classList.add('tip-target');
        if (!el.classList.contains('attn')) {
          el.classList.add('attn');
          addedAttn = true;
        }
      }
      if (!el) return setAnchor(null);
      const r = el.getBoundingClientRect();
      // Im Notebook ist das Display der Bezugsrahmen für `position: fixed` (contain: layout): relativ dazu rechnen.
      const display = el.closest('.notebook-screen.contained')?.getBoundingClientRect();
      const offsetLeft = display?.left ?? 0;
      const offsetTop = display?.top ?? 0;
      const width = display?.width || window.innerWidth;
      const rel = (b: DOMRect): Box => ({ left: b.left - offsetLeft, right: b.right - offsetLeft, top: b.top - offsetTop, bottom: b.bottom - offsetTop });
      const iconsEl = el.closest('.desktop-icons');
      const { top, left, side } = tipPlacement(rel(r), iconsEl ? rel(iconsEl.getBoundingClientRect()) : null, width);
      setAnchor((old) => (old && old.top === top && old.left === left && old.side === side ? old : { top, left, side }));
    };
    place();
    const id = setInterval(place, 400);
    window.addEventListener('resize', place);
    return () => {
      clearInterval(id);
      window.removeEventListener('resize', place);
      release();
    };
  }, [tip]);

  return (
    <>
      <div role="status">
        {tip && !superseded && (
          <div className={`tip ${anchor ? 'anchored' : ''} ${anchor?.side ? 'side' : ''}`} style={anchor ? { top: anchor.top, left: anchor.left, transform: 'none' } : undefined}>
            <span>💡 {t(tip)}</span>
            <button className="btn small" onClick={() => act({ type: 'dismissTip' })}>
              {ui('common.ok')}
            </button>
          </div>
        )}
      </div>
      <div className="toast-area" aria-live="polite">
        {state.toast && <div className="toast">✔ {t(state.toast)}</div>}
        <Announcer />
      </div>
    </>
  );
}
