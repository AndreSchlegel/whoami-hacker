import type { AppId } from '../../engine/types';
import type { TextKey } from './texts';

/**
 * Ziel-App je Desktop-Tipp (attention-highlight „Genau ein Ziel je Tipp“). Solange so ein Tipp aktiv ist, leuchtet nur
 * diese App; ein generischer Test prüft, dass jeder Desktop-Tipp in `story.ts` hier oder in `TIP_SELECTORS` genau ein
 * Ziel hat. Nachschlagen nur über `tipTarget` (`Object.hasOwn`).
 */
export const TIP_TARGET: Partial<Record<TextKey, AppId>> = {
  'tip.desktop': 'mail',
  'tip.m2.mail': 'mail',
  'tip.m2.chat': 'chat',
  'tip.m2.grenze': 'chat',
  'tip.m3.mail': 'mail',
  'tip.m3.chat': 'chat',
  'tip.m3.grenze': 'chat',
  'tip.m4.mail': 'mail',
  'tip.m4.chat': 'chat',
  'tip.m4.postfach': 'postfach',
  'tip.m4.grenze': 'chat',
  'tip.m5.mail': 'mail',
  'tip.m5.labor': 'feedlabor',
  'tip.m5.chat': 'chat',
  'tip.m6.mail': 'mail',
  'tip.m6.pruefstand': 'pruefstand',
  'tip.m9.spiel': 'dachkatze',
  'tip.pwmanager': 'pwmanager',
  'tip.login.manager': 'pwmanager',
};

/** Tipps, die nicht auf ein App-Symbol, sondern auf ein anderes Element zeigen (CSS-Selektor). */
export const TIP_SELECTORS: Partial<Record<TextKey, string>> = {
  'tip.phone': '.notification',
};

/** Ziel-App eines Tipps oder `undefined`. */
export function tipTarget(tip: TextKey | null | undefined): AppId | undefined {
  return tip && Object.hasOwn(TIP_TARGET, tip) ? TIP_TARGET[tip] : undefined;
}
