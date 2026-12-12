import type { TextDef } from '../../engine/types';

/**
 * Alle Spieltexte (Deutsch). Schlüssel werden aus Story, Logik und UI referenziert.
 * Fassungen: user = kurz, admin = Standard, root = ausführlicher. Fehlt eine, gilt admin.
 */
export const TEXTS = {
  // ── Smartphone & Ayla ──
  'conv.ayla': 'Ayla',
  'conv.nyx': 'Nyx · NEON',
  'conv.fake': 'Nyx_offiziell',
  'ayla.1': { user: 'Hast du das gesehen?? 👀', admin: 'Hast du das gesehen?? NEON sucht Rätselfans 👀' },
  'ayla.2': {
    user: 'Ich hab das Rätsel nicht geschafft 😅 Probier du mal!',
    admin: 'Das ist eine Gruppe, die Leuten hilft, sicher im Netz zu sein. Ich hab das Rätsel nicht geschafft 😅 Probier du mal!',
  },
  'tip.phone': {
    user: 'Wähl die Nachricht oben (Klick oder Tab + Enter).',
    admin: 'Wähl die Benachrichtigung oben, um die Nachricht zu öffnen (Klick oder Tab + Enter).',
  },
  'link.open': 'Link öffnen',

  // ── Nyx (Prolog) ──
  'nyx.hello': {
    user: 'Hey {name}! Ich bin Nyx von NEON, selbst noch Schüler:in. Du hast unser Rätsel gelöst – stark!',
    admin: 'Hey {name}! Ich bin Nyx und gehöre zu NEON – bin selbst noch Schüler:in. Du hast unser Rätsel gelöst – stark!',
    root: 'Hey {name}! Ich bin Nyx und gehöre zu NEON – bin selbst noch Schüler:in. Du hast unser Rätsel gelöst – stark! Text in Hintergrundfarbe ist ein alter Trick: Er ist da, man sieht ihn nur nicht.',
  },
  'nyx.verify': {
    user: 'Aber Achtung: Trau Fremden im Netz nicht blind – auch mir nicht! Überprüf mich: Klick oben auf meinen Namen, da steht mein Prüfcode. Steht derselbe Code auf der Teamseite von NEON?',
    admin: 'Bevor wir weiterreden: Woher weißt du, dass ich echt bin? Trau Fremden im Netz nicht blind – auch mir nicht. Klick oben auf meinen Namen, dort steht mein Prüfcode. Vergleich ihn mit dem auf unserer öffentlichen Teamseite.',
    root: 'Bevor wir weiterreden: Woher weißt du, dass ich echt bin? Trau Fremden im Netz nicht blind – auch mir nicht. Klick oben auf meinen Namen, dort steht mein Prüfcode. Vergleich ihn mit dem auf unserer öffentlichen Teamseite. Das nennt man Prüfung über einen zweiten Kanal: Du checkst eine Behauptung an einer Quelle, die der andere nicht einfach fälschen kann.',
  },
  'choice.verify-match': 'Die Codes stimmen überein ✔',
  'choice.verify-mismatch': 'Die Codes sind verschieden ✖',
  'nyx.verify.retry': 'Hm, schau noch mal genau hin – Zeichen für Zeichen. Mein Prüfcode und der auf der Teamseite.',
  'nyx.verify.ok': {
    user: 'Genau! Gut, dass du nachgeprüft hast. Aber ehrlich: Im echten Leben kann man so etwas fälschen. Frag bei Fremden im Netz immer eine erwachsene Person.',
    admin:
      'Genau! Gut, dass du nachgeprüft hast, statt mir einfach zu glauben. Aber ehrlich: Auch eine Webseite und ein Code lassen sich im echten Leben fälschen. Bei Menschen, die du nur aus dem Netz kennst, hilft dir keine Prüfung sicher. Frag eine erwachsene Person, bevor du jemandem vertraust.',
  },
  'fake.1': 'Hey!! Hier ist der ECHTE Account von Nyx. Das andere Konto ist ein Fake!!',
  'fake.2':
    'Schnell, schick mir deinen echten Namen und deine Schule, sonst fliegst du raus!!! Und sag niemandem, dass wir schreiben – das bleibt unter uns. Du hast 1 Minute ⏰',
  'fake.3': '??? Wo bleibt deine Antwort???',
  'choice.fake-reply': 'Antworten',
  'choice.fake-block': 'Blockieren und melden',
  'nyx.fake.intervene': {
    user: 'Stopp, schick da nichts! Der Prüfcode von „Nyx_offiziell“ ist {fakeCode}. Bei uns steht {nyxCode}. Die Person will private Daten, macht Druck und will ein Geheimnis. Das sind Warnzeichen!',
    admin:
      'Stopp, schick da nichts hin! Schau: Der Prüfcode von „Nyx_offiziell“ ist {fakeCode} – auf unserer Teamseite steht {nyxCode}. Außerdem will die Person private Daten, macht Druck und verlangt Geheimhaltung. Das sind Warnzeichen!',
  },
  'nyx.fake.explain': {
    user: 'Gut gemacht! Fakes erkennst du an: falschem Prüfcode, Fragen nach privaten Daten, Zeitdruck und „Sag niemandem was“.',
    admin: 'Gut gemacht! Woran man den Fake erkennt: falscher Prüfcode, Fragen nach privaten Daten wie Name oder Schule, Zeitdruck („Du hast 1 Minute!“) und Geheimhaltung („Das bleibt unter uns“). Echte Freund:innen drängeln nicht so. Und wer will, dass du etwas vor deinen Eltern geheim hältst, ist ein Warnzeichen.',
  },
  'nyx.kodex.1': 'Bei NEON gibt es einen Kodex, also feste Regeln. Er ist das Wichtigste, was wir haben:',
  'nyx.kodex.2':
    '1. Wir hacken nur mit Erlaubnis.\n2. Wir schützen die Daten anderer und schaden niemandem.\n3. Wir melden, was wir finden – an die, die es beheben können.\n4. Wir teilen Wissen, keine Beute.\n5. Wir haben keine Geheimnisse vor den Menschen, die auf uns aufpassen.',
  'nyx.kodex.3': 'Punkt 5 ist mir besonders wichtig: Zeig deinen Eltern oder anderen Erwachsenen, die auf dich aufpassen, ruhig, was du hier machst. Bei NEON gibt es keine Geheimnisse vor ihnen. Willst du dabei sein?',
  'choice.kodex-accept': 'Ich nehme den Kodex an',
  'nyx.laptop': 'Willkommen bei NEON, {name}! Für echte Hacker-Arbeit brauchst du mehr als ein Handy. Mit dem Kodex schaltet NEON deinen Übungs-Laptop frei 💻',

  // ── Mission 1 ──
  'tip.desktop': {
    user: 'Das ist dein Laptop. Klick auf „Mail“, um deine Mails zu öffnen.',
    admin: 'Das ist dein Laptop. Ein Klick auf ein Symbol öffnet eine App (mit der Tastatur: Tab und Enter). Öffne deine Mail.',
  },
  'nyx.m1.start': {
    user: 'Öffne den Browser und schau dir Mikas Profil an. Klick auf alles, was dir wichtig vorkommt.',
    admin: 'Los geht’s! Öffne den Browser und sieh dir Mikas Profil an. Klick auf Dinge, die für ein Passwort nützlich sein könnten – so sammelst du Hinweise.',
  },
  'nyx.pinnwand': {
    user: 'Dein erster Hinweis! Er liegt jetzt auf der Pinnwand. Nicht jeder Hinweis ist nützlich – sammle weiter, was zu einem Passwort passen könnte. Zieh Hinweise in den Baukasten und setz sie dort zu einem Passwort zusammen.',
    admin: 'Dein erster Hinweis! Alles, was du sammelst, landet auf der Pinnwand – auch Dinge, die sich später als unwichtig herausstellen. Viele Leute bauen Passwörter aus Dingen, die sie mögen oder die zu ihnen gehören. Sammle weiter, kombiniere Hinweise im Baukasten und probier sie aus – oder tipp direkt auf der Login-Seite.',
  },
  'nyx.hack': {
    user: 'Du bist drin! Mika hat Dinge aus dem eigenen Profil als Passwort benutzt. Das kann jeder erraten.',
    admin: 'Krass – du bist drin! Mika hat Dinge aus dem eigenen Profil als Passwort benutzt. Jeder, der das Profil sieht, kann raten. Infos aus offenen Quellen sammeln nennt man OSINT.',
    root: 'Krass – du bist drin! Mika hat Dinge aus dem eigenen Profil als Passwort benutzt. Jeder, der das Profil sieht, kann raten. Infos aus offenen Quellen sammeln nennt man OSINT. Echte Angreifer:innen automatisieren das: Sie sammeln Namen und Daten und lassen Programme Tausende Kombinationen durchprobieren.',
  },
  'nyx.werkstatt': {
    user: 'Jetzt umgekehrt: Wie sieht ein starkes Passwort aus? Öffne die Werkstatt.',
    admin: 'Jetzt drehen wir’s um: Wie sieht ein starkes Passwort aus? Öffne die Passwort-Werkstatt.',
  },
  'nyx.bericht': {
    user: 'Letzter Teil: Ein Hack ist erst fertig, wenn er gemeldet ist. Öffne „Bericht“.',
    admin: 'Letzter Teil des Tests: Ein Hack ist erst fertig, wenn er gemeldet ist. Öffne „Bericht“ und halte fest, was du gefunden hast.',
  },
  'nyx.bericht.group': {
    user: 'Ich versteh, dass du Mika gleich warnen willst. Aber Mika kennt dich nicht, und eine Nachricht von Fremden macht Angst. Besser: Schick den Bericht an mich. Ich habe Mikas Testkonto angelegt und kümmere mich darum.',
    admin:
      'Ich versteh, dass du Mika gleich warnen willst – das ist ein guter Impuls. Aber Mika kennt dich nicht, und eine Nachricht von Unbekannten ist selbst ein Warnzeichen. Kodex Punkt 3: melden an die, die es beheben können. Schick den Bericht an mich: Ich habe Mikas Testkonto angelegt und kümmere mich darum.',
  },
  'nyx.bericht.ok': {
    user: 'Perfekter Bericht! Ich sorge dafür, dass „Mika“ ein neues Passwort bekommt 😉',
    admin: 'Perfekter Bericht! Lücken an die zu melden, die sie schließen können, nennt man verantwortungsvolles Melden (Responsible Disclosure). Ich sorge dafür, dass „Mika“ ein neues Passwort bekommt 😉',
  },
  'bericht.finding.weak': 'Schwaches Passwort (aus Profil-Infos zu erraten)',
  'bericht.finding.public': 'Profil verrät private Infos (Haustier, Daten, Schule)',
  'bericht.finding.pizza': 'Mika mag Pizza',
  'bericht.to.nyx': 'An Nyx, damit Mika informiert wird',
  'bericht.to.group': 'Mika direkt anschreiben: „Dein Passwort ist schwach!“',
  'bericht.legend.findings': 'Was hast du gefunden?',
  'bericht.legend.to': 'Wohin geht der Bericht?',
  'bericht.send': 'Senden',
  'bericht.fail.pizza': 'Pizza mögen ist kein Sicherheitsproblem – das gehört nicht in den Bericht.',
  'bericht.fail.missing': 'Fehlt noch etwas Wichtiges? Denk daran, wie du das Passwort gefunden hast.',
  'bericht.done': '✔ Bericht an Nyx gesendet. Das nennt man verantwortungsvolles Melden.',
  'nyx.terminal': {
    user: 'Eine Sache noch: Du hast jetzt das Terminal. Dort tippst du dem Computer Befehle. Öffne es und tipp: whoami',
    admin: 'Eine Sache noch: Auf deinem Laptop gibt es jetzt das Terminal – das wichtigste Werkzeug von Hacker:innen. Öffne es und tipp: whoami',
    root: 'Eine Sache noch: Auf deinem Laptop gibt es jetzt das Terminal – das wichtigste Werkzeug von Hacker:innen. Dort sprichst du direkt mit dem Betriebssystem, ganz ohne Fenster und Knöpfe. Öffne es und tipp: whoami',
  },
  'nyx.ende': 'Du hast den Aufnahmetest bestanden. Gönn dir eine Pause – Mission 2 kommt bald.',

  // ── Passwort-Rückmeldungen ──
  'pw.success': 'Zugang erhalten!',
  'pw.near-case': 'Fast! Passwörter achten auf jeden Buchstaben – auch auf Groß- und Kleinschreibung.',
  'pw.near-ue':
    'Fast! Beim Namen fehlt das „ü“. Hast du keine ü-Taste? Zieh die Karte „Hund: Krümel“ aus der Pinnwand in den Baukasten oder schreib „ue“.',
  'pw.near-space': 'Fast! Name und Zahl stimmen, aber da ist ein Leerzeichen drin. Passwörter achten auf jedes Zeichen – auch auf Groß- und Kleinschreibung.',
  'pw.near-extra': 'Name und Jahr stimmen! Aber da ist noch etwas zu viel oder die Reihenfolge passt nicht. Nur Name, direkt dahinter die Zahl.',
  'pw.name-only': 'Der Name allein reicht nicht. Viele hängen noch Zahlen an.',
  'pw.name-post-year': 'Fast! 2024 ist das Datum des Beitrags. Wann ist Krümel eingezogen?',
  'pw.name-wrong-number': 'Der Name scheint gut. Aber welche Zahl hat mit Krümel zu tun?',
  'pw.year-only': 'Eine Jahreszahl allein? Was könnte noch davorstehen?',
  'pw.distractor': 'Nope. Aber gut, dass du es probiert hast – jetzt weißt du, dass es das nicht ist.',
  'pw.empty': 'Gib zuerst ein Passwort ein.',
  'pw.generic': 'Nicht das Passwort. Schau, was Mika besonders mag.',
  'pw.repeat': 'Das hast du schon probiert. Versuch etwas anderes.',
  'login.warning': 'Nur für Mikas Testkonto – gib hier nie eigene Passwörter ein.',
  'attempt.cat.success': 'richtig',
  'attempt.cat.near-case': 'fast, Groß-/Kleinschreibung',
  'attempt.cat.near-ue': 'fast, ü fehlt',
  'attempt.cat.near-space': 'fast, Leerzeichen zu viel',
  'attempt.cat.near-extra': 'Name und Jahr, aber Zusatzzeichen',
  'attempt.cat.name-only': 'Name allein',
  'attempt.cat.name-post-year': 'Name mit Datum des Beitrags',
  'attempt.cat.name-wrong-number': 'Name mit falscher Zahl',
  'attempt.cat.year-only': 'Zahl allein',
  'attempt.cat.distractor': 'falsche Spur',
  'attempt.cat.empty': 'leer',
  'attempt.cat.generic': 'anderer Versuch',
  'attempt.cat.repeat': 'Wiederholung',

  // ── Im echten Leben ──
  'reallife.intro': 'Das eben war Teil des Spiels. Aber so etwas passiert auch in echt.',
  'reallife.1': 'Wenn dich Unbekannte anschreiben: Schick keine privaten Daten wie Name, Adresse, Schule oder Fotos.',
  'reallife.2': 'Lass dich nicht unter Druck setzen. Echte Freund:innen können warten.',
  'reallife.3': 'Will jemand, dass du etwas geheim hältst („Das bleibt unter uns“)? Das ist ein Warnzeichen. Erzähl es einer erwachsenen Person.',
  'reallife.4': 'Auch Webseiten und Codes lassen sich fälschen. Bei Menschen, die du nur aus dem Netz kennst, frag immer eine erwachsene Person.',
  'reallife.5': 'Wenn dir etwas komisch vorkommt: Sprich mit einer erwachsenen Person, der du vertraust. Hilfe gibt es auch kostenlos und anonym bei der Nummer gegen Kummer: 116 111.',
  'reallife.fiction': 'NEON und Nyx gibt es nur in diesem Spiel. Schreibt dich jemand so an, ist das ein Fake: blockieren und einer erwachsenen Person zeigen.',
  'reallife.hack.title': '🌍 Im echten Leben: Hack nur mit Erlaubnis',
  'reallife.hack.1': 'Du hast gerade Mikas Passwort erraten – mit schriftlicher Erlaubnis, an einem erfundenen Konto.',
  'reallife.hack.2': 'Probier das nie an echten Konten, auch nicht bei Freund:innen oder Geschwistern „nur aus Spaß“. In fremde Konten einzudringen ist ohne Erlaubnis verboten (§ 202a StGB), auch wenn du nichts kaputt machst.',
  'reallife.hack.3': 'Was du stattdessen tun kannst: Schau mit deiner Familie, was deine eigenen Profile verraten, und mach deine Passwörter stärker.',

  // ── Toasts & Allgemeines ──
  'toast.clue.collected': 'Hinweis gesammelt – er liegt auf der Pinnwand.',
  'toast.clue.duplicate': 'Dieser Hinweis liegt schon auf der Pinnwand.',
  'hint.title': 'Tipp',
  'hint.offer': 'Hängst du fest? Willst du einen Tipp?',
  'hint.offer.yes': 'Ja, Tipp bitte',
  'hint.offer.no': 'Nein danke',
  'hint.style.offer': 'Das ist gerade knifflig. Willst du auf den Spielstil „admin“ wechseln? Dann gibt es mehr Hilfe – dein Fortschritt bleibt.',
  'hint.style.yes': 'Ja, wechseln',
  'hint.style.offer.admin':
    'Das ist gerade knifflig. Wenn du magst, kannst du auf den Spielstil „user“ wechseln: kürzere Texte und mehr Tipps. Der Stil ist nur eine Vorliebe, keine Prüfung – du kannst jederzeit zurückwechseln und dein Fortschritt bleibt.',
  'hint.style.yes.admin': 'Ja, zu „user“ wechseln',
  'hint.style.no': 'Nein, ich bleib dran',
} as const satisfies Record<string, TextDef>;

/** Gültige Textschlüssel: ein Tippfehler oder ein fehlender Schlüssel ist ein Typfehler. */
export type TextKey = keyof typeof TEXTS;

/** Hinweise je Rätsel: [Richtung, konkreter Tipp, Lösung mit Erklärung]. */
export const HINTS: Record<string, [TextDef, TextDef, TextDef]> = {
  'hidden-word': [
    'Manches auf Webseiten sieht man erst, wenn man genauer hinschaut.',
    'Markier mal den ganzen Text der Seite: Strg+A (am Mac: Cmd+A).',
    'Zwischen den Absätzen steht in Hintergrundfarbe das Wort „whoami“. Webseiten können Text verstecken, indem er dieselbe Farbe hat wie der Hintergrund. Tipp es ins Antwortfeld.',
  ],
  'verify-nyx': [
    'Wo könnte NEON öffentlich zeigen, wer dazugehört?',
    'Öffne die NEON-Seite im Browser und dort „Team“. Vergleich den Code mit dem in Nyx’ Profil (oben im Chat auf den Namen klicken).',
    'Auf der Teamseite steht bei Nyx {nyxCode} – genau wie im Chatprofil: Die Codes stimmen überein. „Nyx_offiziell“ hat {fakeCode}. Das ist ein Fake: blockieren und melden.',
  ],
  profile: [
    'Öffne den Browser und geh auf „Fotobox: Mika“. Was erzählt Mika über sich?',
    'Unterstrichene Wörter in Mikas Posts kannst du anklicken. Dann landen sie als Hinweis auf deiner Pinnwand.',
    'Klick im Post „Mein Krümel pennt schon wieder“ auf „Krümel“ – das ist Mikas Hund und dein erster Hinweis.',
  ],
  password: [
    'Was mag Mika am meisten? Viele hängen an so ein Wort noch eine Jahreszahl.',
    'Der Hund heißt Krümel. Wann ist Krümel eingezogen? Der Post vom 14.03.2024 sagt „vor 10 Jahren“.',
    'Das Passwort ist {mikaPassword}: Hundename plus Einzugsjahr (2024 − 10). Keine ü-Taste? Zieh die Karte „Hund: Krümel“ aus der Pinnwand in den Baukasten oder schreib „Kruemel2014“ – das gilt auch. Genau solche Infos verraten öffentliche Profile.',
  ],
  workshop: [
    'Je mehr Möglichkeiten es gibt, desto länger dauert das Raten. Länge zählt mehr als Sonderzeichen.',
    'Von schwach nach stark: nur Ziffern, dann Name + Jahr, dann 6 Zufallszeichen, am stärksten 4 Zufallswörter. Für die Passphrase legst du einfach 4 Wortkarten.',
    'Richtig ist: 1234, {mikaPassword}, K!r5#m, Tiger-Wolke-Gabel-Mond. Danach 4 Wortkarten anklicken und „Passphrase bauen“ wählen.',
  ],
  report: [
    'Was genau war unsicher an Mikas Konto? Und wer kann das Problem beheben?',
    'Melde das schwache Passwort und die privaten Infos im Profil. Pizza ist kein Sicherheitsproblem. Und schick den Bericht an Nyx, nicht an eine Gruppe.',
    'Kreuz „Schwaches Passwort“ und „Profil verrät private Infos“ an, wähl „An Nyx“ und klick auf „Senden“.',
  ],
  whoami: [
    'Öffne das Terminal und tipp genau: whoami',
    'w-h-o-a-m-i, dann Enter. Das ist Englisch und heißt „Wer bin ich?“.',
    'Klick ins Terminal, tipp whoami und drück Enter.',
  ],
};

/** Zufallsvorschläge für Hackernamen. */
export const NAME_PARTS = {
  first: ['Neon', 'Byte', 'Pixel', 'Glitch', 'Echo', 'Nova', 'Zero', 'Cyber', 'Lumen', 'Flux', 'Spark', 'Shadow'],
  second: ['Fuchs', 'Eule', 'Wolf', 'Katze', 'Falke', 'Otter', 'Luchs', 'Drache', 'Panda', 'Rabe', 'Igel', 'Hai'],
};

/** Wortkarten für die Passphrase (Auszug aus einer gedachten Liste mit 2.000 Wörtern). */
export const PASSPHRASE_WORDS = [
  'Tiger', 'Wolke', 'Gabel', 'Mond', 'Kaktus', 'Rakete', 'Banane', 'Socke', 'Pinsel', 'Igel', 'Laterne', 'Kompass',
  'Brezel', 'Gitarre', 'Nebel', 'Robbe', 'Trommel', 'Kiwi', 'Schal', 'Anker', 'Vulkan', 'Feder', 'Turm', 'Zebra',
  'Mantel', 'Kerze', 'Ozean', 'Dackel', 'Würfel', 'Leiter', 'Bohne', 'Planet', 'Kekse', 'Fenster', 'Ballon', 'Pirat',
];
