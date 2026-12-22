import type { HintSteps, TextDef } from '../../../engine/types';

/** Texte: Mission 1 „Der Test“. */
export const M1_TEXTS = {
  // ── Mission 1 ──
  'tip.desktop': {
    user: 'Das ist dein Laptop. Klick auf „Mail“, um deine Mails zu öffnen.',
    admin: 'Das ist dein Laptop. Ein Klick auf ein Symbol öffnet eine App (mit der Tastatur: Tab und Enter). Öffne deine Mail.',
  },
  'nyx.m1.start': {
    user: 'Öffne den Browser und schau dir Friedrichs Profil an. Klick auf alles, was dir wichtig vorkommt.',
    admin: 'Los geht’s! Öffne den Browser und sieh dir Friedrichs Profil an. Klick auf Dinge, die für ein Passwort nützlich sein könnten – so sammelst du Hinweise.',
  },
  'nyx.pinnwand': {
    user: 'Dein erster Hinweis! Er liegt jetzt auf der Pinnwand. Nicht jeder Hinweis ist nützlich. Sammle weiter und setz Hinweise im Baukasten zusammen.',
    admin: 'Dein erster Hinweis! Alles, was du sammelst, landet auf der Pinnwand, auch Unwichtiges. Kombiniere Hinweise im Baukasten und probier sie aus, oder tipp direkt auf der Login-Seite.',
  },
  'nyx.hack': {
    user: 'Du bist drin! Friedrich hat Dinge aus dem eigenen Profil als Passwort benutzt. Das kann jeder erraten.',
    admin: 'Krass – du bist drin! Friedrich hat Dinge aus dem eigenen Profil als Passwort benutzt. Jeder, der das Profil sieht, kann raten. Infos aus offenen Quellen sammeln nennt man [[osint|OSINT]].',
    root: 'Krass – du bist drin! Friedrich hat Dinge aus dem eigenen Profil als Passwort benutzt. Jeder, der das Profil sieht, kann raten. Infos aus offenen Quellen sammeln nennt man [[osint|OSINT]]. Echte Angreifer:innen automatisieren das: Sie sammeln Namen und Daten und lassen Programme Tausende Kombinationen durchprobieren.',
  },
  'nyx.werkstatt': {
    user: 'Jetzt umgekehrt: Wie sieht ein starkes Passwort aus? Öffne die Werkstatt.',
    admin: 'Jetzt drehen wir’s um: Wie sieht ein starkes Passwort aus? Öffne die Passwort-Werkstatt.',
  },
  // Passwort-Manager (Entscheidung A2, design.md D14): nach der Werkstatt, ohne Eingabe, ohne Marken.
  'tip.pwmanager': 'Nyx richtet dir einen Passwort-Manager ein. Öffne „Passwort-Manager“.',
  'nyx.pwmanager': {
    user: 'Vier zufällige Wörter für jedes Konto merkt sich niemand. Dafür gibt es einen [[passwort-manager-fernzugriff|Passwort-Manager]], öffne ihn und geh die drei Schritte durch.',
    admin: 'Vier zufällige Wörter für jedes Konto merkt sich niemand. Dafür gibt es einen [[passwort-manager-fernzugriff|Passwort-Manager]], ich richte dir einen ein. Öffne ihn und geh die drei Schritte durch.',
  },
  'nyx.bericht': {
    user: 'Letzter Teil: Ein Hack ist erst fertig, wenn er gemeldet ist. Öffne die Mail und dort „Bericht verfassen“.',
    admin: 'Letzter Teil: Ein Hack ist erst fertig, wenn er gemeldet ist. Schreib in der Mail unter „Bericht verfassen“, was du gefunden hast.',
  },
  'nyx.bericht.group': {
    user: 'Ich versteh, dass du Friedrich gleich warnen willst. Aber Friedrich kennt dich nicht, und eine Nachricht von Fremden macht Angst. Besser: Schick den Bericht an mich. Ich habe Friedrichs Testkonto angelegt und kümmere mich darum.',
    admin:
      'Ich versteh, dass du Friedrich gleich warnen willst – das ist ein guter Impuls. Aber Friedrich kennt dich nicht, und eine Nachricht von Unbekannten ist selbst ein Warnzeichen. Kodex Punkt 3: melden an die, die es beheben können. Schick den Bericht an mich: Ich habe Friedrichs Testkonto angelegt und kümmere mich darum.',
  },
  'nyx.bericht.ok': {
    user: 'Perfekter Bericht! Ich sorge dafür, dass „Friedrich“ ein neues Passwort bekommt 😉',
    admin: 'Perfekter Bericht! Lücken an die zu melden, die sie schließen können, nennt man verantwortungsvolles Melden (Responsible Disclosure). Ich sorge dafür, dass „Friedrich“ ein neues Passwort bekommt 😉',
  },
  'bericht.finding.weak': 'Schwaches Passwort (aus Profil-Infos zu erraten)',
  'bericht.finding.public': 'Profil verrät private Infos (Haustier, Daten, Schule)',
  'bericht.finding.pizza': 'Friedrich mag Pizza',
  'bericht.to.nyx': 'An Nyx, damit Friedrich informiert wird',
  'bericht.to.group': 'Friedrich direkt anschreiben: „Dein Passwort ist schwach!“',
  'bericht.fail.pizza': 'Pizza mögen ist kein Sicherheitsproblem – das gehört nicht in den Bericht.',
  'bericht.fail.missing': 'Fehlt noch etwas Wichtiges? Denk daran, wie du das Passwort gefunden hast.',
  'bericht.done': '✔ Bericht an Nyx gesendet. Das nennt man verantwortungsvolles Melden.',
  // design.md D4: kurz, die Erklärung steht in der Karte „Kurz erklärt: Terminal“ darunter.
  'nyx.terminal': {
    user: 'Du hast jetzt das [[terminal|Terminal]]. Dort sagst du dem Computer mit Befehlen, was er tun soll. Öffne es und tipp: whoami',
    admin: 'Eine Sache noch: Du hast jetzt das [[terminal|Terminal]]. Dort sagst du dem Computer mit Befehlen, was er tun soll. Öffne es und tipp: whoami',
    root: 'Eine Sache noch: Du hast jetzt das [[terminal|Terminal]]. Dort sprichst du direkt mit dem Betriebssystem und sagst ihm mit Befehlen, was es tun soll. Öffne es und tipp: whoami',
  },
  // Einführungskarten (topic-intros, design.md D3/D6): Der Text ist der Kartentitel, höchstens 5 Wörter, zählt im
  // Lesebudget. Die Schritte stehen in `intros.ts`.
  'intro.terminal': 'Kurz erklärt: Terminal',
  'intro.dateien': 'Kurz erklärt: Dateien und Ordner',
  'intro.netzwerk': 'Kurz erklärt: Netzwerk',
  'intro.verschluesselung': 'Kurz erklärt: Verschlüsselung',
  'nyx.ende': 'Du hast den Aufnahmetest bestanden. Gönn dir eine Pause, du hast sie dir verdient.',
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
  'pw.generic': 'Nicht das Passwort. Schau, was Friedrich besonders mag.',
  'pw.repeat': 'Das hast du schon probiert. Versuch etwas anderes.',
  'login.warning': 'Nur für Friedrichs Testkonto – gib hier nie eigene Passwörter ein.',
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
  'reallife.hack.title': '🌍 Im echten Leben: Hack nur mit Erlaubnis',
  'reallife.hack.1': 'Du hast gerade Friedrichs Passwort erraten – mit schriftlicher Erlaubnis, an einem erfundenen Konto.',
  'reallife.hack.2': 'Probier das nie an echten Konten, auch nicht „nur aus Spaß“. In fremde Konten einzudringen ist ohne Erlaubnis verboten (§ 202a StGB).',
  'reallife.hack.3': 'Was du stattdessen tun kannst: Schau mit deiner Familie, was deine eigenen Profile verraten, und mach deine Passwörter stärker.',
  // ── Aufgaben (task-display, design.md D1/D2): was zu tun ist, nie wie; user/admin mit App-Name, root nur das Ziel. ──
  'task.m1-desktop': { user: 'Öffne deine Mail und lies den Auftrag.', admin: 'Öffne deine Mail und lies den Auftrag.', root: 'Lies den Auftrag.' },
  'task.m3-profile': { user: 'Sammle im Browser Hinweise aus Friedrichs Profil.', admin: 'Sammle im Browser Hinweise aus Friedrichs Profil.', root: 'Sammle Hinweise aus Friedrichs Profil.' },
  'task.m4-board': { user: 'Finde Friedrichs Passwort mit Hinweisen von der Pinnwand.', admin: 'Finde Friedrichs Passwort mit Hinweisen von der Pinnwand.', root: 'Finde Friedrichs Passwort.' },
  'task.m9-pwmanager': { user: 'Richte den Passwort-Manager ein: drei Schritte mit „Weiter“.', admin: 'Richte den Passwort-Manager ein.', root: 'Richte den Passwort-Manager ein.' },
  'task.m8-workshop': { user: 'Bau in der Passwort-Werkstatt ein starkes Passwort.', admin: 'Bau in der Werkstatt ein starkes Passwort.', root: 'Bau ein starkes Passwort.' },
  'task.m11-check': { user: 'Beantworte die Fragen im Check.', admin: 'Beantworte die Fragen im Check.', root: 'Beantworte die Fragen im Check.' },
  'task.m12-whoami': { user: 'Tipp deinen ersten Befehl ins Terminal.', admin: 'Tipp deinen ersten Befehl im Terminal.', root: 'Tipp deinen ersten Befehl.' },
} as const satisfies Record<string, TextDef>;

/** Hinweise je Rätsel: [Richtung, konkreter Tipp, Lösung mit Erklärung]. */
export const M1_HINTS = {
  pwsetup: [
    'Im Handbuch unter „Passwort-Manager und geteilte Zugänge“ steht, wofür er gut ist.',
    'Der Passwort-Manager hat ein Symbol auf dem Schreibtisch. Dort warten drei kurze Schritte.',
    'Öffne den Passwort-Manager und geh die drei Schritte mit „Weiter“ durch. Tippen musst du nichts.',
  ],
  profile: [
    'Öffne den Browser und geh auf „Fotobox: Friedrich“. Was erzählt Friedrich über sich?',
    'Unterstrichene Wörter in Friedrichs Posts kannst du anklicken. Dann landen sie als Hinweis auf deiner Pinnwand.',
    'Klick im Post „Mein Krümel pennt schon wieder“ auf „Krümel“ – das ist Friedrichs Hund und dein erster Hinweis.',
  ],
  password: [
    'Was mag Friedrich am meisten? Viele hängen an so ein Wort noch eine Jahreszahl.',
    'Der Hund heißt Krümel. Wann ist Krümel eingezogen? Der Post vom 14.03.2024 sagt „vor 10 Jahren“.',
    'Das Passwort ist {friedrichPassword}: Hundename plus Einzugsjahr (2024 − 10). Keine ü-Taste? Zieh die Karte „Hund: Krümel“ aus der Pinnwand in den Baukasten oder schreib „Kruemel2014“ – das gilt auch. Genau solche Infos verraten öffentliche Profile.',
  ],
  workshop: [
    'Je mehr Möglichkeiten es gibt, desto länger dauert das Raten. Länge zählt mehr als Sonderzeichen.',
    'Von schwach nach stark: nur Ziffern, dann Name + Jahr, dann 6 Zufallszeichen, am stärksten 4 Zufallswörter. Für die Passphrase legst du einfach 4 Wortkarten.',
    'Richtig ist: 1234, {friedrichPassword}, K!r5#m, Tiger-Wolke-Gabel-Mond. Danach 4 Wortkarten anklicken und „Passphrase bauen“ wählen.',
  ],
  report: [
    'Was genau war unsicher an Friedrichs Konto? Und wer kann das Problem beheben?',
    'Melde das schwache Passwort und die privaten Infos im Profil. Pizza ist kein Sicherheitsproblem. Und schick den Bericht an Nyx, nicht an eine Gruppe.',
    'Kreuz „Schwaches Passwort“ und „Profil verrät private Infos“ an, wähl „An Nyx“ und klick auf „Senden“.',
  ],
  whoami: [
    'Öffne das Terminal und tipp genau: whoami',
    'w-h-o-a-m-i, dann Enter. Das ist Englisch und heißt „Wer bin ich?“.',
    'Klick ins Terminal, tipp whoami und drück Enter.',
  ],
} satisfies Record<string, HintSteps>;
