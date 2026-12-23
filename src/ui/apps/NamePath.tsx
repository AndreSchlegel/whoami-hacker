import { Fragment, useEffect, useId, useRef, useState } from 'react';
import type { GameState, NetDef, NetState } from '../../engine/types';
import type { UiKey } from '../../content/de/ui';
import { deviceById, dnsWorks } from '../../logic/net';
import { ui } from '../../logic/text';
import { UiIcon } from '../AppIcon';
import { revealWithin } from '../scrollWithin';
import { StationArt, type StationId } from '../art/NameArt';

/** `open`: noch keine Antwort und keine Zeitüberschreitung gesehen. `dead`: antwortet nachweislich nicht. `ok`: übersetzt. */
export type NamePathState = 'open' | 'dead' | 'ok';

/** Zustand nur aus dem Netzwerkzustand: eingetragener DNS-Server und ob er schon entdeckt ist. */
export function namePathState(def: NetDef, net: NetState): NamePathState {
  if (dnsWorks(def, net.dns)) return 'ok';
  return net.discovered.includes(net.dns) ? 'dead' : 'open';
}

/** Der Streifen gehört zum DNS-Schritt: vorher würde er die Ursache verraten. */
export const showNamePath = (def: NetDef, state: GameState) => !!def.dnsChangeFlag && state.flags.includes(def.dnsChangeFlag);

/** Der Lichtpunkt läuft nach einer Reparatur genau einmal, auch wenn die Karte erst später aufgeht. Nicht im Spielstand. */
let played = false;

/** Ist das Element im Bild? Ohne IntersectionObserver (Tests, alte Browser) gilt es als sichtbar. */
function useSeen(wanted: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!wanted || !ref.current) return;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setSeen(true), { threshold: 0.5 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [wanted]);
  return { ref, seen };
}

/**
 * Ändert sich der Streifen, während die Karte im Hintergrund liegt (Befehl im Terminal), holt sie ihn beim nächsten
 * Zeigen einmal in Sicht. Ist die Karte offen, bleibt der Ausschnitt stehen: Dort liest man gerade die Antwort.
 */
function useRevealLater(now: NamePathState) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined' || el.offsetHeight > 0) return;
    const ro = new ResizeObserver(() => {
      if (!el.offsetHeight) return;
      ro.disconnect();
      revealWithin(el);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [now]);
  return ref;
}

/**
 * Streifen „Weg eines Namens“ über der Netzwerkkarte (network-map): Name → Telefonbuch (DNS) → Hausnummer → Webseite,
 * darunter der Weg mit der Hausnummer, der immer heil ist. Kaputt war nur das Nachschlagen, nie die Leitung.
 * Das Bild ist schmückend, der Satz darunter sagt dasselbe. In der Liste steht nur der Satz (`textOnly`).
 */
export function NamePath({ def, net, state, textOnly = false }: { def: NetDef; net: NetState; state: GameState; textOnly?: boolean }) {
  const id = useId();
  const now = namePathState(def, net);
  const [done, setDone] = useState(played);
  // Schon eingereicht heißt: Die Reparatur liegt zurück (z. B. geladener Spielstand in Mission 4).
  const wanted = now === 'ok' && !done && !textOnly && state.settings.effects && !state.flags.includes('report.sent:kiste');
  const { ref, seen } = useSeen(wanted);
  const sectionRef = useRevealLater(now);
  useEffect(() => {
    if (now === 'ok') return;
    played = false;
    setDone(false);
  }, [now]);

  const web = deviceById(def, def.webId);
  const dns = deviceById(def, net.dns);
  if (!web || !dns) return null;
  const stations: Array<{ id: StationId; label: UiKey; value: string; note?: UiKey }> = [
    { id: 'name', label: 'namePath.name', value: web.name },
    // Die eingetragene Adresse erst, wenn der Server geprüft ist; die richtige steht hier nie vorab.
    { id: 'book', label: 'namePath.book', value: now === 'open' ? '' : dns.ip, note: `namePath.book.${now}` },
    { id: 'number', label: 'namePath.number', value: now === 'ok' ? web.ip : ui('namePath.unknown') },
    { id: 'site', label: 'namePath.site', value: '', note: now === 'ok' ? 'namePath.site.on' : 'namePath.site.off' },
  ];

  return (
    <section className={`name-path is-${now}`} aria-labelledby={id} ref={sectionRef}>
      <h3 id={id}>{ui('namePath.title')}</h3>
      {!textOnly && (
        <div className="name-path-pic" aria-hidden="true" ref={ref}>
          <div className="name-path-row">
            {stations.map((s, i) => (
              <Fragment key={s.id}>
                {i > 0 && (
                  <span className={`name-link ${now === 'ok' || i === 1 ? 'whole' : 'gap'}`}>
                    {now === 'dead' && i === 2 && (
                      <svg className="name-cut" viewBox="0 0 24 24" focusable="false">
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    )}
                  </span>
                )}
                <span className={`name-station at-${s.id}`}>
                  <StationArt id={s.id} />
                  <span className="name-label">{ui(s.label)}</span>
                  {s.value && <span className="name-value mono">{s.value}</span>}
                  {s.note && <span className="name-note">{ui(s.note)}</span>}
                </span>
              </Fragment>
            ))}
            {wanted && seen && (
              <span
                className="name-light"
                onAnimationEnd={() => {
                  played = true;
                  setDone(true);
                }}
              />
            )}
          </div>
          <div className="name-direct">
            <UiIcon name="device" />
            <span className="name-direct-line" />
            <span>{ui('namePath.direct')}</span>
            <span className="name-direct-line to-site" />
          </div>
        </div>
      )}
      <p>{ui(`namePath.text.${now}`)}</p>
    </section>
  );
}
