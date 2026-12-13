# Verweise ins Lexikon: Fragen an die Projektverantwortlichen

Zum OpenSpec-Change `add-lexikon-verweise` (Planungsstand 2026-12-13).

## Entscheidungen (2026-12-13)

Entschieden von der Projektverantwortlichen bzw. dem Projektverantwortlichen, übermittelt vom Orchestrator: **alle Empfehlungen (A).**

| # | Frage | Entscheidung |
|---|---|---|
| F1 | Form der Verweise | (A) Von Hand gesetzt mit `[[ziel\|Linktext]]` |
| F2 | Ort im Spiel | (A) Eigenes Fenster „Lexikon“ mit Desktop-Symbol, ohne „Neu“ und ohne Leuchten; Handbuch-Reiter entfällt. **Hebt die Entscheidung vom 2026-12-12 „kein eigenes Desktop-Symbol“ auf.** |
| F3 | Dichte | (A) Erstes Vorkommen je Mission und Kanal, ≤ 1 je Chat-Nachricht, ≤ 3 je Mail |
| F4 | Freischaltung | (A) Lexikon offen, Verweise aktiv erst mit dem Handbuch-Eintrag |
| F5 | Terminal | (A) `lexikon <begriff>` und `man`, plus Zeile bei `help <befehl>` |

Folgen aus anderen Changes, eingearbeitet in `design.md` D13 und `tasks.md`:
- Orientierung F7 = B: Die App „Bericht“ entfällt, das Formular liegt in der Mail-App. Dort gibt es keine Verweise, in Mails und Antwort-Mails schon.
- Anmeldung A2 = B: Der Passwort-Manager kommt schon am Ende von Mission 1. Verweise auf dessen Artikel sind ab dann aktiv. Der Freischaltungs-Test umfasst deshalb auch Mission 1.

Die ursprünglichen Fragen folgen unverändert. Hier stehen nur Fragen zu Form, Umfang und Bedienung. Alles Technische ist in `design.md` entschieden und begründet. Specs und Tasks setzen jeweils die Empfehlung um. Was sich bei einer anderen Antwort ändert, steht in `design.md` unter „Open Questions“.

## F1 Form: Wie kommen Begriffe im Spieltext an einen Verweis?

**Empfehlung: (A).**

- **(A) Von Hand gesetzt.** Im Inhalt steht zum Beispiel `[[ip-dns#ping|Ping]]`. Im Spiel erscheint nur „Ping“ als Verweis mit 📖. Jede Stelle ist bewusst gewählt und prüfbar, Wahlen und Phishing-Mails bleiben sicher frei. Die Wortzahl ändert sich nicht.
- **(B) Automatisch über eine Begriffsliste.** Das Spiel erkennt Wörter wie „Ping“ oder „DNS“ selbst. Am Inhalt muss niemand etwas ändern. Wortformen und Zusammensetzungen sind aber fehleranfällig („Ports“, „Sport“, „Port 23“), und Verweise könnten in Lösungssätzen oder im Postfach landen.
- **(C) Kein Verweis im Text, sondern ein Kasten „Begriffe in dieser Nachricht“** unter Chat-Nachrichten und Mails. Der Lesefluss bleibt ungestört. Der Kasten fügt aber Text hinzu, und Mission 4 steht schon bei 895 von 900 Wörtern.

## F2 Ort: Wie erscheint das Lexikon im Spiel?

Am 2026-12-12 wurde entschieden: kein eigenes Desktop-Symbol, das Lexikon ist ein Reiter im Handbuch. Der Wunsch nach Verweisen wirft die Frage neu auf.

**Empfehlung: (A).**

- **(A) Eigenes Fenster „Lexikon“ mit Desktop-Symbol, ohne „Neu“ und ohne Leuchten.** Der Reiter im Handbuch entfällt, und „Mehr dazu im Lexikon“ öffnet das Fenster. Man findet das Lexikon auch ohne Verweis, und Handbuch und Lexikon lassen sich nebeneinander lesen. Das Symbol konkurriert nicht mit der Regel „höchstens ein leuchtendes Symbol“.
- **(B) Eigenes Fenster, aber ohne Symbol.** Es öffnet sich nur über Verweise, das Handbuch oder `lexikon` im Terminal. Das hält die Entscheidung vom 2026-12-12 ein. Wer gezielt nachschlagen will, findet es aber schlechter.
- **(C) Wie heute: Handbuch-App mit Reiter „Lexikon“.** Verweise öffnen das Handbuch auf dem Reiter. Das ist die kleinste Änderung, aber ein Klick führt über zwei Ebenen, und Handbuch und Lexikon lassen sich nicht nebeneinander lesen.

## F3 Dichte: Wie viele Verweise gibt es?

**Empfehlung: (A).**

- **(A) Sparsam.** Nur das erste Vorkommen eines Begriffs je Mission und Kanal (Chat, Mail, Handbuch) wird verlinkt, höchstens einer je Chat-Nachricht und höchstens drei je Mail. Geplant sind etwa 18 Begriffe von Mission 1 bis Mission 4, jeder höchstens einmal je Kanal und Mission.
- **(B) Erstes Vorkommen in jedem Text.** Jede Nachricht verlinkt ihre Begriffe neu. Man findet immer einen Verweis, aber der Chat wird unruhig, und Kinder klicken eher weg.
- **(C) Nur in Handbuch und Mails, nicht im Chat.** Der Chat bleibt reines Gespräch mit Nyx. Gerade dort tauchen die Begriffe aber zuerst auf, etwa wenn Nyx erklärt, wie man prüft, ob der Router antwortet.

## F4 Freischaltung: Darf ein Verweis auf etwas zeigen, das im Spiel noch nicht dran war?

Das Lexikon ist heute vollständig offen (auch für Lehrkräfte ohne Spielstand) und enthält keine Lösungen.

**Empfehlung: (A).**

- **(A) Lexikon bleibt offen, Verweise werden erst aktiv, wenn der passende Handbuch-Eintrag freigeschaltet ist.** Vorher steht dort nur das Wort. Ein Test spielt alle Missionen durch und prüft, dass jeder Verweis beim Erscheinen schon aktiv ist.
- **(B) Auch im Lexikon selbst erscheinen Begriffe erst nach der Freischaltung** (am Startbildschirm alles). Das ist strenger, aber es gibt dann zwei Fassungen des Lexikons, die Suche hat Lücken, und die bisherige Regel „alles lesbar“ fällt weg.
- **(C) Keine Freischaltung, jeder Verweis ist sofort aktiv.** Das ist am einfachsten. Eine Mail könnte dann auf „Portscan“ zeigen, bevor der Kodex zum Scannen dran war.

## F5 Terminal: Soll man im Terminal nachschlagen können?

**Empfehlung: (A).**

- **(A) Neuer Befehl `lexikon ping` (auch `man ping`).** Er öffnet das Lexikon beim Begriff. Zusätzlich nennt `help ping` „Mehr im Lexikon: lexikon ping“. Das passt zum echten `man`, und Kinder lernen nebenbei, dass es Hilfeseiten gibt. Es zählt kein Fehlversuch, und nichts wird gespeichert.
- **(B) Nur die Zeile bei `help <befehl>`, ohne neuen Befehl.** Der Hinweis ist sichtbar, aber zum Öffnen braucht man Maus oder Desktop-Symbol.
- **(C) Keine Anbindung im Terminal.** Verweise gibt es nur in Chat, Mail, Handbuch und an den 📖-Knöpfen in Kryptolabor und Netzwerkkarte.
