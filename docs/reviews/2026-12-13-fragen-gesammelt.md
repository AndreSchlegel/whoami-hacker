# Gesammelte Fragen der Planungsrunde vom 2026-12-13

Das sind 22 Entscheidungen aus vier geplanten Changes. Zu jeder Frage ist die **Empfehlung fett** gesetzt. Ausführlich stehen die Fragen in den Fragen-Dateien auf den Plan-Branches.

Umgesetzt wird in dieser Reihenfolge: Orientierung → Anmeldung → Lexikon-Verweise → Neon-Optik.

## 1. Orientierung und Hinweise (`add-orientierung-und-hinweise`, 71 Tasks)

| | Frage | Empfehlung | Alternativen |
|---|---|---|---|
| F1 | Wo steht die aktuelle Aufgabe? | **In der Taskleiste: „Mission · Aufgabe“, aufklappbar für den ganzen Satz** | Karte oben rechts auf dem Desktop · nur im Hilfe-Panel |
| F2 | Was leuchtet ohne aktiven Tipp? | **Immer höchstens ein Symbol, in fester Reihenfolge: Tipp-Ziel → Ungelesenes in Chat/Mail → App der aktuellen Aufgabe** | wie heute, jede neue App · gar nichts |
| F3 | Aufgabenanzeige im Stil root | **Kürzer, ohne App-Namen; nur an Grenzen wird der Chat genannt** | wie admin · nur „M2“ |
| F4 | Wann gilt eine Chat-Nachricht als gelesen? | **Sobald sie im vorderen Chat-Fenster sichtbar war** | sobald die Unterhaltung offen ist · beim Schließen (wie heute) |
| F5 | Eigene Frage an Nyx im Verlauf | **Platzhalter „Du hast Nyx etwas gefragt.“ statt des eigenen Texts, darunter Nyx' Antwort** | eigener Text bis zum Verlassen sichtbar · nur Nyx' Antwort |
| F6 | Markierung des fremden Rechners | **Kennung in der Taskleiste plus Akzentrahmen an den Fenstern, die auf dem fremden Gerät laufen** | nur Kennung und farbiger Prompt · farbiger Rand um den ganzen Bildschirm |
| F7 | Wo wird der Bericht verfasst? | **Die App „Bericht“ sieht aus wie „Neue Mail“ (An/Betreff/Senden) und landet in „Gesendet“** | Formular wandert in die Mail-App · beides |
| F8 | Zeit im Chat | **Trennzeile „— Tag 3 · 16:20 —“ (Spielzeit)** | erzählende Trenner („Etwas später“) · keine Zeit |
| F9 | Avatar und Farbe wählen | **Bei der Namenswahl, mit Vorauswahl (man muss nichts wählen)** | nur in den Einstellungen · gar nicht |
| F10 | Frühere Missionen im Chat | **Zuklappbar wie auf der Pinnwand** | nur Trennüberschriften · ganz ausblenden mit Knopf |

## 2. Anmeldung an fremden Geräten (`add-anmeldung-fremde-geraete`, 46 Tasks)

| | Frage | Empfehlung | Alternativen |
|---|---|---|---|
| A1 | Wie meldet man sich an? | **Im Terminal `verbinde ag-pc`, Zugang aus dem Passwort-Manager einfügen; Gruß, Prompt `ag@ag-pc`, zurück mit `trennen`** | eigenes Fenster „Fernwartung“ mit Dialog · nur ein Knopf im Passwort-Manager |
| A2 | Wo kommt der Passwort-Manager ins Spiel? | **In Mission 2 als neuer Beat „Erste Fernanmeldung“, in M3/M4 kurz wiederholt** | schon in Mission 1 · eigenes Zwischenspiel |
| A3 | Umfang | **An- und Abmelden als Pflichtschritte, Handbuch- und Lexikon-Eintrag, Transfer „mit einer erwachsenen Person einrichten“; dafür werden in M2–M4 je 15–40 Wörter gekürzt** | schlank (Abmelden freiwillig, kein Lexikon) · voll (eigener Check plus Wahl im Chat) |

## 3. Lexikon-Verweise (`add-lexikon-verweise`, 33 Tasks)

| | Frage | Empfehlung | Alternativen |
|---|---|---|---|
| L1 | Form der Links | **Von Hand im Inhalt gesetzt, z. B. „Ping“ mit 📖** | automatische Begriffsliste · Kasten „Begriffe in dieser Nachricht“ |
| L2 | Lexikon im Spiel | **Eigenes Fenster mit Desktop-Symbol, ohne „Neu“ und ohne Leuchten (weicht vom 12.12. ab: dort noch kein eigenes Symbol)** | eigenes Fenster ohne Symbol · Reiter im Handbuch (wie heute) |
| L3 | Wie viele Links? | **Sparsam: erstes Vorkommen je Mission und Kanal, höchstens 1 je Chat-Nachricht und 3 je Mail** | erstes Vorkommen in jedem Text · nur Handbuch und Mail |
| L4 | Freischaltung | **Das Lexikon bleibt offen; ein Link wird erst aktiv, wenn der passende Handbuch-Eintrag freigeschaltet ist** | auch das Lexikon selbst schaltet frei · keine Freischaltung |
| L5 | Terminal | **Neuer Befehl `lexikon ping` (auch `man ping`), dazu ein Hinweis bei `help`** | nur der Hinweis bei `help` · nichts |

Dazu kommen 16 neue Lexikon-Begriffe, unter anderem Ping, Traceroute, nslookup, ipconfig, Portscan (§ 202a/c), Router-Verwaltung, versteckte Dateien, Prozesse beenden, grep und Autostart.

## 4. Neon-Optik (`add-neon-optik`, 25 Tasks), Vorschau im Browser-Pane

| | Frage | Empfehlung | Alternativen |
|---|---|---|---|
| N1 | Herkunft der Symbole | **Eigene schlichte Linien-SVGs (keine Bibliothek, keine Lizenzpflicht)** | Lucide (ISC-Hinweis nötig) · FontAwesome Free (gefüllt, CC BY) |
| N2 | Farben | **Fünf Farbgruppen: Kommunikation Cyan, Web Himmelblau, Wissen Magenta, Werkzeuge Lime, Sicherheit Violett** | alle Cyan · jede App eigene Farbe |
| N3 | Leuchten | **Ruhiger Schein von 2 px, nie animiert, aus bei „Effekte aus“** | kein Glow · kräftig |
| N4 | Rand des Notebook-Rahmens | **Mittel, wächst mit dem Bildschirm (≈ 15 px bei 1024×768, höchstens 32 px), dazu eine sichtbare Gehäusekante** | fest 8 px · kräftig (bis 48 px, weniger Desktopfläche) |
