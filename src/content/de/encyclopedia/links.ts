/**
 * Whitelist für externe Links im Lexikon (design.md, D6). Exakter Hostvergleich, nur `https`.
 * Neue Quellen nur nach Prüfung (docs/ENZYKLOPAEDIE-PFLEGE.md) und mit Review aufnehmen.
 */
export const ALLOWED_HOSTS: readonly string[] = [
  'klexikon.zum.de',
  'www.internet-abc.de',
  'www.klicksafe.de',
  'www.bsi.bund.de',
  'www.planet-wissen.de',
  'www.planet-schule.de',
  'de.wikipedia.org',
  'www.gesetze-im-internet.de',
];

/** Parst eine URL; `null`, wenn sie ungültig ist. */
function parse(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

/** Erlaubt nur `https`, Host exakt auf der Whitelist, ohne Benutzerinfo, Port und Query-Parameter. */
export function isAllowedLink(url: string): boolean {
  const u = parse(url);
  if (!u) return false;
  return (
    u.protocol === 'https:' &&
    ALLOWED_HOSTS.includes(u.hostname) &&
    u.username === '' &&
    u.password === '' &&
    u.port === '' &&
    u.search === '' &&
    !url.includes('?')
  );
}

/** Domain zur Anzeige im Hinweisdialog („www.internet-abc.de“). */
export function linkHost(url: string): string {
  return parse(url)?.hostname ?? '';
}
