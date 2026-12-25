import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Online-Spiele“ (add-mission-9-der-cheat). Vereinfacht, ohne echte Spiele, Werkzeuge oder Tricks. */
export const onlineSpiele: EncyclopediaArticle = {
  id: 'online-spiele',
  title: 'Online-Spiele',
  block: 'netz',
  keywords: ['Online-Spiel', 'Gaming', 'zocken', 'Cheat', 'cheaten', 'Multiplayer', 'fair'],
  core: 'Ein Online-Spiel läuft an zwei Orten: Dein Gerät zeigt es dir, und ein Server passt auf, was für alle gilt.',
  short:
    'Spielst du allein, macht dein Gerät alles selbst. Spielst du mit anderen über das Internet, braucht es jemanden, der den Überblick behält.\n\nDas ist der Server. Er ist wie die Spielleitung am Brettspieltisch: Er merkt sich für alle, was gilt.\n\nDrückst du eine Taste, schickt dein Gerät ihm eine Nachricht. Er rechnet und sagt allen Bescheid. Das geht viele Male in der Sekunde.\n\nWas auf dem eigenen Gerät läuft, lässt sich verändern. Darum glauben gute Server nicht alles, was ankommt. Sie rechnen nach.\n\nSo zählt am Ende, was wirklich gespielt wurde. Und alle haben etwas davon.',
  deep:
    'Wie viel der Server selbst rechnet, entscheiden die Leute, die das Spiel bauen. Rechnet er alles, haben falsche Punkte kaum eine Chance. Dafür spürt man jede Verzögerung. Rechnet vor allem dein Gerät, fühlt sich das Spiel flott an, aber der Server muss mehr glauben. Viele Spiele mischen beides: Dein Gerät zeigt einen Sprung sofort, der Server rechnet nach und verbessert. Deshalb rutscht eine Figur manchmal ein Stück zurück.\n\nKeine Prüfung sieht alles. Nachrechnen findet falsche Ergebnisse. Ob ein Mensch oder ein Programm die Tasten drückt, sieht man den Zügen oft nicht an.\n\nEin Cheat verschafft jemandem heimlich einen Vorteil. Wer das in einem gemeinsamen Spiel macht, nimmt den anderen, was sie sich erspielt haben. Die meisten Online-Spiele verbieten es in ihren Regeln und sperren dafür Konten. Im eigenen Spiel ist dasselbe Ändern in Ordnung: So lernt man, wie Spiele gebaut sind.',
  realLife: [
    'Ruckelt es? Geh näher an den Router oder nimm ein Kabel. Vielleicht lädt auch nur jemand nebenbei etwas herunter.',
    'Wirkt jemand unfair, nutz die Meldefunktion im Spiel. Schimpf nicht im Chat: Es kann auch Lag sein.',
    'Wer im Netz nett mitspielt, ist trotzdem fremd. Behalt Namen, Adresse und Passwort für dich. Fragt jemand danach, hol eine erwachsene Person dazu, der du vertraust.',
    'Lade keine Cheat-Programme herunter. Oft steckt Schadsoftware darin.',
  ],
  // Nur Adressen, die schon in anderen Artikeln geprüft sind.
  links: [
    { url: 'https://klexikon.zum.de/wiki/Internet', label: 'Internet', source: 'Klexikon', audience: 'kinder', checkedAt: '2026-12-12' },
    { url: 'https://de.wikipedia.org/wiki/Rechnernetz', label: 'Rechnernetz', source: 'Wikipedia', audience: 'jugendliche', checkedAt: '2026-12-12' },
  ],
  handbook: ['rechner-server'],
  terms: [
    {
      id: 'server',
      title: 'Server',
      keywords: ['Server', 'Rechenzentrum', 'Spielserver'],
      text: 'Ein Server ist ein Rechner oder ein Programm, das auf Anfragen anderer Geräte antwortet. Das englische Wort „to serve“ heißt „bedienen“. In einem Online-Spiel ist er die Spielleitung: Er kennt die Regeln, nimmt Züge an und sagt allen, wie es steht. Anders als am Brettspieltisch betreut er sehr viele Runden gleichzeitig. Auch Webseiten, Mails und Videos kommen von Servern. Viele stehen in großen Hallen, den Rechenzentren. Fällt der Server aus, kann niemand mitspielen, auch wenn das eigene Gerät in Ordnung ist.',
    },
    {
      id: 'client',
      title: 'Client',
      keywords: ['Client', 'eigenes Gerät'],
      text: 'Das Gegenstück zum Server heißt Client, gesprochen „Klei-ent“. Gemeint ist das Programm auf deinem Gerät, etwa ein Spiel, eine App oder der Browser. Der Client zeichnet das Bild, spielt Töne ab und merkt, welche Tasten du drückst. Dann schickt er dem Server eine Nachricht und wartet auf Antwort. Er läuft bei dir zu Hause, und dort kann man ihn verändern. Darum verlässt sich ein gut gebauter Server nie allein auf das, was ein Client behauptet.',
    },
    {
      id: 'lag',
      title: 'Lag',
      keywords: ['Lag', 'laggen', 'Verzögerung', 'ruckeln'],
      text: 'Lag ist Englisch und heißt „Verzögerung“, gesprochen „Läg“. Jede Nachricht zwischen deinem Gerät und dem Server braucht Zeit. Meist sind das nur Millisekunden. Ist das WLAN schwach oder das Netz voll, dauert es länger. Dann ruckelt das Spiel, oder dein Treffer zählt zu spät. Manchmal kommen viele Züge auf einmal an. Von außen sieht das aus, als hätte jemand getrickst. Es ist aber nur spät, nicht gelogen. Eine gute Prüfung wirft deshalb niemanden hinaus, bloß weil die Verbindung hakt.',
    },
    {
      id: 'moeglich',
      title: 'Prüfen, ob etwas möglich ist',
      keywords: ['Plausibilität', 'Plausibilitätsprüfung', 'möglich', 'Obergrenze', 'Anti-Cheat'],
      text: 'Kann das überhaupt sein? So eine Prüfung heißt in der Informatik Plausibilitätsprüfung. Der Server vergleicht eine Angabe mit dem, was die Regeln erlauben. Die einfachste Form ist eine Obergrenze. Sie ist schnell, aber grob: Liegt sie zu niedrig, trifft sie Ehrliche. Liegt sie zu hoch, rutscht Falsches durch. Genauer wird es, wenn der Server jeden Schritt selbst nachspielt. Solche Prüfungen stecken auch in Formularen: Ein Geburtstag am 31. Februar wird abgelehnt, denn den Tag gibt es nicht.',
    },
  ],
};
