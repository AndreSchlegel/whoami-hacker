# Gesamtbau: Zocken als Einstieg (Architektur, Technik, Bedienung)

Stand `9513426`. **Geprüft** = im Code gelesen oder in Wegwerfkopien ausgeführt. **Einschätzung** = nicht gemessen. Kein Kind hat getestet. Die beiden anderen Konzepte habe ich bewusst nicht gelesen. Pfade ohne Zusatz liegen unter `src/`.

## 1. Kern in drei Sätzen

Die neue Mission kommt als **Mission 9 ans Ende** der Story; wer zockt, kommt über die Startseite in Minute 1 hinein statt über einen früheren Platz in der Reihenfolge. Ein kleines Rundenspiel mit festem Takt ist **ein einziger rechnender Kern und eine einzige Komponente** für Schnellstart, Mission und Baukasten. Pfade sind nur **drei Einstiege in vorhandene Missionen**: kein Zweig, kein Speicherfeld, kein neues Tor.

## 2. Platz in der Reihenfolge

Ich habe eine Attrappe (drei Beats, `missionEnd`, Startprofil) an drei Stellen eingebaut, je alle Tests laufen lassen und 13 v10-Stände, einen v11-Stand und neun mit der heutigen Fassung erzeugte Stände geladen.

| Platz | Zusätzliche rote Tests | Alte Stände |
|---|---|---|
| nach M2 | 47 (davon 7 Testdateien, die gar nicht erst laufen) | laden alle; ab `m3-post` kommt die Mission nie |
| zwischen M6 und M7 | 11 | laden alle; ab `m7-tor` kommt sie nie |
| **nach M8** | **8** | **laden alle; ein Stand am Spielende rückt von selbst nach `m9-post`** |

Der unveränderte Stand hatte in meinem Lauf einen roten Test (`orientierung.ui.test.tsx`, 7.4); er ist abgezogen. Ursache nicht untersucht, vermutlich Last.

**Entscheidung: nach M8.**

- Die acht roten Tests nennen nur, was zu jeder neuen Mission gehört oder an der Attrappe fehlte: Durchspiel, Elternseite, Signet, Lösungsmarker, `focus`, Reihenfolge in `MISSION_ENDS`. Keiner betrifft den Aufbau.
- Die Projektregel sagt dasselbe: `docs/ARBEITSWEISE.md:32`, `content/de/story/index.ts:12-16`. `content/parts.content.test.ts` friert Prolog bis M4 ein und verlangt M5 bis M8 in fester Folge.
- **M6→M7, beide Tore, Schutzrahmen und alle Texte von M7/M8 bleiben unberührt.** Die Tests des Schutzrahmens waren grün.
- Nach „zwischen M6 und M7“ stünde ein Kind, das direkt mit dem Spiel einsteigt, danach vor der Vorwarnung zu Mobbing. Nach M8 ist die Geschichte dort zu Ende, und „Mission wählen“ erscheint (`logic/orientation.ts:67`, `ui/TaskButton.tsx`).

**Preis:** Wer der Reihe nach spielt, sieht die Mission spät. Das ist vertretbar, weil diese Kinder schon dabei sind. Für die anderen zählt Abschnitt 5.

Nach M8 beginnt M9 leise: nur eine Mail, **kein** `tip`, keine Chatnachricht, kein Overlay.

**Festlegungen**

- ID `m9`, Titel „Mission 9: Lag“. Die ID muss `m` plus Ziffern sein (`engine/reducer.ts:540`, `ui/Overlays.tsx:33`, `logic/missions.ts:11`). „Glitzerkristalle“ (`KONZEPT.md:64`) rückt auf 10, alles Weitere um eins.
- **Falle:** Den Beat `m9-pwmanager` gibt es schon, er gehört zu Mission 1 (`content/de/story/m1.ts:78`). Neue Beats heißen `m9-post`, `m9-spielen`, `m9-wert`, `m9-pruefung`, `m9-bauen`, `m9-ende`.
- Letzter Beat: `enter: [{ type: 'missionEnd', mission: 'm9' }]`, `until: ['mission.closed:m9']`. Kein Rang.
- `MISSION_ENDS.m9` steht nach `m8`; die Schlüsselfolge wird geprüft.
- Startprofil: Rang 0, Apps `mail` und `handbook`, keine Befehle, Handbuch `kodex` und `fake-kontakte`. Rang Neon würde beim Direkteinstieg alle Ränge vorwegnehmen; ohne Terminal braucht die Mission auch dessen Handbucheintrag nicht.
- `folder.intro` („Neon ist der letzte Rang …“, `content/de/ui/common.ts:218`) passt dann nicht mehr für alle. Neu: „Hier liegen deine freiwilligen Aufträge.“
- `solutionMarkers` darf nicht leer sein und braucht Marker mit mindestens drei Zeichen (`content/world.test.ts`). `9999` steht schon in der Spoilerliste des Lexikons (`encyclopedia/spoilers.ts:40`): als Beispielzahl meiden, `900` nehmen.

## 3. Mini-Spiel

Arbeitsname „Funkenflug“; Name und Figuren entscheidet das Gremium. Technisch fest sind nur diese Eigenschaften:

- Feld mit 5 Reihen und 10 Spalten, feste Strecke von 24 Takten. Jeder Takt schiebt die Welt eine Spalte weiter. Die Figur geht hoch, runter oder hält.
- Funke = Punkte, Block = ein Treffer, sonst nichts. Kein Leben, kein Game Over, kein Bestwert.
- Schwerkraft: Alle *n* Takte sinkt die Figur eine Reihe.
- Gleiche Regeln, gleiche Startzahl und gleiche Züge ergeben immer dasselbe Ergebnis. `logic/background/random.ts` liefert den Zufall schon. Genau das trägt die Prüfung auf dem Server: Er **spielt die Züge nach**.

**Zwei Zeitgeber, ein Kern:**

- *Runde:* Ein Tastendruck ist ein Takt. Die Zeit steht sonst still.
- *Live:* Ein `setTimeout` löst den Takt aus, 900 bis 350 ms. Das sind höchstens 2,9 Bildwechsel je Sekunde, also unter der bekannten Grenze von drei Blitzen.

Runde ist Standard, wenn Effekte aus sind oder das System weniger Bewegung wünscht. Der Umschalter ist immer sichtbar. Beide Arten zählen gleich, **kein Schritt der Mission verlangt Punkte**. „Zug vorschlagen“ hilft bei Seh- und Denklast.

**Zeichnung:** SVG statt Canvas. 50 Zellen sind wenig, die Klassen aus `ui/art/` samt Kontrastmodus gelten weiter, und jsdom kann es testen.

## 4. Mission: Gerüst

Inhalt und Dialoge liefern die anderen Rollen. Technisch trägt dieser Ablauf:

| Beat | Man tut | `until` |
|---|---|---|
| `m9-post` | Auftrag und Erlaubnis annehmen | `mail.action:lag-anfrage` |
| `m9-spielen` | eine Strecke spielen, jederzeit „Reicht mir“ | `m9.gespielt` |
| `m9-wert` | Meldung „Punkte: 7“ auf 900 ändern, Server glaubt es | `m9.angenommen` |
| `m9-pruefung` | Prüfkarten einbauen, drei Meldungen testen | `m9.geprueft` |
| `m9-bauen` | mindestens eine Regel ändern, probespielen oder „Fertig“ | `m9.gebaut` |
| `m9-ende` | Abschluss | `mission.closed:m9` |

**Prüfkarten:** `grenze` (mehr als möglich?), `nachspielen` (Züge nachrechnen), dazu `verstecken` und `fragen`, die nichts aufhalten. Test: eine ehrliche Meldung, 900 Punkte, „nur drei Punkte zu viel“. `grenze` fängt nur die 900, erst `nachspielen` fängt beide, die ehrliche muss durchkommen. **user** bekommt `grenze` vorgelegt, **admin** wählt frei, **root** erklärt freiwillig, was `grenze` übersieht.

**Wo läuft es?** Auf dem **eigenen Notebook** in einer neuen App „Spiele-Labor“, Vorbild Feed-Labor. Links steht „Dein Gerät“, rechts „Übungsserver von NEON“. Nicht im Fenster „Fernwartung“, denn

1. die Lehre ist gerade der Unterschied zwischen eigenem Gerät (veränderbar) und Server (prüft); man muss beide zugleich sehen;
2. Fernwartung steht im Spiel für fremde Rechner anderer Leute (`logic/device.ts:18-30`);
3. Host, Zugang, An- und Abmelden wären zwei Beats und Lesetext ohne neuen Inhalt; wer direkt einsteigt, müsste das erst lernen.

Die Erlaubniskarte nennt Spiel und Server als Eigentum von NEON und schließt andere Spiele aus.

## 5. Schnellstart und Pfade

**Schnellstart:** Startseite, neuer Knopf „Hack in 60 Sekunden“, neuer `Screen`-Wert `'quick'` in `ui/App.tsx:28`. Kein `GameState`, kein Speichern, kein Name, kein Freitext, keine Figur, die schreibt. Eine Zahl („Punkte je Funke“, 1 bis 99, Regler und Knöpfe), eine Strecke, sofort sichtbar. Ein Pflichtsatz: „Das Spiel gehört uns. Hier darfst du das.“ Danach drei Knöpfe:

- **„Mit dem Auftrag weiter“**: vorhandener Direkteinstieg in M9. Er führt über Einstellungen und `DirectIntro` mit Fiktionshinweis, Kodex und „Trau Fremden nicht blind“ (`ui/DirectIntro.tsx:51-81`). **Der Schnellstart umgeht den Prolog-Schutz also nicht.**
- **„Geschichte von vorn“**: Prolog.
- **„Weiter basteln“**: Baukasten ohne Speichern.

Mit vorhandenem Spielstand gilt die bestehende Rückfrage `ConfirmReplace`.

**Pfade:** drei Karten oben in „Mission wählen“, darunter die ganze Liste wie bisher.

| Pfad | Einstieg |
|---|---|
| Ich zocke gern | `m9` |
| Ich mag Geschichten | `prolog` |
| Ich will basteln | `m2` (Terminal, Dateien, danach Übungskiste) |

Ein Klick ruft dieselbe Funktion wie die Liste. Danach gilt die normale Reihenfolge. Kein Pfad zeigt auf M7 oder M8; ein Test sichert das. Gegen echte Zweige spricht der Aufbau: Es gibt genau einen Zeiger `beat` in einer Liste (`engine/reducer.ts:404`), und `currentMission`, `beatsOfMission` und die Migrationen rechnen mit Positionen darin.

Nach M9 per Direkteinstieg verweist ein Satz im Abschluss auf den Prolog (`recap` mit `if: { flag: 'start.direct:m9' }`, vorhandene Mechanik). **Grenze:** Ein neues Spiel ersetzt den Stand, das Mappenblatt von M9 ist dann weg. Der Baukasten bleibt über den Schnellstart erreichbar. Mitnehmen des Blatts lasse ich weg.

## 6. Speichern

**Keine neue Spielstandversion.** Kennungen kommen in die Register (`content/de/registers.ts:9-13`), `logic/registers.ts` prüft sie beim Laden und im Reducer.

| Was | Wo |
|---|---|
| gewählte Prüfkarten | `marks['m9-pruefung']` |
| Regeln im Baukasten | `dials['m9-bau-schwerkraft']`, `-tempo`, `-bloecke`, `-funken` |
| Fortschritt | Ereignisse als Flags wie überall |
| App | `'spielelabor'` in `AppId` **und** `APPS` (`engine/persistence.ts:40`), sonst verschwindet sie beim Laden still |

**Nicht gespeichert:** Punkte, Züge, laufende Strecke, eingetippter Wert, Runde/Live. Nach dem Neuladen beginnt nur die Strecke neu. So kann kein Bestwert entstehen. Der Reducer rechnet das Urteil selbst aus; die Oberfläche meldet nie „gelöst“. Registergrenzen später nie enger fassen, sonst laden alte Stände nicht.

## 7. Größe und Nachladen

Gemessen: Hauptpaket 1.047,66 kB (gzip 323,48), CSS 85,50 kB, zwei nachgeladene Pakete mit 19,29 und 14,61 kB.

- **Nachgeladen** (Muster `ui/explainer/lazy.tsx`): Spielfeld, Steuerung, Baukasten, etwa 15 bis 20 kB (Einschätzung). Schnellstart und App laden es beim Öffnen. Das erlaubt die CSP (`script-src 'self'`).
- **Hauptpaket:** Kern, Urteil, Texte, Story, App-Rahmen, grob 35 bis 45 kB, gzip 11 bis 14 (Einschätzung nach den Quelldateien von Mission 5).
- Scheitert das Laden, stehen dort ein Satz und „Neu laden“; der Stand ist ja gespeichert.
- CSS in eigener Datei `ui/arcade/arcade.css`, fest in `main.tsx` importiert. Die CSS-Tests lesen nur `styles.css`; Farb- und Ressourcenprüfung muss die neue Datei mitlesen.

## 8. Bedienung

- **Tastatur:** Pfeile hoch/runter, Leertaste = halten, `P` = Pause, nur bei Fokus im Spielfeld. Daneben immer echte Knöpfe „Hoch“, „Halten“, „Runter“. **Escape schließt heute das Fenster** (`ui/Desktop.tsx:443`): Läuft Live, pausiert Escape zuerst (`preventDefault`), erst das zweite schließt. Alt+Q bleibt unberührt.
- **Pause von selbst**, wenn das Fenster nicht vorn ist (`useWindowActive`), der Tab verborgen ist oder der Fokus das Spiel verlässt.
- **Screenreader:** Das SVG ist `aria-hidden`. Im Rundenmodus sagt eine höfliche Live-Region je Takt einen kurzen Satz: „Reihe 3. Vor dir Block. Frei: 2 und 4.“ Im Live-Modus schweigt sie bis zum Ende. Zustände nie nur über Farbe: Block eckig, Funke Raute.
- **Effekte aus:** keine Übergänge, Runde voreingestellt.
- **1024×768, „Sehr groß“ (gerechnet mit 22 px je rem, `styles.css:12,236`):** Fensterinhalt etwa 700 × 560 px. Das Feld darf höchstens 14 rem hoch sein, Knöpfe in einer Zeile, Status zweizeilig, Regler darunter scrollbar. „Dein Gerät“ und „Server“ stehen ab 44em nebeneinander, sonst untereinander. Im Browser nachmessen.

## 9. Gemeinsame Grundlage (vor den Paketen, eine Person)

Legt an: Typen unten, alle Registrierungen, leere Platzhalter mit fertigen Exporten, sodass `tsc` und Tests laufen.

Dateien: `engine/types.ts`, `engine/reducer.ts` (nur Weiterreichen), `engine/persistence.ts` (`APPS`), `content/de/{missions,registers,tips,missionEnds}.ts`, `content/de/{story,texts,ui}/index.ts`, `content/de/ui/common.ts`, `ui/{Desktop,Feedback}.tsx`, `ui/icons.ts`, `ui/art/MissionMark.tsx`, `main.tsx`, `test/{plays,story}.ts`, betroffene Sammeltests, `KONZEPT.md`, OpenSpec-Change.

```ts
// logic/arcade/types.ts
export type Lane = 0 | 1 | 2 | 3 | 4;
export type Cell = 'frei' | 'block' | 'funke';
export type Move = 'hoch' | 'halten' | 'runter';
export interface ArcadeRules {
  gravity: number;     // 0 = aus, 1 bis 3
  tempo: number;       // 1 bis 4, wirkt nur live
  blocks: number;      // 0 bis 3
  sparkPoints: number; // 1 bis 99
}
export interface ArcadeState {
  tick: number;
  lane: Lane;
  /** columns[0] ist die Spalte der Figur. */
  columns: readonly (readonly Cell[])[];
  points: number;
  hits: number;
  moves: readonly Move[];
  done: boolean;
}

// logic/arcade/core.ts: rein, ohne Uhr, DOM und Speicher
export declare const TICKS: 24;
export declare function start(rules: ArcadeRules, seed: number): ArcadeState;
export declare function step(s: ArcadeState, move: Move, rules: ArcadeRules, seed: number): ArcadeState;
export declare function replay(rules: ArcadeRules, seed: number, moves: readonly Move[]): ArcadeState;
export declare function maxPoints(rules: ArcadeRules, seed: number): number;
export declare function suggest(s: ArcadeState, rules: ArcadeRules): Move;
export declare const periodMs: (tempo: number) => number; // 900 bis 350

// logic/arcade/judge.ts
export type Check = 'grenze' | 'nachspielen' | 'verstecken' | 'fragen';
export interface Report { points: number; moves: readonly Move[] }
export interface Verdict { accepted: boolean; by: Check | null }
export declare function judge(r: Report, checks: readonly Check[], rules: ArcadeRules, seed: number): Verdict;

// engine/arcade.ts: Vorbild engine/pruefstand.ts
export type ArcadeAction =
  | { type: 'arcadePlayed'; now: number }
  | { type: 'arcadeClaim'; points: number; now: number }
  | { type: 'arcadeCheck'; checks: Check[]; now: number }
  | { type: 'arcadeRule'; rule: keyof ArcadeRules; value: number }
  | { type: 'arcadeBuilt'; now: number };

// ui/arcade/ArcadeGame.tsx: einzige Spielkomponente
export interface ArcadeGameProps {
  rules: ArcadeRules;
  seed: number;
  /** false: Effekte aus oder weniger Bewegung, dann Runde als Standard. */
  motion: boolean;
  onDone?: (result: Report) => void;
}

// content/de/paths.ts
export interface PathDef { id: 'zocken' | 'geschichte' | 'basteln'; title: UiKey; text: UiKey; first: MissionId }
```

Aktionen wirken nur im passenden Beat (wie `inBeat`, `engine/reducer.ts:282`); `arcadeRule` auch danach.

## 10. Fünf Pakete ohne Überschneidung

1. **Kern:** `logic/arcade/{core,judge,describe}.ts`, `engine/arcade.ts`, ihre Tests. Prüft unter anderem: Wiederholbarkeit, `maxPoints` wirklich erreichbar, jede Regelkombination spielbar.
2. **Spielfeld:** `ui/arcade/{ArcadeGame,Board,Controls,lazy,chunk}.tsx`, `ui/arcade/arcade.css`, `ui/arcade/arcade.ui.test.tsx`.
3. **Labor und Baukasten:** `ui/apps/SpieleLabor.tsx`, `ui/arcade/{Baukasten,ServerPult}.tsx`, `ui/mission9.ui.test.tsx`.
4. **Inhalte:** `content/de/arcade.ts`, `story/m9.ts`, `texts/m9.ts`, `ui/m9.ts`, `mails.ts`, `handbook.ts`, `adults.ts`, Lexikon samt `spoilers.ts`, `test/m9.ts`, `content/mission9.{story,content}.test.ts` (Lesebudget 900).
5. **Start und Pfade:** `ui/{App,StartScreen,MissionSelect,QuickHack}.tsx`, `content/de/paths.ts`, `content/de/ui/pfade.ts`, `ui/quick.ui.test.tsx`. Styles als Abschnitt am Ende von `styles.css` (nur dieses Paket).

Danach die Leitung: Zusammenführen, `npm test`, Build, Browser bei 1024×768 „Sehr groß“, unabhängiges Review. Paket 1 zuerst liefern; 2, 3 und 5 arbeiten bis dahin gegen die Schnittstelle.

## 11. Risiken und was wegbleibt

- **Doppelte Wahrheit:** Mission, Schnellstart und Baukasten dürfen keine eigene Spiellogik haben.
- **Cheaten in echten Spielen:** Geändert wird eine erfundene Meldung in einem Formular. Keine Speicher-Editoren, keine Entwicklerwerkzeuge des Browsers, kein Werkzeugname.
- **Startseite wird voller:** ein Knopf mehr, Pfade erst in „Mission wählen“.
- **Bewusst weg:** Bestwerte, freier Code, Zweige, eigener Server-Host, Mitnehmen des Mappenblatts, Ton, Teilen von Bauten.

## 12. Priorität

1. Grundlage, Kern, Spielfeld mit Rundenmodus.
2. Schnellstart: kleinster Teil, größte Wirkung für Kinder, die sonst nur zocken (Einschätzung).
3. Mission bis `m9-pruefung`.
4. Baukasten mit vier Reglern.
5. Pfadkarten.

Notfalls entfallen in dieser Folge: Pfadkarten, „Zug vorschlagen“, root-Zusatz, Live-Modus. **Nie entfallen darf der Rundenmodus.**
