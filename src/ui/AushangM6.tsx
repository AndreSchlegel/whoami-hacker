import { BOGEN, EMPFEHLUNGEN, wahlEvent, type BogenFrage } from '../content/de/planino';
import { useGame } from '../engine/GameContext';
import { ui } from '../logic/text';

/** Aushang zu Mission 6 (design.md D8): aus der Empfehlung berechnet, nichts davon steht im Spielstand. Ohne Wahl leer. */
export function AushangM6() {
  const { state } = useGame();
  const wahl = EMPFEHLUNGEN.find((e) => state.flags.includes(wahlEvent(e)));
  if (!wahl) return null;
  return (
    <div className="aushang">
      <p>
        <strong>{ui('aushang.titel')}</strong>
      </p>
      <p>{ui('aushang.pruefung')}</p>
      <ol>
        {(['geld', 'wissen'] as const).map((q) => (
          <li key={q}>
            {ui(`pruef.bogen.${q}`)} {ui(`pruef.bogen.${q}.antwort`)}
          </li>
        ))}
        {(Object.keys(BOGEN) as BogenFrage[]).map((q) => (
          <li key={q}>
            {ui(`pruef.bogen.${q}`)} {ui(`pruef.bogen.karte.${BOGEN[q]}`)}
          </li>
        ))}
      </ol>
      <p>{ui(`aushang.${wahl}`)}</p>
      <p>{ui('aushang.ende')}</p>
    </div>
  );
}
