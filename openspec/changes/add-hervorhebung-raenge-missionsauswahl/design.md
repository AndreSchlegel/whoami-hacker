# Design

## Context

Motivation siehe proposal.md. Ausgangslage im Code (Stand `main`, bb22baa):

- **Hervorhebung:** Es gibt drei Einzelmuster. Neue Apps tragen ein Badge „Neu“ (`state.newApps`, `Desktop.tsx`, `Phone.tsx`), neue Handbuch-Einträge ebenso (`state.newHandbook`, `apps/Handbook.tsx`). Ungelesene Unterhaltungen markiert `state.unread`. Daneben setzt `Feedback.tsx` für Bedienungs-Tipps einen pulsierenden Ring (`.tip-target`, `--c-warn`, `animation: ring 1.8s infinite`) auf `.notification` bzw. das Mail-Symbol. Live-Regionen gibt es bereits: Smartphone (`role="status"`, „Neue Nachricht von …“), `toast-area` (`aria-live="polite"`), Chat (`conv-body`, `aria-live="polite"`). `.no-effects` und `prefers-reduced-motion` schalten Animationen global ab.
- **Ränge:** `RANKS` in `engine/reducer.ts`, Freischaltungstexte `RANK_UNLOCKS` in `content/de/story.ts` (Eintrag 1 enthält „Mission 2 kommt bald“, also keine Freischaltung). Die Taskleiste zeigt „Rang: <Name>“ als Text (`Desktop.tsx`).
- **Start:** `App.tsx` kennt die Bildschirme `start → setup → game`. `newGame` betritt Beat 0. Der Hackername wird im Prolog-Beat `p4-name` per Overlay gewählt. Beats liegen linear in `content/de/story.ts` (`p…`, `m1-…`, später `m2-…`).
- **Lösungsdaten:** Passwort und Prüfcodes kommen aus einer Quelle (`content/de/world.ts`). Der Handbuch-Eintrag „OSINT“ enthält den Satz „Genau so hast du Mikas Passwort gefunden.“, aber nicht das Passwort.
- Parallel laufen der Change zu O7/O8 (Abschluss-Overlay Mission 1, Stilwechsel-Vorschlag admin → user) und `add-mission-2-unter-der-oberflaeche` (Spielstand v5, Effekt-Bedingung `if`).

## Goals / Non-Goals

**Goals:**
- Ein einziges Hervorhebungsmuster (Klasse, Farbe, Ende), das auch den Tipp-Ring umfasst.
- Rangdaten aus einer Quelle für Aufstiegs-Anzeige und Rangübersicht.
- Startzustände je Mission als **Inhaltsdaten** und ein generischer Test, der jede neue Mission automatisch auf Lösungsdaten prüft.
- Kein neues Speicherformat; ein Direkteinstieg ist danach ein normaler Spielstand.

**Non-Goals:**
- Kein Lehrkräfte-Modus, keine Passwortsperre für die Auswahl.
- Kein Überspringen einzelner Beats innerhalb einer Mission.
- Keine Rang-Zeremonie beim Direkteinstieg; der Einstieg nennt den Rang in einem Satz.
- Kein Link aus dem Abschluss-Overlay zur Rangübersicht (später möglich, nach O7).

## Decisions

### D1 Eine Hervorhebungsklasse `attn`

Alle Hervorhebungen nutzen die CSS-Klasse `attn` mit einer Farbvariablen `--c-attn` (Neon-Cyan aus der bestehenden Palette): `outline: 3px solid var(--c-attn); outline-offset: 3px` plus statischer Glow per `box-shadow`. Die Animation `attn-pulse` läuft mit `animation-iteration-count: 3` und endet von selbst. Bei `:hover` und `:focus-visible` wird sie abgeschaltet. Unter `.no-effects` und `prefers-reduced-motion` entfallen Animation und Glow, der Outline-Rahmen bleibt.

`.tip-target` bleibt als Klassenname bestehen, weil Tests und `Feedback.tsx` ihn nutzen. Die Klasse wird aber auf `attn` zurückgeführt: Sie setzt dieselbe `outline`, und `Feedback.tsx` ergänzt zusätzlich `attn`. Da beide dieselbe `outline`-Eigenschaft setzen, entsteht nie ein Doppelrahmen. Die Dauer-Animation `ring … infinite` entfällt.

*Alternative:* eigene Farbe für Tipps (`--c-warn`). Abgelehnt, weil das Muster einheitlich sein soll und der Tipp ohnehin eine Textkarte mitbringt.

### D2 Wann etwas „neu“ ist

| Element | Quelle | Ende der Hervorhebung |
|---|---|---|
| App | `state.newApps` (vorhanden) | erstes Öffnen (`openedApp`, vorhanden) |
| Handbuch-Eintrag | `state.newHandbook` (vorhanden) | erstes Öffnen (`readHandbook`, vorhanden) |
| Benachrichtigung am Smartphone | Sichtbarkeit der Benachrichtigung | Öffnen; Fokus beendet nur die Animation |
| Chat-Nachricht | Laufzeit-Marke je Unterhaltung | Verlassen der Unterhaltung |

Für Chat-Nachrichten wird nichts gespeichert. Ein UI-Hook (`src/ui/useSeen.ts`) merkt sich je Unterhaltung den Nachrichtenzähler beim letzten Schließen. Nachrichten danach tragen `attn`. Nach dem Neuladen gilt alles Geladene als gesehen, das Badge aus `unread` bleibt. So gibt es keine Formatänderung und keine Kollision mit Spielstand v5 aus Mission 2.

*Alternative:* `seenUpTo` im `GameState`. Abgelehnt, weil dafür `SAVE_VERSION` springen müsste, während Mission 2 gerade v5 einführt.

### D3 Ansagen über bestehende Live-Regionen

Eine kleine Komponente `Announcer` in `Feedback.tsx` vergleicht `newApps` mit dem vorherigen Stand und schreibt einmal „Neue App: X“ bzw. „Neue Apps: X, Y“ in die bestehende `toast-area`-Region. Es gibt keine neue Live-Region. Handbuch-Einträge haben schon die Meldung „Neu im Handbuch“ und werden nicht doppelt angesagt. Smartphone und Chat behalten ihre Ansagen. Zugängliche Namen bekommen „neu“ über den vorhandenen Text `common.new`.

### D4 Kontrast als Test

`--c-attn` wird in `theme.ts` aufgenommen. `UI_BORDER_PAIRS` bekommt die Paare `attn` gegen Desktop-, Smartphone-, Fenster- und Taskleisten-Hintergrund. `theme.test.ts` prüft sie wie die anderen Paare mit 3:1.

### D5 Rangdaten aus einer Quelle

Neu ist `src/content/de/ranks.ts` mit `RANK_INFO[i] = { milestone: TextKey, unlocks: string[] }`. `RANK_UNLOCKS` wird dorthin verschoben, und das Abschluss- bzw. Rang-Overlay liest daraus. Der Satz „Mission 2 kommt bald“ wird zum eigenen Feld `next?`, das nur das Abschluss-Overlay zeigt. Eine reine Funktion `rankOverview(current, missions)` in `src/logic/ranks.ts` liefert je Rang den Namen, ob es der aktuelle ist, den Meilenstein und die Freischaltungen (nur für erreichte Ränge). Ränge, deren Mission noch nicht in `MISSIONS` steht (D6), bekommen den Meilenstein „später in der Geschichte“. Meilensteine: Signal „wenn du den Kodex annimmst“, Spark „nach Mission 1“, Glow „nach Mission 2“, Flare und Neon zunächst „später in der Geschichte“.

UI: Die Rang-Anzeige in der Taskleiste wird ein `<button>` (Name „Rang: Spark – alle Ränge ansehen“) und öffnet den vorhandenen `Modal` mit Fokusfalle, Escape und Fokus-Rückgabe. Die Liste ist ein `<ol>`, der aktuelle Rang trägt `aria-current="step"` und den Text „Dein Rang“. Künftige Ränge bleiben in voller Textfarbe (kein ausgegrautes „gesperrt“, kein Schloss). Es gibt keinen Balken, keine Prozente und keine Zähler.

### D6 Missionsliste und Startprofile als Inhalt

`src/content/de/missions.ts`:

```ts
interface MissionDef {
  id: 'prolog' | 'm1' | 'm2';
  title: TextKey; teaser: TextKey;
  firstBeat: string;            // Beat-ID in BEATS
  rankAfter: number | null;     // für die Rangübersicht
  start: StartProfile | null;   // null = Prolog, Start wie „Neues Spiel“
  solutionMarkers: string[];    // dürfen in späteren Startzuständen nicht vorkommen
}
interface StartProfile {
  rank: number; scene: Scene;
  apps: AppId[]; commands: string[]; handbook: string[]; pages: PageId[];
  flags: string[];              // immer inkl. 'start.direct' und 'start.direct:<id>'
}
```

Lösungsmarker werden aus `world.ts` abgeleitet, nicht abgeschrieben: für den Prolog die Prüfcodes von Nyx und dem Fake-Kontakt, für Mission 1 das Passwort, `Krümel` und `2014`. Auswählbar sind nur Missionen, deren `firstBeat` in `BEATS` existiert.

Startprofile (Empfehlung, siehe F4 und F5):
- **Mission 1:** Rang Signal, Szene Desktop, Handbuch `kodex` und `fake-kontakte`. Keine Apps, Befehle oder Seiten, denn `m1-desktop` schaltet Mail und Handbuch selbst frei.
- **Mission 2:** Rang Spark, Szene Desktop, Apps Mail, Handbuch und Terminal, Befehle `help`, `whoami` und `clear`, Handbuch `kodex`, `fake-kontakte`, `passwoerter` und `osint`. Chat, Browser, Pinnwand und Teamseite schaltet der erste Beat von Mission 2 selbst frei (D7). Nicht enthalten sind Werkstatt (zeigt den Vergleich mit dem Passwort), Bericht von Mission 1, Fotobox-Seiten, Mails und Nachrichten.

### D7 Engine: `startMission` und Abstimmung mit Mission 2

Neue Reducer-Aktion `{ type: 'startMission'; mission; settings; name; now }`. Sie baut `initialState(settings)`, legt das Startprofil darüber (`newApps` und `newHandbook` bleiben leer), setzt `name` und betritt per `enterBeat` den Index von `firstBeat`. Die Logik dazu ist rein und testbar: `buildStartState(profile, settings, name)` in `src/logic/missionStart.ts`. Dieselbe Funktion nutzt der Lösungsdaten-Test.

Abstimmung mit `add-mission-2-unter-der-oberflaeche` (wer später merged, setzt es um):
1. Der Eintrag `m2` in `MISSIONS` samt Startprofil kommt dazu, sobald die Beats `m2-…` existieren. Ein Test schlägt fehl, wenn es Beats mit Präfix `m<n>-` ohne Eintrag gibt.
2. Der erste Beat von Mission 2 schaltet Chat, Browser, Pinnwand und `neon-team` selbst frei. `unlockApp` ist idempotent, für normal Spielende ändert sich also nichts.
3. Nyx' Erinnerung an die Bericht-Wahl: Die Gruppen-Variante bekommt `if: report.group`. Die Lob-Variante darf nicht `not report.group` nutzen, denn das wäre beim Direkteinstieg ein falsches Lob. Empfohlen ist, dass `if` mehrere Bedingungen annimmt (alle müssen gelten), damit die Lob-Variante `report.sent` und nicht `report.group` prüfen kann. Ohne `report.sent` entfällt die Zeile.

### D8 UI-Ablauf beim Direkteinstieg

`App.tsx` bekommt die Bildschirme `select` und `intro`: `start → select → (Bestätigung bei Spielstand) → setup → intro → game`. Beim Prolog führt `select` direkt in den bisherigen Ablauf `setup → game` (`newGame`). `intro` (`src/ui/DirectIntro.tsx`) zeigt auf einer Seite den Fiktionshinweis, den Kodex mit fünf Punkten aus derselben Quelle wie der Handbuch-Eintrag „Kodex“ und den Grundsatz zum Vertrauen samt „Im echten Leben“-Satz. Darunter steht „Ich nehme den Kodex an“. Danach folgt das Namensformular. Es wird aus dem Overlay `name` als Komponente herausgelöst und wiederverwendet (Hinweis, Vorschlag, 3–16 Zeichen). Erst dann wird `startMission` ausgelöst. Die Bestätigung beim Ersetzen nutzt den vorhandenen Dialog aus `StartScreen.tsx`, ergänzt um den Satz zum Export-Code.

### D9 Reihenfolge zu O7/O8

O7 ändert das Abschluss-Overlay von Mission 1 und damit vermutlich `RANK_UNLOCKS` und `Overlays.tsx`. D5 verschiebt genau diese Daten. Deshalb starten die Aufgaben zu Rängen (2.4, 3.4, 5.5 in tasks.md) erst nach dem Merge von O7/O8, ebenso das Herauslösen des Namensformulars aus `Overlays.tsx` (5.7). Hervorhebung und der übrige Teil der Missionsauswahl berühren O7/O8 nicht und können vorher beginnen.

## Risks / Trade-offs

- [Glow wird als Ablenkung oder Druck empfunden] → nur drei Pulse, danach ruhig; Ende beim Ansehen; Effekte-Schalter. Im Playtest beobachten.
- [Mehrere gleichzeitig hervorgehobene Elemente (z. B. Browser und Chat in `m3-profile`) konkurrieren] → beide ruhig nach drei Pulsen; der Tipp-Ring zeigt, wo es losgeht.
- [Direkteinsteiger:innen verpassen den Fake-Account-Moment aus dem Prolog] → Grundsatz und „Im echten Leben“-Satz im Einstieg; Hinweis zur Reihenfolge in der Auswahl.
- [Kinder überspringen Missionen und sind überfordert] → Hinweis zur Reihenfolge; die Auswahl ist zweitrangig gestaltet.
- [Lösungsmarker veralten, wenn sich `world.ts` ändert] → Marker werden aus `world.ts` abgeleitet; der Test läuft über alle Missionen in `MISSIONS`.
- [Startprofil passt nicht mehr zu geänderten Beats (fehlende Freischaltung)] → Integrationstest je Mission: Direkteinstieg, dann mit Test-Ereignissen bis zum ersten Rätsel ohne Hänger.
- [Chat-Hervorhebung geht nach Neuladen verloren] → bewusst (D2); das Badge „ungelesen“ bleibt.

## Migration Plan

Kein neues Speicherformat. Direkteinstiege erzeugen normale Spielstände mit zusätzlichen Flags `start.direct` und `start.direct:<id>`, die heutige Ladeprüfungen bereits zulassen (Flags sind freie Strings innerhalb von `LIMITS`). Rollback: Startmenü-Eintrag entfernen; bestehende Stände bleiben ladbar.

## Offene Fragen

Die Specs setzen jeweils die Empfehlung um. Eine andere Antwort ändert die genannte Spec.

- **F1 Inhalt des Direkteinstiegs (Annahme im Nachtrag).** Empfehlung: ein Bildschirm mit Fiktionshinweis, Kodex mit fünf Punkten zum aktiven Annehmen und dem Grundsatz „Fremden im Netz – auch Nyx – nicht blind trauen“ samt „Im echten Leben“-Satz, ca. 1 Minute Lesezeit. Alternative: nur ein Hinweis ohne Annahme (betrifft `mission-select`, „Kurzer Einstieg mit den Grundsätzen“).
- **F2 Wer sieht die Missionsauswahl?** Empfehlung: alle, als zweitrangiger Knopf im Startmenü. Das hilft auch Kindern nach Spielstand-Verlust ohne Export-Code. Alternative: nur über „Für Erwachsene“ (betrifft `missions/prolog`, „Startbildschirm“).
- **F3 Ort der Rangübersicht.** Empfehlung: Klick auf die Rang-Anzeige in der Taskleiste. Ein Handbuch-Eintrag würde den Zähler „x von y entdeckt“ verfälschen und wäre vor dem Rang Signal sichtbar. Alternative: zusätzlich ein Handbuch-Eintrag (betrifft `progression`, `handbook`).
- **F4 Prüfcodes als Lösung?** Prüfcodes sind öffentliche Weltdaten (Teamseite, Nyx' Chatprofil), und Mission 2 braucht die Teamseite, um Raptor zu überprüfen. Empfehlung: Das Verbot gilt für den Startzustand und für alles, was vor dem ersten Story-Schritt erreichbar ist. Codes erscheinen wieder, sobald die Mission selbst Chat oder Teamseite freischaltet. Alternative: Prüfcodes nie zeigen, dann bräuchte Mission 2 einen anderen Prüfweg für Raptor (betrifft `mission-select`, „Keine Lösungen früherer Missionen“, und den Mission-2-Change).
- **F5 Handbuch-Einträge „Passwörter“ und „OSINT“ beim Start von Mission 2.** Empfehlung: aufnehmen, weil sie zum Rang Spark gehören und keine Lösung enthalten. Der Satz „Genau so hast du Mikas Passwort gefunden.“ wird neutral formuliert („So lassen sich zum Beispiel schwache Passwörter erraten.“). Alternative: weglassen, dann zählt das Handbuch sie als „nicht entdeckt“ (betrifft das Startprofil in D6 und Task 2.3).
- **F6 Animation des Glow.** Empfehlung: drei Pulse, dann ein ruhiger Rahmen bis zum Ansehen. Alternative: von Anfang an nur ein ruhiger Glow ohne Puls (betrifft `attention-highlight`, „Kein Dauerblinken“).
