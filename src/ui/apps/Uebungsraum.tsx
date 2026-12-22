import { useEffect, useRef, useState, type ComponentType } from 'react';
import { BEATS } from '../../content/de/story';
import type { TextKey } from '../../content/de/texts';
import type { UiKey } from '../../content/de/ui';
import { useGame } from '../../engine/GameContext';
import { ui } from '../../logic/text';
import { useT } from '../useT';
import { FilterStep, GreetingStep, GroupsStep, LeakStep, RuleStep, SamStep } from './uebungsraum/Mission7';
import { CardStep, CompareStep, PathStep, SecretsStep, SignsStep } from './uebungsraum/Mission8';
import { Announce } from './uebungsraum/parts';

interface Step {
  title: UiKey;
  View: ComponentType;
}
/** Schritt je Beat; außerhalb davon ist der Übungsraum leer. */
const STEPS: Record<string, Step> = {
  'm7-wortfilter': { title: 'room.m7.step.filter', View: FilterStep },
  'm7-hinschauen': { title: 'room.m7.step.groups', View: GroupsStep },
  'm7-regel': { title: 'room.m7.step.rule', View: RuleStep },
  'm7-beistehen': { title: 'room.m7.step.sam', View: SamStep },
  'm7-leck': { title: 'room.m7.step.leak', View: LeakStep },
  'm7-begruessung': { title: 'room.m7.step.text', View: GreetingStep },
  'm8-langsam': { title: 'room.m8.step.slow', View: CompareStep },
  'm8-zeichen': { title: 'room.m8.step.signs', View: SignsStep },
  'm8-geheimnis': { title: 'room.m8.step.secrets', View: SecretsStep },
  'm8-hilfe': { title: 'room.m8.step.path', View: PathStep },
  'm8-karte': { title: 'room.m8.step.card', View: CardStep },
};
/** Beats, die auf das Öffnen des Übungsraums warten. */
const OPENS: Record<string, string> = { 'm7-auftrag': 'm7.raum.offen', 'm8-anfang': 'm8.raum.offen' };

/**
 * App „Übungsraum“ (Capability `practice-room`): nachgestellte, abgeschlossene Beispiele der Missionen 7 und 8. Kein
 * Textfeld, keine neuen Nachrichten, keine antwortenden Figuren. Der Stand eines Schritts steht in `marks` und `dials`.
 */
export function UebungsraumApp() {
  const { state, emit } = useGame();
  const t = useT();
  const beat = BEATS[state.beat]?.id ?? '';
  const step = Object.hasOwn(STEPS, beat) ? STEPS[beat] : undefined;
  const opens = Object.hasOwn(OPENS, beat) ? OPENS[beat] : undefined;
  const [said, setSaid] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const lastBeat = useRef(beat);

  useEffect(() => {
    if (opens) emit(opens);
  }, [opens, emit]);

  // Neuer Schritt nach „Weiter“: Der Knopf ist weg, der Fokus geht auf die Überschrift, die Ansage wird geleert.
  useEffect(() => {
    if (lastBeat.current === beat) return;
    lastBeat.current = beat;
    setSaid('');
    heading.current?.focus();
  }, [beat]);

  const banner: TextKey = beat.startsWith('m8-') ? 'room.banner.m8' : 'room.banner';
  return (
    <Announce.Provider value={setSaid}>
      <div className="room">
        <p className="room-banner">{t(banner)}</p>
        <div className="sr-only" role="status" aria-label={ui('room.result')}>
          {said}
        </div>
        <h3 ref={heading} tabIndex={-1}>
          {step ? ui(step.title) : ui('desktop.app.uebungsraum')}
        </h3>
        {step ? <step.View key={beat} /> : <p className="muted">{ui('room.idle')}</p>}
      </div>
    </Announce.Provider>
  );
}
