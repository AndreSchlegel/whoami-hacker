# Anmeldung an fremden Geräten: Fragen an die Projektverantwortlichen

Zum OpenSpec-Change `add-anmeldung-fremde-geraete` (Planungsstand 2026-12-13). Hier stehen nur die drei Fragen, die du entscheiden musst: Form des Anmeldens, Ort der Einführung und Umfang. Alles Technische ist in `design.md` entschieden und begründet, etwa Spielstand, Migration, Direkteinstieg und die Lehren aus den Reviews. Specs und Tasks setzen die Entscheidungen unten um.

## Entscheidungen (2026-12-13)

| # | Frage | Entscheidung |
|---|---|---|
| A1 | Form des Anmeldens | **(A)** `verbinde`/`trennen` im Terminal, Zugang aus dem Passwort-Manager einfügen |
| A2 | Ort der Einführung | **(B), abweichend von der Empfehlung:** Nyx richtet den Passwort-Manager am Ende von Mission 1 nach der Passwort-Werkstatt ein. In Mission 2 wird er für die erste Fernanmeldung mit dem geteilten Zugang von Frau Demir benutzt, in Mission 3 und 4 kurz wiederholt. Handbuch-Eintrag, Lexikon-Artikel und Transfer gehören damit zu Mission 1. Mission 1 bekommt einen eigenen Budget-Test, und gekürzt wird in Mission 1 selbst (design.md D10, D14). |
| A3 | Umfang | **(A)** Mittel: An- und Abmelden als Pflichtschritte, Handbuch und Lexikon, Transfer im Handbuch und im Check-Tipp von Mission 1 |

Befund dazu: Die bisherige Vergleichszahl 879 für Mission 1 zählt Bericht-Texte von Mission 3 und 4 mit. Ohne sie liegt Mission 1 bei etwa 540 Wörtern (design.md, Context).

Der Change wird erst **nach** `add-orientierung-und-hinweise` umgesetzt. Der legt fest, wie eigenes und fremdes Gerät *angezeigt* werden. Dieser Change legt fest, wie man sich an- und abmeldet.

## A1 Form: Wie meldet man sich an einem fremden Gerät an?

**Empfehlung: (A).**

- **(A) Terminal-Befehl `verbinde ag-pc`, Zugang aus dem Passwort-Manager einfügen.** Das Terminal zeigt „Verbinde mit ag-pc …“, das Konto und „Zugang:“ und wartet. Im Passwort-Manager wählt man beim geteilten Zugang „Anmelden“, dann erscheinen „Zugang: •••••••• (aus dem Passwort-Manager)“ und ein Gruß des Geräts („Angemeldet auf ag-pc, dem Laptop der Schülerzeitungs-AG. Fernwartung durch NEON, erlaubt von Frau Demir.“). Danach heißt der Prompt `ag@ag-pc:~$`, man arbeitet also im Konto des fremden Geräts, und `whoami` sagt das auch. Mit `trennen` (oder `exit`) geht es zurück zu `name@neon:~$`. Wer lieber klickt, startet die Anmeldung direkt im Passwort-Manager, und das Terminal zeigt denselben Ablauf. Tippt man in der Zeile „Zugang:“ etwas, erscheinen nur Punkte, nichts wird gespeichert, und das Terminal antwortet „Zugänge tippen wir nicht ab.“ Das ist am nächsten an echter Fernwartung, und der Wechsel ist deutlich spürbar.
- **(B) Eigenes Fenster „Fernwartung“ mit Anmeldedialog** (Gerät, Konto, Zugang aus einer Auswahl). Das ist vertraut wie ein Login auf einer Webseite, bringt aber ein weiteres Fenster und ein Formular, das zum Tippen einlädt. Der Wechsel im Terminal wäre weniger sichtbar.
- **(C) Nur ein Knopf „Verbinden“ im Passwort-Manager** plus Gruß im Terminal. Das ist am einfachsten, es gibt aber keinen Befehl und kein Konto im Prompt, und das „Anmelden“ bleibt ein Klick wie heute „Auftrag annehmen“.

## A2 Ort: Wo wird der Passwort-Manager eingeführt?

**Empfehlung: (A).**

- **(A) In Mission 2 als neuer Beat „Erste Fernanmeldung“, in Mission 3 und 4 kurz wiederholt.** Frau Demir teilt den Zugang zum ag-pc im Passwort-Manager, Nyx erklärt in höchstens drei Sätzen, warum nicht per Mail oder Chat. Mission 3 und 4 bringen je einen neuen Zugang für ihren Auftrag (ein Satz von Nyx). Am Ende jeder Mission meldet man sich ab, und die Auftraggeber:in beendet die Freigabe sichtbar („Freigabe beendet von Herrn Okafor“). Das zeigt bei jedem Auftrag: Erlaubnis gilt nur für diesen Auftrag.
- **(B) Schon am Ende von Mission 1, in der Passwort-Werkstatt.** Nyx richtet dort den Passwort-Manager ein, passend zum Thema Passwörter. In Mission 2 wird er dann nur benutzt. Nachteil: Mission 1 liegt schon bei 879 von 900 Wörtern, und in Mission 1 gibt es noch nichts zu teilen. Der Manager wäre dort leer und ohne Zweck.
- **(C) Eigener kurzer Abschnitt „Zwischenspiel“ zwischen Mission 1 und 2** mit eigenem Eintrag in der Missionsauswahl. Das schont die Lesebudgets, aber ohne Auftrag gibt es kein Gerät zum Anmelden. Es würde ein Lehrstück ohne Fall, gegen das Prinzip „jede Mission ein echter Auftrag“.

## A3 Umfang: Wie viel kommt dazu, und was wird dafür gekürzt?

**Empfehlung: (A).**

- **(A) Anmelden und Abmelden als Pflichtschritte in Mission 2 bis 4, Handbuch-Eintrag und Lexikon-Artikel, Transfer im Handbuch.** Der Transfer „Passwort-Manager mit einer erwachsenen Person einrichten“ und die Warnung vor Fremden, die Fernzugriff wollen (angebliche Support-Anrufe), stehen im Abschnitt „Im echten Leben“ des Handbuch-Eintrags, ohne eigenen Check. Lesebudget: Mission 2 zählt alles Neue (etwa 97 Wörter) und kürzt dafür Check und Chat um mindestens 40 Wörter. In Mission 3 und 4 zählen nur die neuen Sätze (etwa 30 Wörter). Die aus Mission 2 bekannten Anmeldezeilen zählen dort nicht, sind aber auf 60 Wörter begrenzt. Gekürzt wird in Mission 3 um mindestens 15, in Mission 4 um mindestens 25 Wörter.
- **(B) Schlank.** Anmelden in Mission 2 bis 4, Abmelden freiwillig (die Freigabe endet am Missionsende automatisch, mit Abmeldung). Nur der Handbuch-Eintrag, kein Lexikon-Artikel. Das ist etwa 25 Wörter weniger je Mission, aber „Abmelden gehört dazu“ wird nicht geübt.
- **(C) Voll.** Wie (A), dazu ein eigener „Check für dich: Passwort-Manager einrichten“ am Ende von Mission 2 und eine kleine Wahl im Chat („Wie soll Frau Demir uns den Zugang geben?“ Mail, Chat oder Passwort-Manager). Das ist didaktisch am stärksten, kostet aber etwa 120 Wörter mehr in Mission 2. Dann müsste dort auch an Mails oder Bericht spürbar gekürzt werden, und die Frage ähnelt der Schlüssel-Frage in Mission 4.

Bei (A) außerdem bitte bestätigen oder ersetzen: Befehlsnamen `verbinde`/`trennen`, App-Name „Passwort-Manager“, Konten `ag` und `kiste`.
