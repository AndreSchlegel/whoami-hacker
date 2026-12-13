# Proposal: Verweise aus dem Spiel ins Lexikon

## Why

Das Lexikon erreicht man im Spiel heute nur über den zweiten Reiter der Handbuch-App, und kein Spieltext führt dorthin. Beim eigenen Test fiel auf: Wer im Chat „IP-Adresse“ liest oder `ping` tippt, findet nicht, was dahintersteckt. Außerdem erklärt das Lexikon mehrere Werkzeuge des Spiels nur in einem Halbsatz oder gar nicht, etwa `ping`, `scan`, `nslookup` und `grep`. Prolog und Missionen 1–4 sind fertig, jetzt lässt sich das Lexikon also an alle Spieltexte anschließen.

## What Changes

- **Verweise in Spieltexten:** Inhalte markieren einzelne Begriffe mit `[[ziel|Linktext]]`, z. B. `[[ip-dns#ping|Ping]]`. Das Spiel zeigt daraus einen erkennbaren Lexikon-Verweis. Das betrifft Chat-Nachrichten, Mails (außer den zu prüfenden Mails im Postfach der Kiste), Handbuch-Einträge und Antworten von Nyx. Der sichtbare Text ändert sich nicht, deshalb bleiben die Lesebudgets gleich.
- **Sparsam:** Verlinkt wird nur das erste Vorkommen eines Begriffs je Mission und Kanal, höchstens ein Verweis je Chat-Nachricht. Ein Verweis wird erst aktiv, wenn der zugehörige Handbuch-Eintrag freigeschaltet ist. Vorher steht dort nur der Text.
- **Lexikon als eigenes Fenster:** Ein Verweis öffnet das Fenster „Lexikon“ auf dem Desktop und springt zum Begriff. Am Smartphone öffnet er einen Dialog. Der Spielstand bleibt erhalten, nichts wird gespeichert. Nach dem Schließen kehrt der Fokus zum Verweis zurück. **BREAKING für die Bedienung:** Das Lexikon bekommt ein eigenes Desktop-Symbol (ohne „Neu“ und ohne Leuchten). Der Reiter „Lexikon“ in der Handbuch-App entfällt, „Mehr dazu im Lexikon“ öffnet das Fenster.
- **Begriffe im Lexikon:** Artikel bekommen einen Abschnitt „Begriffe“ mit Sprungzielen. Es kommen 16 neue Begriffe hinzu, die erklären, was ein Werkzeug technisch tut: Ping, Traceroute, Namen nachschlagen, eigene Adresse und Gateway, Portscan, Router-Verwaltung, Ordner ansehen, versteckte Dateien, Prozesse beenden, Suchen und Verketten, Hilfe im Terminal, Autostart, Caesar-Verschiebung, Häufigkeitsanalyse, Entschlüsseln mit Schlüssel, Prüfsumme vergleichen. Wo es ums Scannen oder Eindringen geht, steht der Rechtsrahmen (§ 202a/§ 202c StGB) dabei. Sie enthalten keine Anleitungen gegen echte Ziele, Beispiele kommen nur aus reservierten Bereichen.
- **Suche:** Die Suche findet auch Begriffe („ping“ → „Ping“ im Artikel „IP-Adresse und DNS“).
- **Terminal:** Neuer Befehl `lexikon <begriff>` (auch `man <befehl>`) öffnet das Lexikon beim passenden Begriff. `help <befehl>` nennt dazu eine Zeile „Mehr im Lexikon: lexikon <befehl>“.
- **Kryptolabor und Netzwerkkarte:** Jedes Werkzeug bekommt einen kleinen Knopf „Im Lexikon nachschlagen“ ohne sichtbaren Zusatztext.
- **Fragen an Nyx** (aus `add-orientierung-und-hinweise`): Fragen wie „Was ist ein Ping?“ beantwortet Nyx mit einem Satz und einem Lexikon-Verweis, sofern der Begriff freigeschaltet ist.
- **Tests:** Jedes Ziel existiert, kein Verweis zeigt vor seiner Freischaltung auf einen Begriff, die Lesebudgets bleiben unverändert, im DOM taucht nie Markup auf, Begriffe bestehen den Spoiler-Test.
- **Keine** neue Spielstand-Version, keine neuen Abhängigkeiten, keine Netzwerkanfragen.

## Capabilities

### New Capabilities

- `encyclopedia-links`: Verweise aus Spieltexten und Spiel-Apps ins Lexikon. Umfasst Markup, Dichte, Freischaltung, Öffnen und Rückkehr, Darstellung und Barrierefreiheit, Ausschlüsse (Postfach-Prüfung, Aufgabenanzeige, Meldungen) sowie die Lesebudgets.

### Modified Capabilities

- `encyclopedia`: erreichbar als eigenes Fenster mit Desktop-Symbol statt als Handbuch-Reiter, Abschnitt „Begriffe“ mit Sprungzielen, Suche über Begriffe, neue Begriffe zu den Werkzeugen des Spiels mit Rechtsrahmen.
- `handbook`: „Mehr dazu im Lexikon“ öffnet das Lexikon-Fenster, auch direkt beim passenden Begriff. Der Reiter entfällt.
- `terminal`: Befehl `lexikon`/`man`, Hinweiszeile bei `help <befehl>`.
- `fake-desktop`: App „Lexikon“ mit festem Symbol ab dem ersten Desktop, ohne Freischaltung.
- `crypto-lab`: Knopf „Im Lexikon nachschlagen“ je Werkzeug.
- `network-map`: Knopf „Im Lexikon nachschlagen“ je Aktion.
- `chat-free-text` (kommt mit `add-orientierung-und-hinweise`): Antworten auf Begriffsfragen mit Lexikon-Verweis.

## Impact

- **Reihenfolge:** Umsetzung erst **nach** `add-orientierung-und-hinweise` (Spielstand v10) und `add-anmeldung-fremde-geraete` (voraussichtlich v11). Dieser Change braucht keine neue Spielstand-Version. Die Berührungspunkte stehen in `design.md`, Abschnitt D13.
- **Inhalte:** `src/content/de/encyclopedia/*` (Typ `EncyclopediaTerm`, 16 Begriffe, ein zusätzlicher geprüfter Link), neue Datei `src/content/de/lexikon-verweise.ts` (Befehl → Begriff, Freischaltung), Markup in `texts.ts`, `mails.ts`, `handbook.ts`, `ask.ts`; `ui.ts` (Beschriftungen).
- **Logik:** neue reine Funktionen in `src/logic/lexikon.ts` (Markup parsen, Klartext, Ziel auflösen, Freischaltung, Dichte); `terminal.ts` (Befehl `lexikon`/`man`, `help`).
- **UI:** neue Komponente für Spieltext mit Verweisen und ein Kontext zum Öffnen; `Desktop.tsx` (Fenster und Symbol „Lexikon“), `Phone.tsx` (Dialog), `Handbook.tsx` (Reiter entfällt), `encyclopedia/*` (Begriffe, Sprung, Suche), `Chat.tsx`, `Mail.tsx`, `Kryptolabor.tsx`, `Netzkarte.tsx`, `Terminal.tsx`, `styles.css`.
- **Tests:** Ziele und Freischaltung über alle Missionen, Spoiler-Test für Begriffe, Lesebudgets, kein Markup im DOM, Fokus-Rückgabe, Export-Code unverändert nach dem Lesen.
