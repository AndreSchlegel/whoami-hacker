# Design: Themen-Einführungen durch Nyx und Erklär-Animationen im Handbuch

## Context

Stand auf `main` (Spielstand v11, 29 Specs, keine offenen Changes):

- **Terminal-Einstieg:** Beat `m12-whoami` (`src/content/de/story.ts:215`) schaltet `terminal`, `help`, `whoami`, `clear` frei und schickt `nyx.terminal` (`texts.ts:118`). Im Stil admin hat der Text 22 Wörter, Kern ist „Öffne es und tipp: whoami“. `lexikon`/`man` stehen ab `help` bereit (terminal „Im Lexikon nachschlagen“), werden aber nirgends erwähnt. Die Begrüßungszeile `term.welcome` lautet „NEON-Terminal v0.1 – tipp „help“ für eine Liste der Befehle.“
- **`help <befehl>`** gibt Satz und Beispiel aus, bei `ls` mit `ls -a` (terminal „Hilfe zu einem Befehl“). Die Liste von `help` sagt nicht, dass es das gibt. `-a` ist die **einzige** Option im ganzen Spiel (`logic/terminal.ts:771`).
- **Versteck-Rätsel** `hidden` (Beat `m2-versteckt`): Hinweisstufe 1 „… Probier help ls.“, Stufe 2 nennt `-a`. Das Aha soll beim Kind bleiben.
- **Themenstart M2–M4:** `m2-auftrag`, `m3-auftrag`, `m4-auftrag` stellen jeweils eine NEON-Figur vor (Raptor, Pixel, Kiwi). Worum das Thema geht, sagt kein Satz. Der Tipp lenkt in allen drei Fällen in den NEON-Chat.
- **Handbuch:** 17 Einträge (`handbook.ts`), Freischaltung per `unlockHandbook`. Es gibt `dateien-pfade`, `ip-router`, `caesar`, aber **keinen Eintrag „Terminal“**. Tests zählen „x von 17 entdeckt“ (`ui.test.tsx:658`, `encyclopedia.test.tsx:186`).
- **Lesebudgets** (Stil admin, Pflichtweg, `src/test/budget.ts`): M1 877, M2 899, M3 900, M4 899 Wörter bei einer Grenze von 900. **Jedes zusätzliche Pflichtwort in M2–M4 sprengt das Budget.** Zählt: Tipps, Chat-Nachrichten samt Antwort-Knöpfen, Terminal-Ausgaben der Durchspiele (ohne Begrüßung), Overlays, Pflicht-Handbuch-Texte.
- **Animationen:** Keyframes in `styles.css` (u. a. `attn-pulse`, `glow3`, `map-path`). Abschaltung über `.no-effects *` und `@media (prefers-reduced-motion: reduce)` mit `animation: none !important; transition: none !important`. `settings.effects` ist bei „Bewegung reduzieren“ standardmäßig aus (game-settings).
- **CSP** (`vite.config.ts:12`): `style-src 'self'`, `img-src 'self'`, `media-src 'none'`, `connect-src 'none'`. React-`style`-Props setzen Werte über das CSSOM und sind erlaubt (genutzt in `Desktop.tsx:352`, `Avatar.tsx:27`). `<style>`-Elemente und `style="…"` im HTML-Markup wären es nicht.
- **Chat:** Nachrichten werden mit `textId` gespeichert, `persistence.ts:121` prüft nur, dass der Schlüssel in `TEXTS` existiert.

## Goals / Non-Goals

**Goals:**
- Jedes neue Thema bekommt beim ersten Kontakt eine kurze, kindgerechte Einführung von Nyx, ohne Textwand und ohne Rätsel zu verraten.
- Wer das Terminal kennt, weiß, wie man selbst nachschlägt: `help`, `help <befehl>`, `man`/`lexikon`, Tab, Pfeil hoch. So kommt man ohne Hinweisstufe auf `help ls` und damit auf `ls -a`.
- Ein kleiner, barrierefreier Player für Erklär-Animationen im Handbuch, datengetrieben und ohne neue Abhängigkeit.
- Videos erklären allgemeine Informatik-Konzepte mit einer durchgehenden, kindgerechten Metapher und sagen am Ende, wo der Vergleich hinkt. Ein Begriff hat im ganzen Spiel dasselbe Bild.
- Schrittweise Lieferung: jeder Schritt einzeln merge- und spielbar.

**Non-Goals:**
- Ton oder Sprachausgabe (CSP `media-src 'none'`, entschieden in F6).
- Videos im Lexikon, im Prolog oder als Pflichtschritt im Spielablauf.
- Ein „gesehen“-Zähler, Fortschrittsbalken über Videos, automatisches nächstes Video.
- Neue Optionen für Befehle (etwa `ls -l`), nur damit es ein Beispiel gibt (entschieden in F3).
- Änderungen an Hinweisstufen, Rätseln oder `until` der Beats.

## Decisions

### D1 Einführung als Karte im Chat statt als längere Nyx-Nachricht

**Gewählt:** Nyx' Nachricht bleibt kurz. Darunter steht eine **Einführungskarte „Kurz erklärt: <Thema>“** mit 3–4 Schritten. Jeder Schritt hat höchstens zwei Sätze (admin ≤ 25 Wörter, user ≤ 18), optional anklickbare Befehle (nur Stil user) und eine kleine statische Abbildung aus demselben SVG-Baukasten wie die Videos (ab Schritt 2, vorher reiner Text). Geblättert wird mit „Zurück“/„Weiter“, Anzeige „Schritt 2 von 4“.

Alternativen:
- *A: Mehr Nyx-Nachrichten.* Wirkt wie ein Gespräch, ist aber auf dem Pflichtweg und sprengt die Lesebudgets M2–M4 sofort. Außerdem genau die Textwand, die vermieden werden soll.
- *B: Modales Overlay beim ersten Öffnen der App.* Unterbricht, nimmt den Fokus, und es gibt schon viele Overlays. Für Kinder, die einfach losklicken, wirkt es wie ein Hindernis.
- *C: Karte im Chat (gewählt).* Steht dort, wo der Tipp ohnehin hinlenkt, blockiert nichts, ist jederzeit wieder lesbar (Verlauf) und klar als „Erklärung“ von der Handlung getrennt.

### D2 Führung nach Spielstil

| Stil | Karte | Inhalt |
|---|---|---|
| user | aufgeklappt bei Schritt 1 | kürzeste Fassung, Befehle als Chips (schreiben nur in die Eingabezeile, wie Hinweis-Chips) |
| admin | zugeklappt, Knopf „Kurz erklärt“ | Standardfassung, keine Chips |
| root | zugeklappt, Knopf „Kurz erklärt“ | je Schritt ein Satz „Warum“ mehr (wie `nyx.verify` root), keine Chips |

Das folgt der Regel in `texts.ts` (user kurz, admin Standard, root ausführlicher) und dem Hinweissystem (root bekommt nur auf Anfrage Hilfe). Wechselt der Stil, gilt die neue Fassung, der Aufklapp-Zustand bleibt wie er ist. Aufgeklappt oder nicht wird **nicht** gespeichert: Nach dem Neuladen gilt wieder die Vorgabe des Stils.

### D3 Datenmodell ohne Engine- und Spielstand-Änderung

`src/content/de/intros.ts`:

```ts
export type IntroId = 'terminal' | 'dateien' | 'netzwerk' | 'verschluesselung';
export interface IntroDef {
  id: IntroId;
  /** Chat-Nachricht, an der die Karte hängt; ihr Text ist der Kartentitel. */
  textId: `intro.${IntroId}`;
  steps: { text: TextDef; chips?: string[]; picture?: ScenePicture }[];
  /** Handbuch-Eintrag mit passendem Video, falls freigeschaltet (D9). */
  handbook?: string;
}
export const INTROS: Record<IntroId, IntroDef>;
export const introByText = (textId: TextKey) => …;
```

In der Story ist die Karte eine **gewöhnliche Nachricht** `{ type: 'message', conv: 'nyx', textId: 'intro.terminal' }`. `Chat.tsx` rendert statt des reinen Texts eine `IntroCard`, wenn `introByText(m.textId)` etwas liefert. Damit gibt es keinen neuen Effekt, keinen neuen Reducer-Zweig und kein Speicherfeld. Ein alter Spielstand, der schon über den Beat hinaus ist, bekommt die Karte nicht nachträglich, und das ist gewollt (die Themen sind dort schon bekannt).

### D4 Platzierung und Wortlaut je Thema

| Thema | Beat | Stelle | Schritte (admin, sinngemäß) |
|---|---|---|---|
| Terminal | `m12-whoami` | nach `nyx.terminal` | 1. Du tippst einen Befehl und drückst Enter, der Computer antwortet mit Text. 2. `help` zeigt deine Befehle. `help whoami` erklärt einen davon genauer. 3. Tab ergänzt angefangene Namen, Pfeil hoch holt den letzten Befehl zurück. 4. `man` mit einem Begriff, z. B. `man terminal`, öffnet das Lexikon. Tippfehler machen nichts kaputt. |
| Dateien und Ordner | `m2-auftrag` | nach `raptor.m2.hello` | 1. Ordner sind wie Schubladen, und Schubladen können weitere Schubladen enthalten: So entsteht ein Baum. 2. Ein Pfad ist der Weg dorthin, z. B. /home/nova/Musik. `pwd` zeigt, wo du bist. 3. `ls` zeigt den Inhalt, `cd` wechselt hinein, `cat` liest eine Datei. 4. Viele Befehle haben Optionen mit Minus dahinter. Welche, verrät `help` mit dem Befehlsnamen. |
| Netzwerk | `m3-auftrag` | nach `pixel.m3.hello` | 1. Jedes Gerät im Netz hat eine Adresse, wie eine Hausnummer. 2. Der Router ist wie ein Postamt: Er nimmt Datenpakete an und schickt sie weiter. 3. `ipconfig` zeigt deine Adresse, `ping` fragt, ob ein Gerät antwortet. 4. Wir schauen nur Geräte an, die im Auftrag stehen. |
| Verschlüsselung | `m4-auftrag` | nach `kiwi.m4.hello` | 1. Verschlüsseln macht aus Text Zeichensalat, den nur lesen kann, wer den Schlüssel hat. 2. Die Caesar-Verschiebung schiebt jeden Buchstaben um gleich viele Stellen weiter. 3. Probieren kannst du im Kryptolabor oder im Terminal mit `caesar`. 4. Moderne Verfahren sind viel stärker, wichtig bleibt der Schlüssel. |

Der endgültige Wortlaut entsteht in der Umsetzung mit Lektorat und Didaktik-Blick. Die Tabelle legt Inhalt und Grenzen fest, nicht jedes Wort. Vergleiche in den Karten folgen der Bilderliste aus D15.

**`nyx.terminal` neu** (admin, Ziel ≤ 25 Wörter, heute 22): „Eine Sache noch: Du hast jetzt das [[terminal|Terminal]]. Dort sagst du dem Computer mit Befehlen, was er tun soll. Tipp zuerst: whoami“. user und root analog, root behält den Satz zum Betriebssystem.

### D5 Spoiler-Schutz

- **Keine Karte, kein Video und kein Handbuch-Eintrag Terminal nennt `-a`, „versteckt“, einen Punkt am Namensanfang oder `.skingen`.** Ein Test durchsucht `INTROS`, `VIDEOS` (außer dem Video zu `versteckte-dateien`, das es in diesem Change nicht gibt) und den Eintrag `terminal` nach `-a`, `ls -a`, `versteckt` und `/\s\.[a-z]/`.
- Die Terminal-Karte nutzt nur Befehle aus Mission 1 (`help`, `whoami`, `clear`, `man`/`lexikon`). Das Beispiel für `help <befehl>` ist `help whoami`, nicht `help ls`.
- Netzwerk: keine echten Spieladressen (`10.0.0.1`, `192.0.2.53` des Rätsels `dns`), keine Ports, kein `router dns`. Beispieladressen aus reservierten Bereichen (encyclopedia „Beispieladressen nur aus reservierten Bereichen“), z. B. 192.0.2.10 und 198.51.100.7.
- Verschlüsselung: Verschiebung im Beispiel ≠ `NOTE_SHIFT` und ≠ `GRUSS_SHIFT`, kein Wort aus Notiz oder Gruß, kein Schlüssel `MOND-KICKER-TEE-42`. Test vergleicht gegen die Konstanten aus `uebergabe.ts`.
- Die Netzwerk-Karte nennt `ping` als Werkzeug, aber nicht, wen man anpingen soll (das ist die Lösung von `where`).
- Video „DNS und Ports“: kein falscher oder veränderter DNS-Eintrag (Kern des Rätsels `dns`), keine Portnummer aus dem Rätsel `ports` (etwa 23), keine Kamera. Beispielnamen aus reservierten Domains (`.example`).
- Videos zeigen keine Figur des Spiels, getippt wird von einem namenlosen Cursor (F5).

### D6 Lesebudgets

- **Zählt:** der Kartentitel (Text der Nachricht `intro.*`, ≤ 5 Wörter, z. B. „Kurz erklärt: Dateien und Ordner“) und die neue `help`-Fußzeile, sobald ein Durchspiel `help` tippt.
- **Zählt nicht:** die Schritte der Karte. Sie sind im Stil admin zugeklappt und optional, wie die Vertiefung im Handbuch. Dafür gilt eine **eigene Grenze von 80 Wörtern je Karte** (admin, alle Schritte), getestet in `intros.content.test.ts`.
- **Ausgleich:** M2–M4 liegen schon an der Grenze. Der Lektorats-Task kürzt in jeder Mission so viele Pflichtwörter, dass das Budget ≤ 900 bleibt (etwa 5–8 Wörter je Mission). Kandidaten stehen in Task 1.9. Die Grenze bleibt bei 900 (entschieden in F1).

### D7 Handbuch-Eintrag „Terminal“

- `id: 'terminal'`, `encyclopedia: 'terminal'`, Position direkt vor `dateien-pfade`. Freischaltung in `m12-whoami` und in den Startprofilen von Mission 2, 3 und 4 (`missions.ts`).
- **Kernsatz:** „Im Terminal sagst du dem Computer mit kurzen Befehlen, was er tun soll.“
- **Kurzerklärung (≤ 5 Sätze):** tippen und Enter, `help` und `help <befehl>`, Optionen mit Minus (ohne Beispiel, D5), Tab und Pfeil hoch, `man` öffnet das Lexikon.
- **Vertiefung:** Prompt lesen (`name@neon:~$`), Tippfehler sind harmlos, freundliche Meldungen, im echten Leben keine fremden Befehle kopieren (verweist auf das Lexikon).
- **Im echten Leben:** dieselbe Kernregel wie im Lexikon-Artikel, in einem Satz („Kopier nie Befehle von Fremden in ein echtes Terminal.“), damit der Eintrag ohne Lexikon vollständig ist.
- Die Zählung wird „x von 18 entdeckt“. Betroffene Tests werden bewusst umgestellt.

### D8 Terminal: Begrüßung und Fußzeile

- `term.welcome`: „NEON-Terminal v0.1 – help zeigt deine Befehle, help <befehl> erklärt einen.“ Die Begrüßung zählt nicht ins Budget (`budget.ts` filtert `welcome`).
- Nach der Liste von `help` (ohne Argument) folgt **eine** Zeile `term.help.footer`: „Mehr zu einem Befehl: help <befehl> · Tab ergänzt Namen“. Nicht nach `help <befehl>`.
- Keine weitere Änderung an `help ls`. Dass dort `-a` steht, ist der gewollte Weg zum Aha.

### D9 Brücke von der Karte zum Video

Die letzte Karte eines Themas zeigt einen Knopf „Video im Handbuch (1:05)“, **wenn** der Eintrag ein Video hat **und** freigeschaltet ist. Er öffnet das Handbuch beim Eintrag, setzt den Fokus auf den Abspielen-Knopf und startet nichts. Die Dauer steht dabei, damit Kinder wissen, worauf sie sich einlassen. Ohne Video fehlt der Knopf, die Karte bleibt vollständig.

### D10 Player: JS-Uhr mit reinen SVG-Szenen statt CSS-Keyframes

**Gewählt:** Ein kleiner Taktgeber im Player (`requestAnimationFrame`, Bildrate auf ≤ 30 begrenzt wie bei den Hintergründen) führt `elapsed` in Millisekunden. Jede Szene ist eine **reine Funktion** `render(scene, progress 0…1) → SVG`. CSS sorgt nur für weiche Übergänge (`transition` auf `transform`/`opacity`) und den blinkenden Cursor.

Alternativen:
- *A: Reine CSS-Keyframes mit `animation-play-state: paused`.* Pause wäre einfach, aber Schritt zurück/vor, Synchronität zwischen Untertitel und Bild und Tests in jsdom (kein CSS-Animationsmodell) sind schwierig. Eine Szene „mittendrin“ anzuzeigen geht nur mit negativen `animation-delay`-Tricks.
- *B: JS-Uhr und reine Renderfunktionen (gewählt).* Pause, Sprünge und Wiederholen sind trivial, Untertitel und Bild hängen am selben Wert, und Vitest kann mit Fake-Timern jede Stelle prüfen. Der Endzustand einer Szene (`progress = 1`) ist zugleich das Standbild der Bildfolge (D12).
- *C: Canvas oder SMIL (`<animate>`).* Canvas ist für Screenreader und `forced-colors` schlechter, SMIL lässt sich schlecht pausieren und testen.

Dynamische Werte (Position eines Pakets, Drehwinkel der Scheibe, Anzahl getippter Zeichen) setzt React als SVG-Attribut (`transform`, `x`) oder über `style`-Props (CSSOM). **Kein `<style>`-Element, kein `style="…"` im statischen Markup, keine Datei von außerhalb.** CSP bleibt wortgleich (Test existiert seit `add-neon-optik`).

### D11 Datenmodell der Videos

`src/content/de/videos.ts`:

```ts
export type VideoId = 'terminal' | 'dateien' | 'internet' | 'dns-ports' | 'geheimschrift';
export type ScenePicture =
  | { kind: 'terminal'; lines: { input?: string; output?: string[] }[] }   // tippt input Zeichen für Zeichen, dann output
  | { kind: 'tree'; nodes: TreeNode[]; open: string[]; highlight?: string } // Ordnerbaum, Pfad leuchtet
  | { kind: 'packets'; hosts: NetHost[]; path: string[]; reply?: boolean }  // Paket wandert über Router
  | { kind: 'wheel'; shift: number; text?: string }                          // Caesar-Scheibe dreht sich
  | { kind: 'house'; doors: { nr: number; label: string }[]; knock?: number } // Haus mit nummerierten Türen (Ports)
  | { kind: 'book'; entries: { name: string; address: string }[]; lookup?: string } // Telefonbuch (DNS)
  | { kind: 'board'; lines: string[] };                                      // ruhige Text-Tafel, z. B. „Wo der Vergleich hinkt“
export type SceneRole = 'konzept' | 'hinkt' | 'spiel';
export interface Scene { id: string; role: SceneRole; caption: TextDef; durationMs: number; picture: ScenePicture }
export interface VideoDef {
  id: VideoId; title: string; handbook: string;
  /** Allgemeines Informatik-Konzept und die durchgehende Metapher (Schlüssel aus METAPHERN, D15). */
  concept: string; metaphors: MetaphorId[];
  scenes: Scene[];
}
```

- **Aufbau (getestet, D16):** Szenen der Rolle `konzept` zuerst, danach genau eine Szene `hinkt`, Szenen `spiel` nur ganz am Ende und optional.
- **Regeln (getestet):** Gesamtdauer 30–90 s. Jede Szene dauert mindestens `1500 + 600 × Wörter des Untertitels` ms (Lesezeit für 10-Jährige) und höchstens 15 s. Untertitel ≤ 25 Wörter, ≤ 2 Zeilen bei Schrift „Normal“.
- Untertitel nutzen `TextDef`, also Fassungen je Stil sind möglich, aber nicht Pflicht. Verweise `[[…]]` sind in Untertiteln **nicht** erlaubt, weil Links in wechselndem Text schwer zu bedienen sind. Der Weg ins Lexikon führt über den Handbuch-Eintrag.
- i18n: Bedientexte des Players stehen in `ui.ts` (`video.*`), Inhalte in `videos.ts`.

### D12 Bedienung, Pause und reduzierte Bewegung

- **Start:** Der Player zeigt das Standbild der ersten Szene und den Knopf „Abspielen“. Nichts startet von selbst, auch nicht über den Knopf aus der Einführungskarte.
- **Knöpfe** (echte `<button>`, Reihenfolge im Fokus): Zurück (Szene) · Abspielen/Pause (`aria-pressed` nicht nötig, Beschriftung wechselt) · Weiter (Szene) · Wiederholen (immer sichtbar an fester Position, F4). Anzeige „Szene 2 von 7 · 0:18 / 1:05“. Keine globalen Tastenkürzel, damit Terminal und Chat ungestört bleiben.
- **Ende:** hält auf dem letzten Bild an. Kein nächstes Video, kein „Nochmal?“-Druck, kein Zähler.
- **Pause automatisch**, wenn das Handbuch-Fenster minimiert oder geschlossen wird, ein anderer Eintrag gewählt wird oder der Tab verborgen ist (`visibilitychange`). Fortgesetzt wird nur per Knopf.
- **Bildfolge-Modus** bei `prefers-reduced-motion: reduce` **oder** `settings.effects === false`: Es gibt keinen Taktgeber. Gezeigt wird je Szene das Endbild mit Untertitel, die Knöpfe sind „Zurück“ und „Weiter“, „Abspielen“ entfällt. Ein kurzer Hinweis sagt „Bildfolge, weil Effekte aus sind“.
- **Untertitel** stehen **unter** dem Bild (nie darüber gelegt), in Textgröße der Einstellungen, mit AA-Kontrast. Sie beschreiben alles, was für das Verständnis nötig ist, damit das Bild selbst `aria-hidden` sein kann. Beim Abspielen ist der Untertitel-Bereich nicht live (keine Dauer-Ansagen), beim Blättern mit Zurück/Weiter `aria-live="polite"`.
- **Abschrift:** Unter dem Player ein `<details>` „Alles als Text“ mit allen Untertiteln als Liste.
- **Fotosensibilität:** keine Helligkeitswechsel über 3 pro Sekunde, kein Vollflächen-Blitz, Glow nur ruhig (wie `app-icons`). Der blinkende Cursor blinkt mit ≤ 1 Hz.
- **Größe:** Bühne mit `viewBox` und Container-Einheiten, passt bei 1024 × 768 und „Sehr groß“ in das Handbuch-Fenster, notfalls unter den Text statt daneben.
- **`forced-colors`:** Linien in `CanvasText`, Hervorhebung in `Highlight`, kein Glow.

### D13 Einordnung im Handbuch

`HandbookEntry` bekommt optional `video?: VideoId`. Im Eintrag steht unter der Kurzerklärung ein Knopf „Video ansehen (1:05)“, der den Player **im Eintrag** aufklappt (kein Modal, kein neues Fenster). Einträge mit Video: `terminal` (Terminal), `dateien-pfade` (Dateien und Ordner), `ip-router` (Internet), `dns` (DNS und Ports), `caesar` (Geheimschrift). Das Video „DNS und Ports“ hängt bewusst am Eintrag `dns`, der erst nach dem DNS-Rätsel freigeschaltet wird. So verrät es weder das Port- noch das DNS-Rätsel. Das Video ist freigeschaltet, sobald der Eintrag es ist. Es wird nichts gespeichert, auch nicht, ob ein Video gesehen wurde.

### D14 Reihenfolge und Schnitt

1. **Schritt 1** (eigener Branch, mergebar): Karten-Komponente, vier Einführungen, `nyx.terminal`, Handbuch „Terminal“, Begrüßung und Fußzeile, Budgets. Abbildungen in Karten zunächst nur Text (Bildchen kommen mit Schritt 2 aus dem Szenen-Baukasten).
2. **Schritt 2:** Player, `TerminalScene`, Video „Terminal“, Knopf im Handbuch, Brücke aus der Terminal-Karte.
3. **Schritt 3–6:** je ein Video samt Szenenart, unabhängig voneinander: „Wie Dateien und Ordner aufgebaut sind“ (`TreeScene`), „Wie das Internet Nachrichten zustellt“ (`PacketScene`), „DNS und Ports“ (`BookScene`, `HouseScene`), „Geheimschrift und Schlüssel“ (`WheelScene`). `BoardScene` (Text-Tafel für „Wo der Vergleich hinkt“) kommt schon mit Schritt 2. Jedes Video schaltet die Brücke in seiner Karte frei, „DNS und Ports“ hat keine Karte.

### D15 Ein Bild je Begriff: gemeinsame Bilderliste

Neu `src/content/de/metaphern.ts`: `METAPHERN: Record<MetaphorId, { begriff: string; bild: string; fremd: string[] }>`. `bild` ist das Wort, das im ganzen Spiel für den Begriff steht, `fremd` sind Bilder, die für diesen Begriff **nicht** verwendet werden dürfen. Abgleich mit dem Bestand (Stand `main`):

| Begriff | Bild (verbindlich) | schon in Gebrauch | nicht verwenden |
|---|---|---|---|
| Netz | Postsystem | Lexikon `ip-dns`, `netzwerk-internet` („wie ein Brief über mehrere Postämter“) | – |
| IP-Adresse | Hausnummer (Anschrift eines Geräts) | Lexikon `ip-dns` | Briefkasten, Telefonnummer |
| Router | Postamt | Lexikon `netzwerk-internet` | Tür, Tor |
| Datenpaket | nummerierte Postkarte | neu (Lexikon: „wie ein Brief“, passt) | – |
| Port | nummerierte Tür eines Hauses (Wohnungstür) | Lexikon und Handbuch `ports` | Briefkasten |
| DNS | Telefonbuch | Lexikon `ip-dns`, Handbuch `dns` | Adressbuch |
| Ordner | Schublade, Ordnerbaum | Lexikon `dateien-ordner`, Handbuch | – |
| Pfad | Wegbeschreibung | Lexikon `dateien-ordner` | – |
| Prüfsumme/Hash | Fingerabdruck, Einbahnstraße | Lexikon `hashes-pruefsummen`, Handbuch | – |
| Passwort-Manager | Tresor | Lexikon | – |
| Schlüssel | Schlüssel (wörtlich) | Lexikon `verschluesselung` | – |

**Befund beim Abgleich:** Der Router heißt an drei Stellen „Tür zum Internet“ (Handbuch `ip-router` core, `handbook.ts:150`; Hinweisstufe 3 von `where`, `texts.ts:667`; Lexikon `ip-dns`, Gateway „die Tür nach draußen“). Das kollidiert mit Ports als Türen. Diese drei Stellen werden auf das Postamt umformuliert (Task 1.12), sinngemäß „Der Router ist das Postamt deines Netzes: Alles nach draußen geht über ihn“. Das Lesebudget ist nicht betroffen (Handbuch-Kernsatz `ip-router` und Hinweisstufen zählen nicht, Task prüft das).

Ein Test prüft: (1) Jedes Video nennt in seinen Konzept-Szenen das `bild` jedes Begriffs aus `metaphors`. (2) Kein Text in Lexikon, Handbuch, Karten und Videos stellt einen Begriff in die Nähe eines `fremd`-Bilds (gleicher Satz). Die Prüfung ist eine einfache Satzsuche und darf über eine kleine Ausnahmeliste begründet übersteuert werden.

### D16 Aufbau eines Videos: Konzept, Metapher, Grenze, Spiel

Jedes Video erklärt **ein allgemeines Informatik-Konzept** (nicht einen Spielbefehl) und trägt dabei **eine durchgehende Metapher** aus der Lebenswelt von 10- bis 16-Jährigen: Post, Haus und Wohnungstüren, Schrank und Schubladen, Telefonbuch, Geheimschrift unter Freund:innen. Reihenfolge:

1. **Konzept mit Metapher** (Rolle `konzept`, Hauptteil): Bild und Fachwort stehen nebeneinander („Das Postamt heißt im Netz Router“), damit das Fachwort hängen bleibt.
2. **„Wo der Vergleich hinkt“** (Rolle `hinkt`, genau eine Szene, Text-Tafel oder ruhiges Bild): ein bis zwei Unterschiede zwischen Bild und Wirklichkeit, z. B. „Postkarten brauchen Tage, Datenpakete Millisekunden. Und eine Postkarte kann jede:r unterwegs lesen. Darum gibt es Verschlüsselung.“
3. **Bezug zum Spiel** (Rolle `spiel`, optional, nur am Ende): welcher Befehl oder welche App dazu passt, ohne Lösungen.

Videos und Themen:

| Schritt | Video | Konzept | Metapher | „Wo der Vergleich hinkt“ (Beispiel) | Spielbezug am Ende | Eintrag |
|---|---|---|---|---|---|---|
| 2 | Terminal: Mit dem Computer in Befehlen sprechen | Kommandozeile, Befehl, Option, Hilfe | Bestellung am Schalter: kurz, genau, Antwort kommt zurück | Der Computer versteht nichts von selbst, er nimmt jedes Zeichen wörtlich | `whoami`, `help whoami`, Tab, Pfeil hoch, Tippfehler (Befehle aus Mission 1) | `terminal` |
| 3 | Wie Dateien und Ordner aufgebaut sind | Dateisystem, Baum, Pfad | Schrank mit Schubladen, Pfad als Wegbeschreibung | Ordner kosten keinen Platz, und eine Datei in zwei Ordnern ist eine Kopie | `pwd`, `ls`, `cd`, `cat` | `dateien-pfade` |
| 4 | Wie das Internet Nachrichten zustellt | Netz, IP-Adresse, Router, Pakete, Umwege, Echo | Post: Hausnummer, Postamt, nummerierte Postkarten | Millisekunden statt Tage; Postkarten sind lesbar, darum Verschlüsselung | `ipconfig`, `ping` | `ip-router` |
| 5 | DNS und Ports | Namensauflösung, Dienste hinter Ports | Telefonbuch; Haus mit nummerierten Türen | Viele Telefonbücher, die sich Antworten merken; eine offene Tür heißt nicht, dass man eintreten darf | `nslookup` (ohne Rätsel-Werte) | `dns` |
| 6 | Geheimschrift und Schlüssel | Verschlüsselung, Schlüssel, Caesar | Geheimschrift unter Freund:innen, Caesar-Scheibe | Caesar ist in Sekunden geknackt; heute rechnen Computer mit riesigen Schlüsseln | Kryptolabor, `caesar` | `caesar` |

Die Szenentexte werden je Video **fachlich geprüft** (stimmt die Informatik, auch in der Vereinfachung?) und vom **Didaktik-Review abgenommen** (verständlich für 10-Jährige, keine Fehlvorstellung, Gendern, keine Angst- oder Suchtmuster). Beides steht als eigene Task vor dem Merge jedes Videos.

## Risks / Trade-offs

- [Kinder überspringen die Karte im Stil admin] → Der Kern (help, Tab) steht zusätzlich in der Begrüßungszeile und in der `help`-Fußzeile, also genau dort, wo getippt wird. Hinweisstufe 1 von `hidden` bleibt als Netz.
- [Lesebudget M2–M4 kippt] → Titel ≤ 5 Wörter, Ausgleich durch Kürzen, Test hält 900. Die Grenze bleibt 900 (F1).
- [Optionen ohne Beispiel bleiben abstrakt] → bewusst, um `-a` nicht zu verraten. Das Video „Dateien“ zeigt die Syntax `befehl -x` nur als Bild mit Platzhalter (F3).
- [Player zieht Aufmerksamkeit vom Spiel ab] → nur im Handbuch, kein Autoplay, keine Kette, kein Zähler, Dauer vorher sichtbar.
- [JS-Taktgeber kostet auf Schulrechnern Leistung] → nur während des Abspielens aktiv, ≤ 30 Bilder/s, nur wenige SVG-Elemente, Pause bei verborgenem Tab.
- [Untertitel-Live-Region nervt Screenreader] → beim Abspielen nicht live, Abschrift als Alternative. VoiceOver-Stichprobe im Kinder-Playtest.
- [Szenen-Baukasten wächst zu einem Grafik-Framework] → genau sieben Bildarten (D11), jede eine Datei, neue Bildarten nur per eigenem Change.
- [Metapher erzeugt falsche Vorstellungen] → Pflichtszene „Wo der Vergleich hinkt“ (D16), fachliche Prüfung und Didaktik-Abnahme je Video vor dem Merge.
- [Ein Begriff bekommt zwei Bilder] → gemeinsame Bilderliste `METAPHERN` mit Test über Lexikon, Handbuch, Karten und Videos (D15).

## Migration Plan

Kein Spielstand-Wechsel. Alte Spielstände hinter den vier Beats sehen keine Karten, haben aber nach dem Update den Handbuch-Eintrag „Terminal“ nicht, wenn sie schon in Mission 1 nach `m12-whoami` stehen. Deshalb: Beim Laden wird `terminal` freigeschaltet, wenn `whoami` freigeschaltet ist (kleine Ableitung in `loadState`, ohne Versionswechsel; Task 1.6). Zurückrollen: Merge-Commit zurücknehmen.

## Entscheidungen (2026-12-18)

Die Projektverantwortlichen haben alle Empfehlungen übernommen. Der Rest des Dokuments ist daran angeglichen.

| # | Frage | Entscheidung |
|---|---|---|
| F1 | Lesebudget | Kartentitel zählen mit, M2–M4 werden um je 5–8 Wörter gekürzt, die Grenze bleibt 900 (D6, Task 1.9) |
| F2 | Karte im Stil user | aufgeklappt bei Schritt 1 (D2) |
| F3 | Beispiel für Optionen | keins; `-a` bleibt das Aha, keine neue Option (D5) |
| F4 | „Wiederholen“ | immer sichtbar an fester Position (D12) |
| F5 | Wer ist im Video zu sehen | keine Figur, nur ein namenloser Cursor; Nyx und andere Figuren erscheinen nicht in Videos (Spec `explainer-videos`) |
| F6 | Ton | kein Ton in diesem Change, CSP bleibt (`media-src 'none'`) |
| F7 | Direkteinstieg | Handbuch-Eintrag „Terminal“ im Startprofil plus Begrüßungszeile reichen, `DirectIntro.tsx` bleibt unverändert |
| F8 | Weitere Karten (Prozesse, Passwort-Manager, Phishing) | erst nach dem Kinder-Playtest entscheiden |
| F9 | Video „Versteckte Dateien“ | Kann-Aufgabe nach Schritt 3 (Task 8.2) |

**Nachtrag vom selben Tag (Wunsch der Projektverantwortlichen):** Videos erklären allgemeine Informatik-Themen mit durchgehender, kindgerechter Metapher, enden mit „Wo der Vergleich hinkt“ und bringen den Spielbezug höchstens am Ende (D16). Ein Begriff hat im ganzen Spiel dasselbe Bild (D15). Die Themen der Schritte 3 ff. sind entsprechend umgestellt, „DNS und Ports“ ist ein eigenes Video. Szenentexte werden fachlich geprüft und didaktisch abgenommen.
