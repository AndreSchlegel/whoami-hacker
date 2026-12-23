import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Feeds und Empfehlungen“ (add-mission-5-endlosschleife D14). Vereinfacht, ohne echte App-Namen. */
export const feedsEmpfehlungen: EncyclopediaArticle = {
  id: 'feeds-empfehlungen',
  title: 'Feeds und Empfehlungen',
  block: 'netz',
  keywords: ['Feed', 'Social Media', 'Video-App', 'Startseite', 'Werbung', 'Signale'],
  core: 'Ein Feed ist sortiert: Eine Rechenregel entscheidet, welche Beiträge du zuerst siehst.',
  short:
    'Ein Feed ist eine Liste von Beiträgen, die eine App für dich zusammenstellt. Die Reihenfolge ist kein Zufall.\n\nDie App sammelt Signale: Wo bleibst du hängen? Was likst du? Wem folgst du?\n\nAus diesen Signalen berechnet sie Punkte für jeden Beitrag. Oben steht, was die meisten Punkte hat.\n\nSchaust du etwas länger an, zeigt der Feed mehr davon. Davon schaust du dann wieder mehr an. So kann ein Feed immer enger werden.\n\nViele Apps sind kostenlos und verdienen mit Werbung. Je länger Leute bleiben, desto mehr Werbung sehen sie.\n\nDas alles ist hier vereinfacht. Echte Feeds nutzen viel mehr Signale.',
  deep:
    'Dass ein Ergebnis die nächste Berechnung beeinflusst, heißt Rückkopplung. Der Feed zeigt etwas, du reagierst, und deine Reaktion wird zum neuen Signal. Das ist nicht immer schlecht: So findest du auch Musik, Sport oder Bastelideen, die zu dir passen. Es wird ein Problem, wenn nur noch zählt, was Leute lange festhält. Aufregende oder wütende Beiträge schaffen das oft besser als ruhige.\n\nWie ein Feed sortiert, entscheidet die Firma. Sie legt fest, welches Signal wie viel zählt. Auch das Drumherum ist gebaut: ob es ein Ende gibt, ob Videos von selbst starten und wie oft sich das Handy meldet. Solche Bauteile können das Aufhören schwer machen. Das liegt dann nicht an den Menschen, die die App nutzen.\n\nIn der EU gibt es dafür Regeln. Sehr große Plattformen müssen zu jedem Empfehlungssystem mindestens eine Möglichkeit anbieten, die ohne ein Profil von dir auskommt. Das steht im Gesetz über digitale Dienste, Artikel 38.',
  realLife: [
    'Frag dich bei jeder App: Womit verdient sie Geld? Was macht mir das Aufhören schwer?',
    'Schau in den Einstellungen nach einem Feed, der nicht personalisiert ist.',
    'Tipp auf „Nicht interessiert“, wenn du etwas nicht mehr sehen willst.',
    'Findest du eine Einstellung nicht, such sie mit jemandem zusammen.',
  ],
  links: [
    { url: 'https://klexikon.zum.de/wiki/Soziale_Medien', label: 'Soziale Medien', source: 'Klexikon', audience: 'kinder', checkedAt: '2026-12-22' },
    { url: 'https://de.wikipedia.org/wiki/Empfehlungsdienst', label: 'Empfehlungsdienst', source: 'Wikipedia', audience: 'erwachsene', checkedAt: '2026-12-22' },
  ],
  handbook: ['feed-sortiert', 'feed-einstellen'],
  terms: [
    {
      id: 'algorithmus',
      title: 'Algorithmus',
      keywords: ['Algorithmus', 'Rechenregel', 'Sortieren'],
      text: 'Ein Algorithmus ist eine genaue Anleitung in einzelnen Schritten. Ein Kochrezept ist so ähnlich. Computer arbeiten solche Anleitungen sehr schnell ab. Beim Feed heißt die Anleitung vereinfacht: Sammle Signale, rechne Punkte aus, sortiere nach Punkten. Ein Algorithmus denkt nicht und will nichts. Menschen haben ihn geschrieben und entschieden, was zählt. Echte Feeds lernen viele Gewichte aus Daten, das Ziel legen aber Menschen fest. Wer sagt „Das war der Algorithmus“, meint also eine Regel, die sich jemand ausgedacht hat.',
    },
    {
      id: 'empfehlung',
      title: 'Empfehlung',
      keywords: ['Empfehlung', 'Vorschläge', 'personalisiert', 'Profil'],
      text: 'Eine Empfehlung ist ein Vorschlag der App: ein Video, ein Lied, ein Konto. Die App vergleicht dafür, was du bisher angesehen hast, mit dem Verhalten vieler anderer. Sie rät dann, was du als Nächstes anschauen würdest. Heißt eine Empfehlung „personalisiert“, steckt ein Profil von dir dahinter. Manchmal liegt sie richtig, manchmal daneben. Oft steht kein Hinweis dabei, warum gerade dieser Vorschlag kommt.',
    },
    {
      id: 'endloses-scrollen',
      title: 'Endloses Scrollen',
      keywords: ['endlos', 'Infinite Scroll', 'Scrollen'],
      text: 'Früher hatten Webseiten ein Ende, oder man musste auf „Weiter“ klicken. Beim endlosen Scrollen lädt die Seite von allein nach, bevor du unten ankommst. Das ist bequem. Es fehlt aber die Stelle, an der man kurz überlegt: Will ich noch mehr? In Büchern sind solche Stellen die Kapitel. Manche Apps zeigen wieder einen Hinweis wie „Du hast alles gesehen“. Du kannst dir auch selbst ein Ende setzen.',
    },
    {
      id: 'automatisches-abspielen',
      title: 'Automatisches Abspielen',
      keywords: ['Autoplay', 'automatisch', 'von selbst'],
      text: 'Beim automatischen Abspielen startet nach einem Video gleich das nächste. Du musst nichts antippen. Das passt, wenn du ein ganzes Album hören willst. Bei kurzen Videos vergeht so aber schnell mehr Zeit als geplant, weil du nie neu wählst. In vielen Apps gibt es dafür einen Schalter, oft „Autoplay“ genannt. Ist er aus, entscheidest du nach jedem Video selbst, ob du noch eins sehen möchtest.',
    },
    {
      id: 'serie',
      title: 'Serie',
      keywords: ['Streak', 'Flammen', 'jeden Tag'],
      text: 'Eine Serie zählt, wie viele Tage hintereinander du eine App öffnest. Englisch heißt sie „Streak“. Oft gehören Flammen oder Zahlen dazu. Das kann Spaß machen und beim Üben helfen, zum Beispiel bei Vokabeln. Es kann aber auch Druck machen. Dann öffnet man die App nur, damit die Zahl nicht auf null fällt. Ein einfacher Test: Würdest du heute auch ohne Serie kommen? Wenn nicht, darf sie reißen.',
    },
  ],
};
