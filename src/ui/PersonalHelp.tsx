import { HELP, HELP_CHECKED_ON, HELP_OFFERS } from '../content/de/help';
import { ui } from '../logic/text';
import { Modal } from './Modal';

const checked = HELP_CHECKED_ON.split('-').reverse().join('.');

/**
 * „Hilfe für dich“ (personal-help): reiner Anzeigezustand, kein Ereignis, keine Spur im Spielstand. Der Inhalt ist immer
 * derselbe, Adressen sind Text statt Links.
 */
export function PersonalHelp({ onClose, returnFocus }: { onClose: () => void; returnFocus?: HTMLElement | null }) {
  return (
    <Modal title={HELP.title} onClose={onClose} returnFocus={returnFocus} focusTitle inHelp className="personal-help">
      {[HELP.danger, HELP.trust, HELP.threat, HELP.begin].map((p) => (
        <p key={p.lead}>
          <strong>{p.lead}</strong> {p.text}
        </p>
      ))}
      <p>
        <strong>{HELP.offers}</strong>
      </p>
      <ul>
        {HELP_OFFERS.map((o) => (
          <li key={o.id}>
            <strong>{o.name}</strong> {[o.contact, o.hours, o.note].filter(Boolean).join(' ')}
          </li>
        ))}
      </ul>
      <p>{HELP.busy}</p>
      <p className="muted">
        {ui('guard.checked', { date: checked })} {HELP.trace}
      </p>
      <button className="btn" onClick={onClose}>
        {ui('common.close')}
      </button>
    </Modal>
  );
}
