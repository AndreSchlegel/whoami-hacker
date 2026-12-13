# Design: Verweise aus dem Spiel ins Lexikon

## Context

Zur Motivation siehe `proposal.md`, Abschnitt „Why“. Der Stand auf `main` (Spielstand v9) sieht so aus:

- **Lexikon:** 14 Artikel in `src/content/de/encyclopedia/` (der Auftrag nennt 15, gezählt sind 14 in `ENCYCLOPEDIA`). Jeder Artikel ist flach aufgebaut: `core`, `short`, `deep`, `realLife`, `links`, optional `handbook`. Es gibt keine Abschnitts-IDs und damit keine Sprungziele. Alle Artikel sind immer lesbar, die Spec sagt „kein Freischalten“.
- **Spoiler-Schutz:** `spoilers.ts` hält Lösungs-Token (u. a. `kill`, `ls -a`, `ps | grep`, `3170`, DNS-Adressen aus `kiste.ts`, Marker aus `uebergabe.ts`). Der Test prüft jeden Artikeltext darauf. Handbuch-Verweise im Artikel erscheinen nur bei freigeschaltetem Eintrag.
- **Links:** `links.ts` erlaubt nur `https` auf acht Hosts der Whitelist. Externe Links öffnen erst nach dem Hinweisdialog.
- **Im Spiel:** Die Handbuch-App hat die Reiter „Handbuch“ und „Lexikon“. Handbuch-Einträge mit `encyclopedia` zeigen „Mehr dazu im Lexikon“ und wechseln dazu den Reiter. Ein eigenes Desktop-Symbol gibt es nicht (Entscheidung vom 2026-12-12).
- **Spieltexte** sind Strings. `useT()` löst `TextDef` nach Stil auf und füllt Platzhalter, die Komponenten rendern den String als Kindknoten. Es gibt kein `dangerouslySetInnerHTML`.
- **Fenster** sind React-Zustand in `Desktop.tsx` (`wins`) und werden nicht gespeichert. `state.apps` wird gespeichert.
- **Lesebudgets:** Die Content-Tests zählen Wörter der Pflichttexte im Stil admin. Mission 4 liegt bei 895 von 900 Wörtern.

## Goals / Non-Goals

**Goals:**
- Ein Kind kommt von jedem wichtigen Fachbegriff im Spiel mit einem Klick oder per Tastatur zur passenden Erklärung und danach wieder zurück an dieselbe Stelle.
- Das Lexikon erklärt jedes Werkzeug des Spiels: was es technisch tut, wozu Fachleute es nutzen und wo die Grenze liegt.
- Verweise lassen sich prüfen: Jedes Ziel existiert, es gibt keine Verweise vor der Freischaltung, die Lesebudgets bleiben stabil.

**Non-Goals:**
- Keine automatische Verlinkung jedes Vorkommens (siehe D1).
- Keine Verweise in Aufgabentexten, Tipps, Hinweisstufen, Toasts, Benachrichtigungen, im Bericht-Formular (das in der Mail-App liegt) und in den zu prüfenden Mails des Postfachs.
- Kein Freischalten von Lexikon-Artikeln. Das Lexikon bleibt vollständig lesbar (siehe D5).
- Kein Lesestand und kein Verlauf im Spielstand.
- Keine Begriffe zu Passwort-Manager und Fernzugriff. Die gehören zum Anmelde-Change (D13).

## Inhaltsprüfung: Was erklärt das Lexikon heute?

Geprüft ist jeder Befehl aus `GAME_COMMANDS` und jedes Konzept aus den Handbuch-Einträgen von Prolog bis Mission 4. Die Spalte „heute“ bezieht sich auf den Artikeltext auf `main`.

| Befehl / Konzept | Mission | Lexikon heute | Lücke | Neuer Begriff (Artikel#id) | Freischaltung (Handbuch) |
|---|---|---|---|---|---|
| `help`, `whoami`, `clear` | M1 | `whoami` erklärt (terminal), `help` und `clear` nicht | klein | `terminal#hilfe` „Hilfe im Terminal“ (help, man, clear) | – (immer) |
| `pwd`, `ls`, `cd`, `cat` | M2 | `pwd` erklärt, Pfade erklärt, die Befehle zum Ansehen nicht | ja | `dateien-ordner#ordner-ansehen` „Ordner ansehen und Dateien lesen“ | `dateien-pfade` |
| versteckte Dateien (`ls -a`) | M2 | nur „versteckt“ im Zusammenhang mit Endungen | ja | `dateien-ordner#versteckte-dateien` „Versteckte Dateien“ (ohne `ls -a`, Token) | `versteckte-dateien` |
| `ps`, `kill`, PID | M2 | PID, Task-Manager, Risiko beim Beenden; keine Befehle | teilweise | `prozesse#prozesse-beenden` „Prozesse ansehen und beenden“ (ohne `kill`, Token) | `prozesse` |
| `grep`, Pipe `\|` | M2 (root) | fehlt | ja | `terminal#suchen-verketten` „Suchen und Verketten“ (ohne `ps \| grep`, Token) | `prozesse` |
| Gratis-Cheats, Schadsoftware, Autostart | M2 | Schadsoftware kurz (betriebssystem), Autostart fehlt | ja | `betriebssystem#autostart` „Autostart“ | `gratis-cheats` |
| `ipconfig` (`ip`, `ifconfig`), Gateway | M3 | fehlt; private Adressen erklärt | ja | `ip-dns#eigene-adresse` „Eigene Adresse und Gateway“ | `ip-router` |
| `ping` | M3 | ein Satz („kleine Pakete, misst Zeit“) | ja: Echo, ICMP, Millisekunden, was „keine Antwort“ heißt | `ip-dns#ping` „Ping“ | `ip-router` |
| `traceroute` | M3 | ein Satz | ja: Stationen, Lebensdauer eines Pakets | `ip-dns#traceroute` „Traceroute“ | `ip-router` |
| `nslookup`, DNS | M3 | DNS gut erklärt, Nachschlagen nicht | ja | `ip-dns#nslookup` „Namen nachschlagen“ | `dns` |
| `router` (Verwaltung, Geräteliste) | M3 | Geräteliste ein Satz (wlan-heimnetz) | ja | `wlan-heimnetz#router-verwaltung` „Router-Verwaltung“ | `ip-router` |
| `scan`, Portscan | M3 | ein Satz plus § 202c | ja: Anklopfen, offen/zu/keine Antwort, § 202a/§ 202c | `ports-dienste#portscan` „Portscan“ | `scannen` |
| Ports, Dienste, Telnet/SSH, Werkspasswort | M3 | gut erklärt | nein | – (Artikel-Verweis `ports-dienste`) | `ports` |
| WLAN, Gastnetz, Gerätenamen | M3 | gut erklärt | nein | – (Artikel-Verweis `wlan-heimnetz`) | `ip-router` |
| `caesar` | M4 | gut erklärt (verschluesselung) | Sprungziel fehlt | `verschluesselung#caesar` „Caesar-Verschiebung“ (Sätze aus `deep` verschoben) | `caesar` |
| `haeufigkeit` | M4 | ein Satz | ja: Vorgehen Schritt für Schritt | `verschluesselung#haeufigkeitsanalyse` „Häufigkeitsanalyse“ | `caesar` |
| `entschluessele`, Schlüssel, Kerckhoffs | M4 | gut erklärt | Sprungziel fehlt, Ablauf „mit Schlüssel“ | `verschluesselung#entschluesseln` „Entschlüsseln mit Schlüssel“ | `schluessel` |
| `pruefsumme`, Hash | M4 | gut erklärt | Ablauf „Vergleichen“ fehlt | `hashes-pruefsummen#pruefsumme-vergleichen` „Prüfsumme vergleichen“ | `pruefsummen` |
| Phishing, Doppelgänger, Linkziel | M4 | gut erklärt | nein | – (Artikel-Verweis) | `phishing` |
| Fake-Kontakte, Kodex, Recht | Prolog/M1 | gut erklärt (phishing…, ethik-recht) | nein | – (Artikel-Verweis) | `fake-kontakte`, `kodex` |
| Passwörter, OSINT | M1 | gut erklärt | nein | – (Artikel-Verweis) | `passwoerter`, `osint` |
| `verbinde`, `trennen`, Passwort-Manager | Passwort-Manager ab Ende M1, Anmelden M2–M4 (Anmelde-Change) | Artikel kommt mit `add-anmeldung-fremde-geraete` | dort | – (nur Verweis auf deren Artikel, D13) | deren Handbuch-Eintrag |

Ergebnis: Es gibt **16 Begriffe**. 12 füllen echte Lücken: ping, traceroute, nslookup, eigene Adresse/Gateway, Portscan, Router-Verwaltung, Ordner ansehen, versteckte Dateien, Prozesse beenden, Suchen/Verketten, Hilfe, Autostart. Bei Häufigkeitsanalyse, Entschlüsseln und Prüfsumme wird ein vorhandener Halbsatz zu einer Erklärung des Ablaufs ausgebaut. Caesar braucht nur ein Sprungziel. Dafür werden die Sätze aus `deep` in den Begriff verschoben, nicht doppelt geschrieben.

**Inhaltliche Leitlinien für Begriffe:**
- 50 bis 100 Wörter in kurzen Sätzen. Aufbau: was das Werkzeug tut, wie es technisch funktioniert (kindgerecht, ein Fachwort in Klammern), wozu Fachleute es nutzen und gegebenenfalls die Grenze. Beispiel Ping: „Ping schickt ein kleines Echo-Paket (ICMP) an ein Gerät und wartet auf die Antwort …“. Beispiel Portscan: „Ein Portscan klopft der Reihe nach an die Türen eines Geräts …“.
- Rechtsrahmen bei Portscan, Router-Verwaltung und Ping: nur eigene Geräte oder mit Auftrag, § 202a und § 202c StGB. Bei Ping steht zusätzlich: Viele Pings auf einmal können ein Gerät stören, das ist kein Spaß.
- Keine Aufrufe echter Werkzeuge mit Optionen, keine Werkzeugnamen zum Scannen oder Knacken. Die Spielbefehle stehen nicht im Lexikon, das bleibt spielunabhängig. Die Brücke vom Spielbefehl zum Begriff liegt außerhalb der Artikel (D6).
- Beispieladressen nur aus `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, Namen nur auf `.example`/`.test`. Keine Adressen und Namen aus `kiste.ts`.
- Die Spoiler-Token bleiben unverändert. Begriffe umschreiben `kill`, `ls -a` und `ps | grep` („einen Prozess beenden“, „Dateien, deren Name mit einem Punkt beginnt“, „die Ausgabe an den nächsten Befehl weitergeben“). Im Spiel erklärt das Handbuch die Befehle weiterhin.
- Neue externe Links nur nach Prüfung. Der Kandidat „Ping (Datenübertragung)“ (Wikipedia) wurde nach dem Review abgelehnt (zu technisch für 10-Jährige, Weblinks zu Online-Ping-Diensten für echte Ziele). Dieser Change bringt keine neue externe URL; alles bleibt gleich (höchstens vier Links je Artikel).

## Decisions

### D1 Markup im Inhalt, kontrolliert durch eine Zielliste (Empfehlung F1)

Inhalte schreiben `[[ziel|Linktext]]`. Das Ziel ist `artikel` oder `artikel#begriff`. Der Linktext ist genau das Wort, das ohnehin im Satz steht. Beispiel: „Deine [[ip-dns#eigene-adresse|IP-Adresse]] siehst du mit ipconfig.“

- `src/logic/lexikon.ts` bekommt reine Funktionen:
  - `parseLexLinks(text)` liefert `Array<string | { target, label }>`. Unvollständiges Markup bleibt Text.
  - `plainText(text)` ersetzt jedes Markup durch seinen Linktext.
  - `resolveTarget(target)` liefert Artikel und Begriff oder `undefined`.
  - `isTargetUnlocked(target, state)` prüft die Freischaltung (D5).
- Die Funktionen laufen auf dem Text **nach** `resolveText`/`fillParams`. Platzhalter wie `{name}` dürfen im Linktext nicht vorkommen, ein Test prüft das.
- *Alternative B (feste Begriffsliste, automatische Erkennung):* Das braucht keine Änderung am Inhalt. Verworfen, weil Wortformen („Ports“, „Port 23“, „Sport“) und Zusammensetzungen fehleranfällig sind und Verweise dann in Lösungssätzen, Wahlen oder Phishing-Mails landen könnten. Außerdem ließe sich die Dichte nur schwer steuern.
- *Alternative C (keine Verweise im Text, nur ein Kasten „Begriffe in dieser Nachricht“):* Das stört den Lesefluss nicht, aber der Kasten fügt Wörter hinzu (Lesebudget M4) und trennt Wort und Erklärung.

### D2 Dichte: erstes Vorkommen je Mission und Kanal (Empfehlung F3)

- Kanäle sind Chat, Mail, Handbuch und Nyx-Antworten.
- In einem Kanal wird jedes Ziel je Mission höchstens einmal verlinkt, an seinem ersten Vorkommen in Spielreihenfolge. Spätere Vorkommen bleiben Text.
- Höchstens **ein** Verweis je Chat-Nachricht, höchstens **drei** je Mail und je Handbuch-Eintrag.
- Gleich in allen Stilen. Fehlt ein Wort in der user- oder root-Fassung, fehlt dort auch der Verweis. Der Test prüft die Regeln für jede Stilfassung einzeln.
- Die Regeln gelten für den Inhalt, nicht zur Laufzeit. Ein Content-Test (D10) prüft sie in Spielreihenfolge (`BEATS`, Nachrichten- und Mail-Effekte). Zur Laufzeit gibt es nur die Freischaltung (D5).
- Erste Auswahl der Stellen (vollständige Liste in Task 4.x):
  - M1: Passwort, OSINT, Fake-Kontakt, Passwort-Manager (Ende M1, Ziel: Artikel des Anmelde-Changes).
  - M2: Pfad, versteckte Dateien, Prozess, Autostart.
  - M3: IP-Adresse, Ping, Router, DNS, Port, Scan.
  - M4: Caesar, Häufigkeit, Prüfsumme, Schlüssel, Phishing.

### D3 Lexikon als eigenes Fenster mit Desktop-Symbol (Empfehlung F2)

- Neue `AppId` `lexikon`. `DESKTOP_APPS` zeigt das Symbol 📚 „Lexikon“, **sobald `handbook` freigeschaltet ist**. Es wird abgeleitet und nicht in `state.apps` gespeichert. Damit braucht es keine Migration, und `persistence.ts` bleibt unverändert.
- Das Symbol trägt nie „Neu“ und leuchtet nie. Es ist kein Story-Ziel und konkurriert nicht mit der Vorrangregel aus `add-orientierung-und-hinweise` (D4 dort).
- Das Fenster rendert `Encyclopedia` mit `level={3}`, `style` und `unlockedHandbook` aus dem Spielstand. Der Handbuch-Verweis im Artikel öffnet bzw. fokussiert das Handbuch-Fenster.
- Die Handbuch-App verliert ihre Reiter. „Mehr dazu im Lexikon“ öffnet das Lexikon-Fenster beim Artikel bzw. beim Begriff (`HandbookEntry.encyclopedia` darf `artikel#begriff` sein).
- Fenster-Zustand: Ziel, Suchbegriff und Rücksprung-Element liegen in einem React-Kontext `LexikonContext` im Desktop. Gespeichert wird nichts.
- *Alternative B (eigenes Fenster ohne Symbol):* Das hält die Entscheidung vom 2026-12-12 ein. Man findet das Lexikon dann aber nur über Verweise oder das Handbuch, und genau diese Auffindbarkeit fehlte im Test.
- *Alternative C (Handbuch-App mit Reiter wie heute):* Zwei Ebenen (Fenster, Reiter) für einen Sprung, und Handbuch und Lexikon lassen sich nicht nebeneinander lesen.

### D4 Öffnen, Springen, Zurückkehren

- `openLexikon(target, opener)` aus `LexikonContext`:
  - Ist das Fenster zu, wird es geöffnet. Ist es offen, wird es nach vorn geholt und navigiert.
  - Danach wird zum Ziel gesprungen: Artikel anzeigen, Begriff mit `scrollIntoView({ block: 'start' })` sichtbar machen und die Überschrift des Begriffs (`tabIndex=-1`) fokussieren. Bei „Bewegung reduzieren“ wird nicht weich gescrollt.
  - Der Begriff bekommt bis zur nächsten Navigation einen statischen Rahmen (`.enc-term-target`), ohne Animation.
- Rückkehr: `opener` ist das auslösende Element.
  - Schließt die Spieler:in das Lexikon-Fenster (Knopf, Escape nach Fensterlogik), geht der Fokus an `opener`, wenn es noch im DOM ist. Sonst greift die bestehende Fokuslogik des Desktops (nächstes Fenster).
  - Wechselt die Spieler:in nur das Fenster, gibt es keine Rückgabe.
- Smartphone (Prolog): `Phone.tsx` stellt denselben Kontext bereit, öffnet aber `Modal` mit `Encyclopedia`. Das Modal hat eine Fokusfalle, Escape schließt und gibt den Fokus an `opener` zurück (Modal-Standard).
- Startbildschirm: Er bleibt unverändert, dort gibt es keine Verweise.
- Ziel nicht gefunden (sollte der Test verhindern): Der Linktext erscheint als Text, und in der Entwicklung wird `console.warn` ausgegeben.

### D5 Freischaltung: Lexikon offen, Verweise erst nach dem Handbuch-Eintrag (Empfehlung F4)

- Jeder Begriff hat in `src/content/de/lexikon-verweise.ts` ein Feld `gate?: HandbookId` (siehe Tabelle oben). Ganze Artikel nutzen das erste Element von `article.handbook` bzw. die Zuordnung aus `HANDBOOK.encyclopedia`. Artikel ohne Bezug (z. B. `betriebssystem`) sind sofort frei.
- Ein Verweis ist **aktiv**, wenn `gate` fehlt oder in `state.handbook` steht. Sonst rendert das Spiel nur den Linktext, ohne Hinweis darauf, dass dort ein Verweis wäre.
- Das Lexikon selbst bleibt vollständig lesbar. Spoiler verhindern die Inhaltsregeln (Spoiler-Test, keine Spielbefehle, keine Lösungen). So bleibt der Zugang für Lehrkräfte ohne Spielstand gleich.
- Direkteinstieg: Das Startprofil enthält die Handbuch-Einträge der Mission. Verweise früherer Missionen bleiben inaktiv, wenn deren Einträge fehlen.
- *Alternative B (Begriffe im Spiel erst nach Freischaltung sichtbar, am Startbildschirm alles):* zwei Fassungen desselben Lexikons, Suche mit Lücken, ändert die Spec „Alle Artikel von Anfang an lesbar“.
- *Alternative C (keine Freischaltung, jeder Verweis sofort aktiv):* einfacher. Ein Verweis auf „Portscan“ in einer Mail kann dann vor dem Scan-Kodex stehen.

### D6 Datenmodell der Begriffe und Brücke Befehl → Begriff

```ts
// encyclopedia/types.ts
export interface EncyclopediaTerm {
  id: string;          // kebab-case, eindeutig im Artikel
  title: string;       // „Ping“
  keywords: string[];  // für die Suche, ohne Spoiler-Token
  text: string;        // 50–100 Wörter
}
// EncyclopediaArticle: terms?: EncyclopediaTerm[]

// content/de/lexikon-verweise.ts (spielbezogen, darf Befehlsnamen enthalten)
export const LEX_GATES: Record<string, HandbookId>;          // 'ip-dns#ping' → 'ip-router'
export const COMMAND_TERMS: Partial<Record<GameCommand | 'verbinde' | 'trennen', string>>; // 'kill' → 'prozesse#prozesse-beenden'
```

- `ArticleView` zeigt nach „Vertiefung“ und vor „Im echten Leben“ den Abschnitt „Begriffe“ (`<section aria-labelledby>`). Jeder Begriff ist `<section id="enc-<artikel>-<begriff>">` mit Überschrift eine Ebene unter „Begriffe“. Die Begriffe sind immer aufgeklappt, damit ein Sprungziel nie verborgen ist.
- Die Suche (`searchArticles`) durchsucht auch Titel und Stichwörter der Begriffe. Ein Treffer zeigt den Artikel mit dem Zusatz „Begriff: Ping“, die Auswahl springt zum Begriff.
- `COMMAND_TERMS` liegt bewusst außerhalb der Artikel. So bleibt der Spoiler-Test der Artikel unverändert streng, und `lexikon kill` funktioniert trotzdem.

### D7 Terminal: `lexikon <begriff>` und `man` (Empfehlung F5)

- `lexikon` ist verfügbar, sobald `help` verfügbar ist. Das wird abgeleitet und nicht in den freigeschalteten Befehlen gespeichert, deshalb gibt es keine Migration. `man` ist ein Alias.
- Auflösung: Zuerst wird `COMMAND_TERMS[arg]` geprüft, dann ein Begriff oder Artikel über die Suche (genau ein Treffer). Ohne Argument oder bei mehreren bzw. keinen Treffern öffnet sich die Übersicht mit dem Suchbegriff.
- Ist das Ziel noch nicht freigeschaltet (D5), öffnet sich ebenfalls die Übersicht mit dem Suchbegriff. Das ist kein Fehler und kein Fehlversuch, das Lexikon ist ja offen. Es gibt nur keinen Sprung, der auf den Spielfortschritt verweist.
- Ausgabe: eine Zeile `lexikon.open` („Lexikon geöffnet: Ping“). Die Terminal-Komponente ruft `openLexikon` mit dem Eingabefeld als `opener` auf. Die Zeile landet wie jede andere im Terminal-Verlauf (Schlüssel und Parameter), das Format ändert sich nicht.
- `help <befehl>` hängt, wenn `COMMAND_TERMS` einen Eintrag hat, die Zeile „Mehr im Lexikon: lexikon <befehl>“ an. Im Stil user ist `lexikon <befehl>` darin als Vorschlag anklickbar, wie es die Spec „Befehle zum Anklicken“ vorsieht.
- Fokus (Browser-Befund B2): Aus dem Terminal geht der Fokus auf den Inhalt des Lexikons, also die Überschrift von Artikel bzw. Begriff, in der Übersicht die Trefferzahl. Ins Suchfeld geht er nie, deshalb landet Weitertippen nicht in der Suche. Die Ausgabe sagt „… Esc bringt dich zurück ins Terminal.“, und Escape gibt den Fokus an die Eingabezeile zurück. Den Fokus im Terminal zu lassen, wurde verworfen: Fokus holt ein Fenster nach vorn, das Terminal würde das Lexikon sofort wieder verdecken. Außerdem hörten Screenreader-Nutzer:innen den Inhalt nicht.
- Im Terminal-Log selbst gibt es keine Verweise. Inline-Knöpfe in der Ausgabe würden die Tab-Reihenfolge zwischen Eingabe und Log stören.
- Lesebudget: Die Pflichtwege der Missionen tippen weder `help <befehl>` noch `lexikon`. Die Zeilen erscheinen also nicht im Budget.
  > Umsetzung: Das Budget von Mission 2 zählt „help ls“ (Erklärung und Beispiel) als Pflichtteil. Die neue Zeile „Mehr im Lexikon: lexikon ls“ (5 Wörter) zählt dort mit; dafür ist `term.example.ls` kürzer („… zeigt auch versteckte Punkt-Dateien.“, Review S3). Mission 2 steht damit bei 899.

### D8 Kryptolabor und Netzwerkkarte: Knopf ohne Zusatztext

Jeder Reiter im Kryptolabor („Caesar-Rad“ → `caesar`, „Häufigkeit“ → `haeufigkeitsanalyse`, „Prüfsumme“ → `pruefsumme-vergleichen`, „Schlüssel“ → `entschluesseln`) und jede Aktion im Detailfeld der Netzwerkkarte („Anpingen“ → `ping`, „Scannen“ → `portscan`, „Einstellungen“ und „DNS ändern“ → `router-verwaltung`) bekommt neben ihrer Beschriftung einen kleinen Knopf 📖.

- Der zugängliche Name lautet „{Werkzeug} im Lexikon nachschlagen“, der Tooltip gleich.
- Es gibt keinen sichtbaren Text, also keine neuen Wörter im Lesebudget.
- Ist das Ziel noch nicht freigeschaltet, fehlt der Knopf.

### D9 Darstellung und Barrierefreiheit

- Ein Verweis ist ein `<button type="button" class="lex-link">` mit dem Linktext als Inhalt und einem kleinen 📖 als `aria-hidden`-Zusatz. Der zugängliche Name lautet „{Linktext}, im Lexikon nachschlagen“ (`aria-label`), damit Screenreader ihn als Spiel-Verweis erkennen. Externe Links tragen weiter „öffnet neuen Tab außerhalb des Spiels“.
- Optik: gepunktete Unterstreichung in `--c-accent` und 📖 hinter dem Wort. Das unterscheidet ihn von externen Links (↗) und von Phishing-Linkzielen im Postfach. Der Kontrast ist AA auf Blasen-, Mail- und Fensterflächen und wird in `theme.test.ts` geprüft. Der Fokusring ist wie bei allen Knöpfen sichtbar.
- Chat: Verweise erscheinen erst, wenn die Blase fertig getippt ist. Vorher steht der Klartext, deshalb springt nichts. Die Live-Region sagt den Klartext an (der Knopfinhalt ist der Linktext).
- Tastatur: Verweise liegen in normaler Tab-Reihenfolge. Enter und Leertaste öffnen.
- Schriftgröße: `em`-basiert, der Umbruch innerhalb der Zeile ist erlaubt (`white-space: normal`).

### D10 Wo Markup erlaubt ist und wo nicht

- **Erlaubt:** `TEXTS` für Chat-Nachrichten (nicht `choice.*`), `MAILS[*].body`, `HANDBOOK[*].short`/`deep`, Antworten in `ask.ts`.
- **Verboten:** Wahlen, Aufgabentexte (`task`), Tipps und Hinweisstufen, Toasts, Benachrichtigungen, Bericht, Check, Overlays, `ui.ts`, Pinnwand-Karten, Dateiinhalte, Terminal-Ausgaben und das Postfach der Kiste (`postfach.ts`). Dort wird geübt, Links zu misstrauen.
- **Klartext-Pflicht:** Überall, wo ein Spieltext als String weitergereicht wird (Vorschau in der Mail-Liste, Benachrichtigung am Smartphone, Ansage, `document.title`, Wortzählung, Spoiler-Tests), steht `plainText`.
- Tests:
  - (a) Content-Test: Markup nur in erlaubten Feldern.
  - (b) UI-Test: Szenen aller Missionen rendern, im Text des DOM kommt nie `[[` oder `]]` vor.
  - (c) Jedes Ziel löst auf.
  - (d) Regeln aus D2.
  - (e) Freischaltung: Beim Durchspielen (`playM2`/`playM3`/`playM4`, Prolog/M1-Helfer) ist an jeder neuen Nachricht und Mail das `gate` jedes Verweises bereits in `state.handbook`.
  - (f) Lesebudgets: Sie werden mit `plainText` gezählt und sind gleich wie vor dem Change (M2/M3/M4 mit festem Erwartungswert aus dem Stand vor der Umsetzung, M4 = 895).

### D11 Fragen an Nyx (nach `add-orientierung-und-hinweise`)

- Neue Kategorie „Begriff“ in `answerFor`. Sie steht nach „persönliche Daten“ und „Treffen/Telefon/Foto/Alter“ (Schutz geht vor) und vor „Grüße“.
- Sie greift bei Fragen wie „was ist/heißt/macht …“ oder „wie funktioniert …“ mit einem Begriff aus `LEX_GATES`/`COMMAND_TERMS` oder einem Artikel-Stichwort.
- Antwort: ein fester Satz je Stil mit Verweis, z. B. „Gute Frage! Das steht im Lexikon: [[ip-dns#ping|Ping]].“
- Ist der Begriff noch nicht freigeschaltet, kommt eine freundliche Antwort ohne Verweis: „Dazu kommen wir noch. Im Lexikon kannst du jederzeit stöbern.“ Sie verrät nichts über die Mission.
- Keine Speicherung, keine Wirkung auf den Spielstand (wie D14 dort).

### D12 Kein Speichern, keine neue Spielstand-Version

Fensterzustand, Ziel, Suchbegriff, Rücksprung und hervorgehobener Begriff sind React-Zustand. `state.apps` bekommt `lexikon` nicht. `lexikon` und `man` werden aus `help` abgeleitet. Die Terminal-Zeile `lexikon.open` nutzt das bestehende Zeilenformat. Ein Test vergleicht den Export-Code vor und nach: drei Verweise öffnen, `lexikon ping` tippen, Fenster schließen.

### D13 Berührungspunkte mit den parallelen Changes

**`add-orientierung-und-hinweise`** (Branch `claude/plan-orientierung-1931c2`, Spielstand v10):

| Thema dort | Berührung | Regel für diesen Change |
|---|---|---|
| D4/D5 Vorrangregel, „Neu“, Leuchten | neues Symbol „Lexikon“ | nie `attn`, nie „Neu“; zählt nicht zu „höchstens ein leuchtendes Symbol“ |
| D1/D3 Aufgabenanzeige (`task`) | Aufgabentexte | kein Markup (D10), Test |
| D9/D10 Taskleiste, `.taskbar-item`, 1024 × 768 „Sehr groß“ | zusätzlicher Fensterknopf „Lexikon“ | Eine Zeile ohne Scrollbalken (Review S4/B1): Bei Platzmangel zeigen die Knöpfe nur das Symbol, der Name steht als `aria-label`/`title` dran. Reicht das nicht, gibt es „+N“ mit einer Liste der übrigen Fenster (Pfeiltasten, Escape, Fokus zurück); das aktive Fenster bleibt direkt sichtbar. Regel in `src/ui/taskbarFit.ts`. Browser: 12 Fenster, 1024 × 768, „Sehr groß“ ergibt 3 Symbole und „+9“. |
| D13 Gelesen-Zustand im Chat (vorderes Fenster) | Verweis holt das Lexikon nach vorn | gewollt: Nachrichten danach gelten erst beim Zurückkehren als gelesen; Fokus-Rückgabe (D4) führt zurück |
| D14 Fragen an Nyx (`ask.ts`, `answerFor`) | Begriffsfragen | neue Kategorie nach den Schutzkategorien (D11) |
| D16 eigenes vs. fremdes Gerät (`device-context`) | Lexikon-Fenster | gehört immer zum eigenen Laptop, keine Fremdgerät-Markierung, auch während einer Sitzung |
| D17 Bericht als Mail (F7 = B: App „Bericht“ entfällt, Formular „Bericht verfassen“ in der Mail-App) | Mail-App | Mails und Antwort-Mails dürfen Verweise tragen (D10). Das Formular in der Mail-App nicht. Es gibt keine eigene Bericht-App, die einen Knopf oder `GameText` bräuchte. |
| D18 Pinnwand-Gruppen | Karten | kein Markup |
| Hinweis-System (einheitliche Hinweise) | Hinweisstufen | kein Markup; Stufe 1 verweist weiter aufs Handbuch |
| Spielstand v10 | – | keine weitere Version nötig |

**`add-anmeldung-fremde-geraete`** (umgesetzt und archiviert, Spielstand v11):

> Stand auf `main` (Task 1.2): Der Artikel heißt `passwort-manager-fernzugriff` („Passwort-Manager und Fernzugriff“), sein Handbuch-Eintrag `passwort-manager` („Passwort-Manager und geteilte Zugänge“, freigeschaltet im Beat `m9-pwmanager` am Ende von Mission 1). Verweise auf den Artikel nutzen `passwort-manager` als `gate`. `COMMAND_TERMS` ordnet `verbinde` und `trennen` (samt Aliassen) diesem Artikel zu. Dieser Change legt dafür keine eigenen Begriffe an.


| Thema dort | Berührung | Regel für diesen Change |
|---|---|---|
| Artikel „Passwort-Manager und Fernzugriff“ | Lexikon-Inhalt | Kein eigener Begriff zu Passwort-Manager, Hauptpasswort, Zugang teilen oder Fernzugriff. Verweise zeigen auf deren Artikel (ID aus deren Umsetzung). Falls er Sprungziele braucht, nutzt er `terms` aus D6 mit eigenen IDs. Unser Change legt dafür nichts an. |
| Handbuch „Passwort-Manager und geteilte Zugänge“ (A2 = B: Einführung schon am Ende von Mission 1) | `gate` | Verweise auf deren Artikel nutzen diesen Eintrag als `gate`. Sie sind also schon ab dem Ende von Mission 1 aktiv. Der Freischaltungs-Test (D10 e) deckt deshalb auch den M1-Helfer ab. |
| Befehle `verbinde`, `trennen` (Aliasse `exit`, `logout`, `abmelden`) | `COMMAND_TERMS`, `help` | `verbinde`/`trennen` → deren Artikel; `lexikon verbinde` öffnet ihn |
| `ssh`/`telnet` verweisen auf `verbinde` | gesperrte Werkzeuge | unverändert; kein Lexikon-Verweis in Sperrmeldungen |
| Prompt `ag@ag-pc`, Fern-Apps ohne Anmeldung | Lexikon-Fenster | Lexikon ist lokal und immer verfügbar, auch ohne Anmeldung |
| Lesebudgets M2–M4 werden dort gekürzt | Budget-Test | Erwartungswerte erst **nach** deren Merge festschreiben (Task 1.1) |
| Artikel „Passwörter und Passphrasen“ nennt Passwort-Manager in „Im echten Leben“ | Dopplung | unverändert, kein neuer Begriff |

### D14 Reihenfolge der Umsetzung

Nach dem Merge beider Changes:
1. Lesebudgets und Ausgangswerte festhalten.
2. Logik (`lexikon.ts`) und Datenmodell mit Tests.
3. Lexikon-Inhalte (Begriffe) mit Spoiler- und Längentests, Lektorat.
4. UI (Fenster, Kontext, Verweis-Komponente, Handbuch ohne Reiter, Smartphone-Dialog).
5. Markup in den Spieltexten mit Freischaltungs-Test.
6. Terminal, Kryptolabor und Netzwerkkarte, Nyx-Fragen.
7. Browser-Check.

## Risks / Trade-offs

- [Markup rutscht als `[[…]]` in einen String-Kanal] → `plainText` an allen String-Ausgängen und ein UI-Test über alle Szenen (D10 b). Code-Review prüft neue Stellen mit `t(`.
- [Zu viele Verweise lenken ab, Kinder klicken weg statt zu spielen] → Dichte-Regeln (D2), Fenster statt Seitenwechsel, Fokus-Rückgabe. Im Kinder-Playtest wird beobachtet, wie oft Verweise geklickt werden und ob die Spieler:in den Faden verliert.
- [Verweise im Chat verwechselt mit Phishing-Links] → eigene Optik mit 📖 und Button statt Link, nie im Postfach der Kiste, Nyx-Satz im Handbuch „Spiel-Verweise öffnen nur das Lexikon“ (in Task 4.x prüfen, ob das ohne Budgetwirkung geht, sonst weglassen).
- [Desktop-Symbol widerspricht der Entscheidung vom 2026-12-12] → mit F2 (A) am 2026-12-13 ausdrücklich aufgehoben. ENTSCHEIDUNGEN.md wird bei der Umsetzung nachgetragen (Task 7.2).
- [Begriffe ohne Spielbefehle wirken für Kinder abstrakt] → Der Terminal-Befehl `lexikon <befehl>` und die 📖-Knöpfe bauen die Brücke. Die Begriffe nennen die echten Fachwörter (Ping, Traceroute, Portscan, Pipe).
- [Lesebudget M4 bei 895/900] → Verweise fügen keine Wörter hinzu (Linktext = vorhandenes Wort). Knöpfe haben keinen sichtbaren Text. Ein Test schreibt die Werte fest.
- [Der Anmelde-Change ändert die Artikel-ID oder bringt keinen Artikel] → `COMMAND_TERMS` für `verbinde`/`trennen` nur, wenn der Artikel existiert. Test (c) schlägt sonst fehl, die Task nennt den Fall.
- [Fokus-Rückgabe zu einem Element, das inzwischen weg ist (Chat neu gerendert)] → Rückfall auf die Desktop-Fokuslogik, getestet.

## Migration Plan

Keine Datenmigration: Spielstand und Export-Code bleiben gleich (D12). Ein Rollback ist ein Revert des Merges, gespeicherte Stände sind nicht betroffen.

## Open Questions

Keine. F1–F5 sind am 2026-12-13 nach Empfehlung (A) entschieden (`docs/reviews/2026-12-13-plan-lexikon-links-fragen.md`). F2 (A) hebt die Entscheidung vom 2026-12-12 „kein eigenes Desktop-Symbol“ auf. Zur Nachverfolgung steht hier, was sich bei einer anderen Antwort geändert hätte:

- **F1 (Form):**
  - (B) ersetzt D1 und die Tasks 4.x durch eine Begriffsliste mit automatischer Erkennung. Die Spec „Verweise im Spieltext“ ändert sich.
  - (C) streicht Inline-Verweise, stattdessen gibt es einen Kasten je Nachricht. Die Lesebudget-Spec muss dann Ausnahmen erlauben.
- **F2 (Desktop-Symbol):**
  - (B) streicht das Symbol (Spec `fake-desktop`, Task 3.2).
  - (C) behält den Handbuch-Reiter und streicht das Lexikon-Fenster (`handbook` bleibt unverändert, D3/D4 öffnen die Handbuch-App).
- **F3 (Dichte):**
  - (B) „erstes Vorkommen je Text“ lockert D2.
  - (C) „nur Handbuch und Mails“ streicht die Chat-Verweise und D11.
- **F4 (Freischaltung):**
  - (B) blendet Begriffe im Spiel bis zur Freischaltung aus. Das ändert die Spec „Jederzeit erreichbar“ und verlangt eine zweite Fassung der Suche.
  - (C) streicht `gate` und Test (e).
- **F5 (Terminal):**
  - (B) nur die Hinweiszeile bei `help`, ohne Befehl.
  - (C) keine Terminal-Anbindung. In beiden Fällen entfallen die `terminal`-Spec und Gruppe 6 teilweise.
