import { parsePermission } from '../logic/permission';
import { ui } from '../logic/text';
import { Svg } from './AppIcon';

const PATHS = {
  // Siegel mit Haken
  seal: ['M12 3a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z', 'M8 15l-1.5 6 5.5-2.5 5.5 2.5L16 15', 'M9.5 9.5l2 2 3.5-4'],
  yes: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M7.5 12.5l3 3 6-7'],
  // Stoppschild ohne Schrift
  no: ['M8 3h8l5 5v8l-5 5H8l-5-5V8z', 'M8 12h8'],
} as const;

function Mark({ name }: { name: keyof typeof PATHS }) {
  return (
    <Svg className="permission-mark">
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </Svg>
  );
}

const Items = ({ items }: { items: readonly string[] }) => (
  <ul>
    {items.map((s) => (
      <li key={s}>{s}</li>
    ))}
  </ul>
);

/**
 * Erlaubnis aus einer Mail als Karte: links, was erlaubt ist, rechts, was nicht. Der Wortlaut bleibt der der Mail; nur
 * wo sie „Erlaubt“ nicht selbst schreibt, kommt diese Überschrift dazu (`data-added`). Texte ohne „Nicht erlaubt:“ und
 * mit `plain` (Mission 7) stehen unverändert im Textblock.
 */
export function PermissionCard({ text, plain = false }: { text: string; plain?: boolean }) {
  const p = plain ? null : parsePermission(text);
  if (!p) return <pre className="permission">{text}</pre>;
  return (
    <div className="permission-card" role="group" aria-label={ui('perm.label')}>
      {p.head !== null && (
        <p className="permission-head">
          <Mark name="seal" />
          <strong>{p.head}</strong>
        </p>
      )}
      <div className="permission-sides">
        <section className="permission-side yes">
          <h4>
            <Mark name="yes" />
            {p.allowedLead ? <span>Erlaubt:</span> : <span data-added="">{ui('perm.allowed')}</span>}
          </h4>
          <Items items={p.allowed.flat()} />
        </section>
        <section className="permission-side no">
          <h4>
            <Mark name="no" />
            <span>Nicht erlaubt:</span>
          </h4>
          <Items items={p.forbidden} />
        </section>
      </div>
      {p.closing.map((c) => (
        <p key={c} className="permission-closing">
          {c}
        </p>
      ))}
    </div>
  );
}
