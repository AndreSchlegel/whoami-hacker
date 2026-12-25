import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Programmieren“ (add-mission-9-der-cheat). Bausteine statt einer bestimmten Sprache, ohne Werkzeugnamen. */
export const programmieren: EncyclopediaArticle = {
  id: 'programmieren',
  title: 'Programmieren',
  block: 'system',
  keywords: ['Code', 'coden', 'Programmiersprache', 'Spiele bauen', 'Bug', 'Skript'],
  core: 'Wer programmiert, schreibt einem Computer Schritt für Schritt auf, was er tun soll.',
  short:
    'Ein Programm ist eine Liste von Anweisungen. Der Computer macht genau, was dort steht. Er rät nicht und denkt nicht mit.\n\nAus wenigen Bausteinen lässt sich viel bauen.\n\nEine Variable merkt sich einen Wert. Eine Bedingung entscheidet, wann etwas passiert. Eine Schleife wiederholt etwas.\n\nAuch ein Spiel ist so gebaut. Wie hoch springt die Figur? Das ist eine Zahl.\n\nWas passiert bei einem Treffer? Das ist eine Regel.\n\nÄnderst du die Zahl oder die Regel, ändert sich das Spiel. So fangen viele an: ausprobieren, zuschauen, verbessern.',
  deep:
    'Programme schreibt man in einer Programmiersprache. Manche Sprachen bestehen aus kurzen Wörtern und Zeichen, andere aus bunten Blöcken, die man zusammensteckt. Die Ideen dahinter sind dieselben. Wer sie in einer Sprache verstanden hat, findet sich in der nächsten schneller zurecht.\n\nSteht im Programm Unsinn, macht der Computer Unsinn. Fehler gehören dazu. Sie heißen Bugs, das ist Englisch für „Käfer“. Selbst Profis verbringen viel Zeit damit, sie zu suchen. Dabei hilft Testen: Man probiert nicht nur, ob alles klappt, sondern auch, was bei seltsamen Eingaben passiert. Was, wenn jemand minus drei Punkte einträgt?\n\nProgrammieren ist selten Einzelarbeit. Meist bauen mehrere Menschen zusammen, lesen gegenseitig ihren Code und sprechen ab, wer was ändern darf.',
  realLife: [
    'Such nach „Programmieren mit Blöcken“ oder frag in Schule, Bücherei oder Jugendtreff nach einem Kurs.',
    'Fang klein an: Nimm ein fertiges Beispiel, ändere eine Zahl und schau, was passiert.',
    'Hängst du fest? Erklär das Problem laut, zur Not einem Kuscheltier. Das machen auch Profis, und es hilft erstaunlich oft.',
    'Ändere nur Programme, die dir gehören oder bei denen es ausdrücklich erlaubt ist.',
  ],
  // Nur Adressen, die schon in anderen Artikeln geprüft sind.
  links: [
    { url: 'https://klexikon.zum.de/wiki/Software', label: 'Software', source: 'Klexikon', audience: 'kinder', checkedAt: '2026-12-12' },
    { url: 'https://klexikon.zum.de/wiki/Computer', label: 'Computer', source: 'Klexikon', audience: 'kinder', checkedAt: '2026-12-12' },
  ],
  handbook: ['eigenes-spiel'],
  terms: [
    {
      id: 'variable',
      title: 'Variable',
      keywords: ['Variable', 'Variablen', 'Wert'],
      text: 'Eine Variable ist wie ein Zettel mit einem Namen. Darauf steht ein Wert, zum Beispiel leben = 3. Trifft dich ein Gegner, streicht das Programm die 3 durch und schreibt eine 2 hin. Der Name bleibt, der alte Wert ist weg. Das Zeichen = bedeutet hier also nicht „ist gleich“, sondern „schreib das auf den Zettel“. Variablen merken sich Zahlen, aber auch Wörter oder einfach Ja und Nein. Gute Namen helfen beim Lesen: Unter punkte können sich alle etwas vorstellen, unter x7 niemand.',
    },
    {
      id: 'bedingung',
      title: 'Bedingung',
      keywords: ['Bedingung', 'wenn dann', 'if'],
      text: 'Eine Bedingung ist eine Frage, auf die es nur Ja oder Nein gibt. Davon hängt ab, was als Nächstes passiert. Oft steht es so da: Wenn die Figur einen Stern berührt, dann gibt es einen Punkt. Der Computer prüft das jedes Mal neu und hält sich stur daran. Im Alltag machst du es genauso: Wenn es regnet, nimmst du eine Jacke mit. Vergisst man einen Fall, wird es lustig. Dann läuft eine Figur zum Beispiel mitten durch die Wand.',
    },
    {
      id: 'schleife',
      title: 'Schleife',
      keywords: ['Schleife', 'wiederholen', 'Loop'],
      text: 'Eine Schleife wiederholt Anweisungen. So muss niemand hundertmal dasselbe aufschreiben. Manche Schleifen zählen mit: Mach das zehnmal. Andere laufen, solange etwas gilt: Geh weiter, solange der Weg frei ist. In fast jedem Spiel steckt eine große Schleife. Sie liest deine Tasten, bewegt die Figuren, zeichnet das Bild und fängt von vorn an, viele Male in der Sekunde. Fehlt das Ende, hört eine Schleife nie auf. Das heißt Endlosschleife, und oft hängt dann das ganze Programm.',
    },
  ],
};
