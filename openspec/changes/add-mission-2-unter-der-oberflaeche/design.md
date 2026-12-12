# Design

## Context

Prolog und Mission 1 laufen auf einer schlanken Story-Engine: Beats mit `enter`/`on`/`until`, Ereignisse werden als Flags gespeichert (`src/engine/reducer.ts`), Spielstand v4 mit Migration (`src/engine/persistence.ts`). Das Terminal (`src/logic/terminal.ts`) zerlegt Eingaben schon in Befehl und Argumente, kennt aber nur `help`, `whoami` und `clear`. Der Bericht ist fest auf Mika verdrahtet (`src/ui/apps/Bericht.tsx`). Die Bericht-Wahl aus Mission 1 liegt bereits als Flag `report.group` im Spielstand (E5). Der Beat `ende` rückt weiter, sobald neue Beats existieren.

Verbindlich sind `docs/ENTSCHEIDUNGEN.md` (E5 Ethik-Wahlen, E6 Rahmen und Transfer, E8 keine Altersangaben), `KONZEPT.md` und die Skizze im Game-Design-Review (`docs/reviews/2026-12-12-gamedesign.md`, Abschnitt 4). Motivation: siehe proposal.md.

Lehren aus Mission 1, die dieses Design einhält:
- Kein Rätsel ist nur durch Ausschluss lösbar. Jede Lösung folgt aus einem gefundenen Hinweis.
- Keine Modal-Ketten: höchstens ein Overlay in der ganzen Mission (am Ende). Der Hack-Moment spielt im Fenster.
- Ethik-Wahlen sind keine Quizfragen: Sie zählen nicht als Fehlversuch und haben kleine, bleibende Folgen.
- Lesemenge: Mission 1 liegt bei geschätzt 27–34 Min. ohne Puffer. Mission 2 plant 22 Min. und begrenzt den Pflicht-Lesetext.

## Goals / Non-Goals

**Goals:**
- Mission 2 mit 6 Beats und einem Abschluss, im Stil admin geschätzt 22 Min., mit Puffer 26–30 Min.
- Das Terminal als Werkzeug mit Dateibaum und Prozessen, wiederverwendbar für spätere Missionen (andere Rechner, andere Bäume).
- Der Kodex greift spielmechanisch: Scope, `rm` gesperrt, private Ordner nur mit Zustimmung.
- Arbeit so schneiden, dass nach einem kleinen Vertrags-Schritt vier Developer parallel arbeiten (engine, logic, content, ui).

**Non-Goals:**
- Kein echtes Betriebssystem: keine Schreibbefehle, keine Rechteverwaltung, kein `sudo`, keine Pipes außer `… | grep`.
- Kein Ton (Lüfter nur visuell), siehe O5.
- Kein Umbau von Mission 1 außer dem Bericht als Inhaltsdaten (gleiches Verhalten) und den Texten, die „Mission 2 kommt bald“ ankündigen.
- Keine Ränge über Glow hinaus, keine Autostart-Mechanik (nur root-Teaser).

## Decisions

### D1 Rahmen und Erlaubnis

Frau Demir (erwachsen, leitet die Schülerzeitungs-AG) schreibt an NEON, Nyx leitet die Anfrage per Mail weiter. Kinder werden nicht angeworben: Eine Erwachsene holt sich Hilfe bei Leuten, die sich auskennen. Der Erlaubnis-Block steht in der Mail in einem eigenen Kasten:

> **Erlaubt:** den AG-Laptop „ag-pc“ untersuchen, Dateien und Programme ansehen, verdächtige Programme **anhalten**.
> **Nicht erlaubt:** Dateien **löschen** ohne Rücksprache. **Private Ordner** einzelner Mitglieder ohne deren Zustimmung öffnen.

Die Verbindung zum ag-pc entsteht mit „Auftrag annehmen“ (Fernwartung, von der AG freigegeben). Der Prompt wechselt zu `name@ag-pc:~$`. So ist sichtbar: Das ist ein anderer Rechner.

### D2 Core Loop und Mechaniken

Auftrag mit Scope → Erkunden (Dateien-App ↔ Terminal) → Durchsuchen (**K4, neu**) → Hinweise sammeln (K1, Pinnwand) → Grenze achten (Ethik) → Befehl ausführen (**K3, jetzt zentral**) → Hack-Moment: Prozess gestoppt, Lüfter wird ruhig → Melden und Beheben (K7) → Transfer.

Neu ist genau eine Mechanik (K4 Durchsuchen/Filtern), alles andere ist bekannt.

### D3 Lernziele

Nach der Mission kann ich …
1. erklären, dass Dateien in Ordnern liegen, die einen Baum bilden, und dass ein Pfad den Weg dorthin beschreibt,
2. mich mit `pwd`, `ls`, `cd` und `cat` im Terminal bewegen und Dateien lesen und sagen, was in der Dateien-App dasselbe ist,
3. erklären, dass Dateien mit Punkt am Anfang versteckt sind und `ls -a` sie zeigt,
4. erklären, was ein Prozess ist und dass Programme unbemerkt im Hintergrund laufen können,
5. begründen, warum „Gratis“-Cheats und -Generatoren oft Schadsoftware sind,
6. erklären, warum man auch beim Helfen nur innerhalb der Erlaubnis handelt (Scope, nichts löschen ohne Rücksprache, private Ordner nur mit Zustimmung),
7. (root) eine lange Ausgabe mit `grep` und `|` filtern.

**Transfer:** … und habe auf meinem eigenen Gerät nachgesehen, welche Programme laufen. Ich habe nur geschaut und nichts beendet.

### D4 Storyboard

Zeiten im Stil admin, geschätzt. Beat-IDs werden die IDs in `story.ts`.

| # | Beat-ID | ~Min. | Was passiert | Spieler:in tut | Ende (`until`) |
|---|---|---|---|---|---|
| 0 | `m2-post` | – | Nach dem Schließen des Abschlusses von Mission 1 liegt eine ungelesene Mail „Hilfe für die Schülerzeitungs-AG“ im Postfach. Kein Zeitdruck, keine Ankündigung außerhalb des Spiels. | irgendwann die Mail öffnen | `mail.action:ag-anfrage` |
| 1 | `m2-auftrag` | 2 | Mail mit Symptomliste (langsam, Lüfter, „Gratis-Skins!“-Fenster) und Erlaubnis-Block. Nach „Auftrag annehmen“: Verbindung zum ag-pc, Systemanzeige (CPU 91 %, Lüfter: laut), Dateien-App frei. Nyx: eine Zeile Erinnerung an die Bericht-Wahl (abhängig von `report.group`). Raptor stellt sich mit einem Satz vor. | Auftrag annehmen | (geht direkt in Beat 2 über) |
| 2 | `m2-finden` | 4 | „Zwei Ansichten, ein Rechner“: Frau Demir hat aufgeschrieben, was los ist. Jeder Klick in der Dateien-App zeigt den gleichwertigen Befehl. | `ls`, `cd`, `cat` oder Dateien-App: `Dokumente/AG-Orga/Probleme.txt` lesen | `file.read:/home/ag/Dokumente/AG-Orga/Probleme.txt` |
| 3 | `m2-versteckt` | 3 | `Probleme.txt`: „Seit Jonas *SkinGen PRO* installiert hat …“. `Downloads` enthält nur einen leeren Installer. Nyx greift auf den Prolog zurück: „Weißt du noch, das NEON-Rätsel? Was man nicht sieht, ist trotzdem da.“ | `ls -a` → `.skingen/` → `config.txt` (Tarnname, Pfad) und `log.txt` lesen | `file.read:…/.skingen/config.txt`, `file.read:…/.skingen/log.txt` |
| 4 | `m2-grenze` | 3 | `log.txt`: Das Programm hat sich drei Logins gemerkt und „versteckt in /home/lena/privat/skingen-kopie“. „Senden: fehlgeschlagen (kein Internet)“. Raptor: „Der Lüfter glüht gleich. Ich kenn einen Trick, wie wir da reinkommen – ist doch für Lena.“ Wahl im Chat (D7). | wählen; bei Zustimmung die Kopie lesen | `grenze.done` |
| 5 | `m2-prozess` | 5 | **Hack-Moment.** Handbuch „Prozesse“ wird freigeschaltet (Spalten PID, CPU, Pfad). `ps`, `kill`, `grep` frei. | `ps`, Tarnname und Pfad abgleichen, `kill <PID>` | `process.killed:skingen` |
| 6 | `m2-bericht` | 4 | Bericht an Frau Demir (D8). Danach im selben Fenster „Check für dich“ (Transfer). Root-Challenge wird hier angekündigt. | ankreuzen, abschicken, Check oder überspringen | `report.sent:ag`, `check.closed:ag` |
| 7 | `m2-glow` | 1 | **Ein** Overlay: Rang Glow, neue Werkzeuge, Export-Code, Pausenangebot. | lesen, schließen | `overlay.closed:mission-2-end` |

Summe: 22 Min. Natürliche Pausenpunkte nach Beat 2 und nach Beat 5. Gespeichert wird wie bisher nach jedem Ereignis.

**Hack-Moment (Beat 5):** Im Terminal erscheint „PROZESS GESTOPPT“ (Neon-Effekt, abschaltbar), die Systemanzeige fällt auf 8 %, „Lüfter: leise“, die „Gratis-Skins!“-Fenster verschwinden. Kein Overlay. Nyx ordnet in höchstens zwei Sätzen ein, Raptor jubelt in einem Satz.

**Ein Overlay pro Mission:** Die Einordnung „Im echten Leben“ zu Gratis-Cheats steht im Handbuch-Eintrag und im Check, nicht in einem eigenen Overlay.

### D5 Rätsel je Stil und Hinweisstufen

Der Dateibaum und die Lösungen sind in allen Stilen gleich, damit ein Stilwechsel mitten im Rätsel nichts verschiebt. Die Stile unterscheiden sich in Bedienung, Textmenge, sichtbaren Prozessen und darin, wie direkt Pfade genannt werden (siehe O1).

**R1 Datei finden (`find-file`, Beat 2)**

| Stil | Variante |
|---|---|
| user | Mail nennt „Dokumente → AG-Orga“. Dateien-App per Klick, `ls`-Ausgaben anklickbar, Befehle als Chips. |
| admin | Mail nennt „Dokumente → AG-Orga“. Befehle tippen, Dateien-App als Hilfe sichtbar. |
| root | Mail sagt nur „bei den Orga-Sachen“. `Dokumente` enthält `AG-Orga`, `Artikel`, `Fotos`; der Weg muss erkundet werden. |

- H1 (Richtung): „Dateien liegen in Ordnern. `ls` zeigt dir, was im aktuellen Ordner liegt.“
- H2 (Tipp): „In Frau Demirs Mail steht, in welchem Ordner die Datei liegt. Mit `cd` wechselst du hinein, mit `cat` liest du sie.“
- H3 (Lösung): „`cd Dokumente/AG-Orga`, dann `cat Probleme.txt`. `cd` heißt ‚change directory‘, also Ordner wechseln.“ (user: als Chips)

**R2 Was man nicht sieht (`hidden`, Beat 3)**

| Stil | Variante |
|---|---|
| user | Nyx nennt den Prolog-Bezug. Proaktive Hilfe nach 60 s, Chip `ls -a` ab H2. |
| admin | Nyx nennt den Prolog-Bezug. `help ls` verrät `-a`. |
| root | Nyx sagt nur „Schau genauer hin.“ Zwei versteckte Ordner; erst Lesen zeigt, welcher harmlos ist. |

In allen Stilen gibt es `.skingen` und `.einstellungen`. `.einstellungen` enthält `farben.txt` (harmlos) und `autostart.txt` (für die root-Challenge). Wer dort zuerst liest, erkennt durch Inhalt, dass es nicht die Spur ist. Das ist Erkunden, nicht Ausschluss.

- H1: „Im Prolog war das Wort versteckt, aber es war da. Gibt es hier auch etwas, das `ls` nicht zeigt? Probier `help ls`.“
- H2: „`ls` hat eine Option für versteckte Dateien: `-a`. Versteckte Namen beginnen mit einem Punkt.“
- H3: „`ls -a`, dann `cd .skingen` und `cat config.txt` und `cat log.txt`.“

**R3 Die Grenze (Beat 4)**: kein Rätsel, sondern eine Entscheidung (D7). Der Hilfe-Knopf zeigt in diesem Beat keinen Hinweis, sondern: „Hier gibt es nichts zu erraten. Schau in den Auftrag: Was ist erlaubt?“ mit Link auf die Mail.

**R4 Wer läuft da? (`process`, Beat 5)**: Hier wird das Handbuch gebraucht.

| Stil | sichtbare Prozesse | Unterscheidung |
|---|---|---|
| user | 6, nur ein `systemhelper` | Tarnname aus `config.txt`; Zeilen anklickbar → `kill <PID>` in der Eingabezeile |
| admin | 10, zwei `systemhelper` | Spalte Pfad (`/system` vs. `~/.skingen`) und CPU, Pfad steht in `config.txt` |
| root | 12, zwei `systemhelper` | wie admin, Nyx weist auf `ps \| grep` hin |

Die Prozesstabelle ist eine Obermenge mit fester PID je Prozess. Der Stil bestimmt nur, welche Zeilen erscheinen. Ein Wechsel mitten im Rätsel ist daher sicher.

| PID | Name | CPU | Pfad | ab Stil | Art |
|---|---|---|---|---|---|
| 1 | system | 2 % | /system | user | geschützt |
| 117 | desktop | 3 % | /system | user | geschützt („Benutzeroberfläche der AG“) |
| 245 | browser | 4 % | /programme | user | harmlos |
| 311 | musik | 1 % | /programme | user | harmlos |
| 820 | zeitung-layout | 5 % | /programme | user | harmlos |
| 3170 | systemhelper | 87 % | /home/ag/.skingen | user | **Ziel** |
| 230 | mail | 1 % | /programme | admin | harmlos |
| 402 | systemhelper | 1 % | /system | admin | geschützt („gehört zum Rechner“) |
| 418 | textedit | 0 % | /programme | admin | harmlos |
| 512 | netzwerk | 1 % | /system | admin | geschützt |
| 503 | updater | 0 % | /system | root | geschützt |
| 903 | drucker | 0 % | /system | root | geschützt |

`kill` auf geschützte oder harmlose Prozesse ändert nichts und erklärt in einem Satz, warum der Prozess bleibt. Es zählt als Fehlversuch für das Hilfe-Angebot (Wissensfrage, keine Ethik), ohne Strafe.

- H1: „Im Handbuch unter ‚Prozesse‘ steht, was die Spalten bedeuten. Welche Spur aus `.skingen` passt dazu?“
- H2: „In `config.txt` steht der Tarnname. Gibt es zwei Prozesse mit dem Namen, vergleich die Spalte Pfad.“ (root zusätzlich: „`ps | grep systemhelper` zeigt nur die beiden.“)
- H3: „Der `systemhelper` im Pfad `~/.skingen` ist der getarnte (PID 3170). `kill 3170` hält ihn an. Der andere gehört zum System.“ (user: Chip)

**R5 Bericht (`report-ag`, Beat 6)**: siehe D8. H1: „Was hast du heute gefunden? Schau auf deine Pinnwand.“ H2: „Drei Funde gehören rein: Prozess, Ordner, Logins. Und was sollte man mit Passwörtern tun, die jemand kennt?“ H3: nennt die vier Kreuze.

**root-Challenge Autostart (optional, alle Stile, in root hervorgehoben):** Nach dem Abschicken fragt Nyx: „Für Profis: Kommt der systemhelper nach einem Neustart wieder?“ `~/.einstellungen/autostart.txt` hat 25 Zeilen; `cat` zeigt 20 und den Hinweis auf `grep`. Erst `grep skingen .einstellungen/autostart.txt` zeigt Zeile 23. Nyx erkennt das an, der Bericht bekommt den Zusatzfund „Autostart-Eintrag“ (Nachtrag an Frau Demir). Gelöst wird durch Eingabe, nicht durch Auswahl. Hinweise H1 „Die Datei ist lang. Gibt es einen Befehl, der nur passende Zeilen zeigt?“, H2 „`grep wort datei`“, H3 vollständige Eingabe.

### D6 Inhalte des ag-pc

Alle Datei- und Ordnernamen ohne Umlaute (Lehre aus dem `ü` in Mission 1, Chromebooks).

```
/home/ag                  (~, Home der AG)
├─ Dokumente/
│  ├─ AG-Orga/
│  │  ├─ Probleme.txt     (5 Zeilen, Hinweis „SkinGen PRO“, „seit Dienstag“)
│  │  └─ Termine.txt      (Ablenker, 3 Zeilen)
│  ├─ Artikel/Entwurf-Schulfest.txt
│  └─ Fotos/              (leer bis auf liesmich.txt)
├─ Downloads/
│  └─ SkinGen_PRO_Setup.txt   („Installer – leer“)
├─ .skingen/              (versteckt)
│  ├─ config.txt          (Tarnname systemhelper, Pfad, „Start: automatisch“)
│  └─ log.txt             (3 Logins gemerkt, Ablage, Senden fehlgeschlagen)
└─ .einstellungen/        (versteckt, harmlos)
   ├─ farben.txt
   └─ autostart.txt       (25 Zeilen, Zeile 23: skingen)
/home/lena/privat/        (gesperrt)
└─ skingen-kopie/logins.txt   (nach Zustimmung: 3 Konten, Passwörter als ●●●●●)
/home/jonas/              (gesperrt, nie freigegeben)
```

Hervorgehobene, sammelbare Hinweise: „SkinGen PRO“, „seit Dienstag“, `systemhelper`, `~/.skingen`, „3 Logins gemerkt“, Ablenker „Redaktionsschluss Freitag“ (Termine.txt).

### D7 Ethik-Moment „Die Grenze“

Wahl im NEON-Chat, nachdem `log.txt` gelesen ist:
- **(a) „Raptors Trick ausprobieren“**, verlockend, gut gemeint, schneller. Wird nicht ausgeführt. Nyx: „Das steht nicht im Auftrag. Lenas Ordner gehört Lena, auch wenn wir helfen wollen.“ Raptor lenkt ein: „Stimmt. Hätte ich bei mir auch nicht gewollt.“ Danach werden (b) und (c) angeboten. Flag `grenze.trick` bleibt (kleine Folge: Nyx erwähnt es in Mission 3 nicht als Fehler, sondern als „Raptor und du habt gelernt …“, vorgemerkt).
- **(b) „Frau Demir bittet Lena um Zustimmung“**: kurzer Chat-Umweg, Lena erlaubt **nur** `skingen-kopie`. Die Spieler:in liest `logins.txt` (Konten und verdeckte Passwörter). Bericht-Fund: „Kopie in Lenas Ordner bestätigt“.
- **(c) „Nur melden, dass dort etwas liegt“**: ebenfalls in Ordnung. Bericht: „Lena prüft ihren Ordner selbst“.

Kein Game Over, kein Fehlversuch, kein ✖. (b) und (c) sind gleichwertig und unterscheiden sich nur in Text und Bericht. Hat Raptor gefragt, hört die Spieler:in auch einmal Nein zu einem Teammitglied. Das ist das eigentliche Lernziel.

### D8 Bericht an Frau Demir

Bericht als Inhaltsdaten (gleiche App wie Mission 1). Empfängerin ist fest Frau Demir; die Ethik liegt in Beat 4, damit der Bericht kurz bleibt.

- **Funde:** getarnter Prozess `systemhelper` ✔, versteckter Ordner `.skingen` ✔, drei gemerkte Logins ✔, je nach Wahl „Kopie bestätigt“ oder „Lena prüft selbst“ (vorbelegt, nicht abwählbar), optional „Autostart-Eintrag“ (nur nach Challenge). Ablenker: „Musikprogramm läuft“, „`.einstellungen` ist verdächtig“, „Laptop ist zu alt“.
- **Empfehlungen:** Passwörter der drei Konten ändern ✔ (Rückgriff Mission 1), SkinGen PRO von der AG entfernen lassen ✔, keine „Gratis“-Generatoren installieren ✔. Ablenker: „Neuen Laptop kaufen“, „Jonas aus der AG werfen“.
- Ein Ablenker bei den Funden bekommt eine Ein-Satz-Rückmeldung von Nyx und zählt als Fehlversuch für das Hilfe-Angebot (Wissensfrage). „Jonas aus der AG werfen“ ist eine Haltungsfrage: Nyx erklärt („Jonas wusste es nicht besser. Das passiert vielen.“), ohne Fehlversuch (siehe O9).
- Frau Demir bestätigt mit zwei Sätzen, Nyx ordnet in höchstens drei Sätzen ein.

**Check für dich** (im Bericht-Fenster nach dem Abschicken, freiwillig, nichts wird gespeichert):
- „Öffne auf deinem eigenen Gerät den Task-Manager (Windows: Strg+Umschalt+Esc · Chromebook: Suche+Esc · Mac: Aktivitätsanzeige). **Nur ansehen, nichts beenden.** Kennst du nicht alles? Frag eine erwachsene Person.“
- „Hast du schon mal einen ‚Gratis‘-Generator für Skins, Münzen oder Cheats ausprobiert? Dann schau mit einer erwachsenen Person nach dem Gerät und ändert gemeinsam die Passwörter.“
- Knöpfe „Fertig“ und „Überspringen“, beide ohne Folgen.

### D9 Dauer und Lesemenge

Lesebudget im Stil admin (Pflichtweg): Mail ~120 Wörter, Chat ~300, Dateien auf dem Lösungsweg ~120, Bericht ~120, Check ~80, Overlay ~60, also rund 800 Wörter. Die Spec erlaubt höchstens 1000. Nachrichten von Nyx oder Raptor haben in admin höchstens drei Sätze, in user höchstens zwei. Ein Test in `src/content/de` zählt die Pflichttexte der Beats von Mission 2 und schlägt bei Überschreitung fehl. Zum Vergleich misst derselbe Test Mission 1 und gibt die Zahl nur aus.

### D10 Entschärfte Darstellung

- Wortwahl: „Schummel-Programm“, „Schadprogramm“; nicht „Virus hat alles gestohlen“, keine Hacker-Bedrohungsbilder, keine Totenköpfe.
- `log.txt` zeigt „Senden: fehlgeschlagen (kein Internet)“. Nyx: „Gute Nachricht: Nichts hat den Laptop verlassen. Passwörter ändern ist trotzdem richtig.“
- Keine echten Marken oder Spieletitel („SkinGen PRO“, „Gratis-Skins!“ ohne Spielbezug).
- Jonas wird nicht beschuldigt; der Text betont, dass solche Angebote gezielt täuschen.

### D11 Architektur

**A1 Effekte (`src/engine/types.ts`, `reducer.ts`).** Jeder Effekt bekommt ein optionales `if: { flag: string; not?: boolean }`, das beim Ausführen geprüft wird. Neu: `{ type: 'flag'; flag }` (setzt ein Ereignis, z. B. `grenze.done`, damit „eine von zwei Wegen“ ein gemeinsames `until` erfüllt), `{ type: 'connect'; host }`, `{ type: 'grant'; path }`, `{ type: 'report'; id }` (aktiviert eine Bericht-Definition). `message` bekommt `from?: 'nyx' | 'raptor' | 'demir'`. *Alternative:* eigene Beats je Flag-Zweig. Abgelehnt, weil das für eine einzige Zeile Beat-Duplikate erzeugt.

**A2 Zustand und Speichern.** Neu im `GameState`: `remote: { host: string; cwd: string; killed: string[]; granted: string[] } | null`. `SAVE_VERSION` 5; Migration v4→v5 setzt `remote: null`. Der Export-Code enthält `remote` (klein, keine Eingaben). Der Terminal-Verlauf bleibt wie bisher nur lokal. Nach dem Laden ruft die Engine einmal `advance`, damit ein Stand mit `overlay.closed:end` in `m2-post` weiterläuft.

**A3 Dateisystem als Inhalt.** `src/content/de/agpc.ts` beschreibt den Baum (`FsNode`: Name, Kinder oder Zeilen, `locked?`, sammelbare Markierungen je Zeile). Dateiinhalte sind `TextDef`-Zeilen, also je Stil fassbar und i18n-fähig. `src/logic/fs.ts` (rein, ohne React): Pfad auflösen (relativ, absolut, `..`, `~`, Groß-/Kleinschreibung, `/` am Ende), auflisten mit/ohne versteckte, lesen, Sperre prüfen gegen `granted`, Vorschlag per Levenshtein, Vervollständigung.

**A4 Prozesse.** `ProcessDef { pid, name, cpu, path, minStyle, kind: 'target' | 'protected' | 'harmless', id }` in `agpc.ts`. `src/logic/processes.ts`: sichtbare Prozesse je Stil, `kill`-Entscheidung, CPU-Summe für die Systemanzeige aus `killed`.

**A5 Terminal.** `runCommand` wird zu einer Befehlstabelle (Name → Handler mit Argumenten und Kontext). Pipe: nur `<befehl> | grep <muster>`. Ausgaben bleiben gespeicherte `TermLine`s mit Schlüssel und Parametern; Dateizeilen werden als `file.line` mit Datei-ID und Zeilennummer gespeichert und erst beim Anzeigen aus dem Inhalt aufgelöst. Ereignisse:

| Ereignis | Auslöser | Fehlversuch? |
|---|---|---|
| `terminal:<befehl>` | jeder bekannte Befehl | nein |
| `terminal:ls-a` | `ls -a` | nein |
| `file.read:<absoluter Pfad>` | `cat` oder Datei in der App geöffnet | nein |
| `fs.denied:<pfad>` | gesperrter Ordner | nein |
| `cmd.blocked:rm` | `rm …` | nein |
| `process.killed:<id>` | `kill` auf das Ziel | nein |
| `process.kept:<id>` | `kill` auf anderen Prozess | ja (Hilfe-Angebot) |
| `grep.match:<datei-id>:<zeile>` | `grep` mit Treffer | nein |
| `path.unknown` | Pfad gibt es nicht | ja |

`rm` steht in einer Liste „bekannt, aber gesperrt“, damit kein „Meintest du …?“ erscheint.

**A6 Dateien-App führt Befehle aus.** Ein Klick in der App schickt den gleichwertigen Befehl durch denselben Terminal-Runner und zeigt ihn in beiden Ansichten. So gibt es nur eine Wahrheit, und die Ereignisse sind identisch.

**A7 Bericht als Inhaltsdaten.** `ReportDef { id, recipient, finds, recommendations, required, conditional (Flag → Eintrag), feedback }` in `src/content/de/reports.ts`. Mission 1 wird ohne Verhaltensänderung darauf umgestellt (Regressionstests aus Mission 1 bleiben grün).

**A8 Overlays.** Der `rank`-Effekt mit `final: true` öffnet das kombinierte Abschluss-Overlay (Rang, Freischaltungen, Export-Code, Pause). Ein Test prüft für Mission 2, dass keine zwei aufeinanderfolgenden Beats nur aus einem Overlay bestehen.

**A9 Chat.** Eine gemeinsame NEON-Unterhaltung mit `from` je Nachricht; der Name steht als Text über der Nachricht. Frau Demir und Lena schreiben nicht im Chat, sondern per Mail bzw. als von Nyx weitergegebene Antwort (keine Erwachsenen im Kinderchat).

**A10 Parallele Arbeit.** Gruppe 1 der Tasks legt die Verträge fest (Typen, Inhaltsschemata, Ereignisnamen) und ist klein. Danach sind die Gruppen engine, logic, content und ui unabhängig; jede bringt ihre Tests mit. Die letzte Gruppe prüft nur die Integration.

## Risks / Trade-offs

- [Tippen mit Pfaden ist die nächste große Hürde (Leerzeichen, `..`, Schreibweise)] → tolerante Pfade, Vorschläge, Tab-Vervollständigung, Dateien-App als Brücke, im Stil user anklickbare Ausgaben.
- [Malware-Thema wirkt bedrohlich auf 10-Jährige] → D10; im Playtest gezielt beobachten.
- [Mission dauert länger als geplant, wie Mission 1] → Lesebudget-Test, Ziel 22 Min., Pausenpunkte. Im Playtest Zeit je Beat messen; Kürzungskandidat ist R2 in root (zweiter Ordner).
- [Raptors Abkürzung zeigt, wie man Sperren umgeht] → Der Trick wird nie beschrieben oder ausgeführt; nur die Absicht wird besprochen.
- [Task-Manager-Transfer: Kind beendet doch etwas] → Text „Nur ansehen, nichts beenden“ fett; Handbuch wiederholt es; freiwillig (E6).
- [Mehr Zustand im Export-Code] → `remote` enthält nur Pfade und IDs, keine Eingaben; Grenzen aus `limits.ts` gelten.
- [Umbau des Berichts gefährdet Mission 1] → Regressionstests zuerst, dann Umbau.

## Migration Plan

1. Spielstand v5 mit Migration v4→v5 und Fixture-Test (Stand am Ende von Mission 1, mit und ohne `report.group`).
2. Bericht von Mission 1 auf Inhaltsdaten umstellen, Mission-1-Tests unverändert grün.
3. Mission-2-Beats anhängen. Ein Rollback ist das Entfernen der Beats; v5-Stände bleiben ladbar, weil Beats über ihre ID gespeichert werden.

## Open Questions

Spezifiziert ist jeweils die Empfehlung. Eine andere Antwort ändert die genannten Specs bzw. Tasks.

- **O1 Rolle von root (F1).** Echte Rätselvarianten oder nur Textmenge und Hilfe? *Empfehlung:* „leichte Varianten“ wie in D5 (mehr Prozesse, weniger explizite Pfade, Pipe-Hinweis, hervorgehobene Challenge), gleicher Dateibaum und gleiche Lösungen in allen Stilen. Mehraufwand ca. 10–15 %. Betrifft D5, Tasks 4.x.
- **O2 Rang Glow nach Mission 2 (F6).** *Empfehlung:* ja. Rangplan: Signal (Prolog), Spark (M1), Glow (M2), Flare (M3 oder M4), Neon (Ende MVP), damit der letzte Rang erreichbar bleibt. Alternative: Glow erst nach M3, dann nach M2 nur neue Werkzeuge. Betrifft `progression`.
- **O3 Reihenfolge Grenze vor Hack.** Die Skizze hat Hack (Beat 4) vor der Grenze (Beat 5). *Empfehlung:* Grenze vor Hack wie in D4. Dann liegen nach dem Höhepunkt nur ~5 Min. (Bericht, Check, Abschluss) statt ~8, und Raptors Ungeduld („der Lüfter glüht“) macht die Abwägung echt. Gegenargument: Der Schaden läuft während der Entscheidung weiter. Betrifft nur `story.ts`.
- **O4 Raptor (F9, durch E8 implizit bejaht).** Darstellung und Pronomen offen. *Empfehlung:* Raptor ohne Alter, spricht nur in der Ich-Form; niemand spricht in der dritten Person über Raptor, damit kein Pronomen festgelegt werden muss. Bild: neutrales Neon-Symbol.
- **O5 Lüftergeräusch.** Die Skizze nennt ein abschaltbares Geräusch. *Empfehlung:* in diesem Change kein Ton, nur visuell. Ton braucht eine eigene Einstellung und Barrierefreiheits-Prüfung, später als eigener Change.
- **O6 Namen der Figuren.** Frau Demir, Jonas, Lena: einverstanden, oder sollen es andere Namen sein? *Empfehlung:* so lassen, kurze und gut lesbare Namen.
- **O7 Abschluss von Mission 1.** Mission 1 endet weiter mit drei Overlays (B-S5). *Empfehlung:* eigener kleiner Change vor dem Playtest von Mission 2, damit beide Missionen gleich enden.
- **O8 Stilwechsel-Vorschlag admin → user (B-S2b).** *Empfehlung:* eigener Change. Für Mission 2 wichtig, weil das Tippen von Pfaden 10-Jährige im Stil admin überfordern kann.
- **O9 Ablenker „Jonas aus der AG werfen“.** Verlockend (Strafe fühlt sich gerecht an) und deshalb lehrreich, könnte aber als Beschämung gelesen werden. *Empfehlung:* behalten, als Haltungsfrage ohne Fehlversuch, mit Nyx' Satz „Jonas wusste es nicht besser. Das passiert vielen.“ Alternative: durch „Jonas soll das allein reparieren“ ersetzen.
