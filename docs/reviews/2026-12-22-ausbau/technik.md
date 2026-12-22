# Technik-Bericht: zwei bis drei neue Missionen nach Mission 4 (Social, Daten, Gruppen)

Stand: `main` b3b5f03, nur gelesen. Pfade relativ zum Projektordner.
Kennzeichnung: **[gemessen]** = mit dem echten Reducer bzw. Vite in einem Wegwerf-Skript außerhalb des Repos ausgeführt, **[Vorschlag]** = Entwurf, alles andere steht so im Code.
Die Testsuite habe ich nicht laufen lassen; Aussagen zu brechenden Tests stammen aus dem Lesen der Tests.

## 0. Kurzfassung

1. **Die Rang-Kopplung muss zuerst weg.** Ein Missionsende ist heute ein Rang-Effekt. Ein zweites Ende mit Rang 4 verwendet dasselbe Overlay und Flag wieder: Die nächste Mission startet sofort hinter einem Overlay „Mission 4 geschafft“ **[gemessen]**.
2. **Die Spec verbietet einen Rang nach Neon** (`openspec/specs/progression/spec.md:109-110`). Empfehlung: kein neuer Rang, eigener Effekt für das Missionsende.
3. **Alte Spielstände am Ende von Mission 4 laufen ohne Migration weiter** in die erste neue Mission **[gemessen]**.
4. **Der Gruppen-Chat gehört nicht in `ConvView`.** Er wird eine eigene Prüfansicht nach dem Muster des Kiste-Postfachs.
5. **Das Feed-Labor ist gut machbar:** reine Funktion, 12 Beiträge, 5 Gewichte mit je 4 Stufen.
6. **Bündelgröße ist kein Blocker.** Es sind 724 KB roh, rund 220 KB gzip. Nur Oberfläche nachladen, nie Story, Texte oder IDs.
7. **Zwei Missionen parallel zu bauen lohnt erst nach einer Vorarbeit**, weil fast alles in denselben zentralen Dateien liegt.

## 1. Checkliste: Was eine neue Mission überall braucht

„TS“ = der Build bricht ab, wenn es fehlt. „Test“ = ein vorhandener Test meldet es. „still“ = niemand meldet es.

### Vertrag und Engine
| Stelle | Was | Absicherung |
|---|---|---|
| `src/engine/types.ts:700` | `MissionId` erweitern | TS |
| `src/engine/types.ts:50-70` | neue `AppId` | TS über `ICONS` (`src/ui/icons.ts:27`) |
| `src/engine/types.ts:79-84` | `ConvId`, `PageId`, `Speaker` | teils TS (`PROFILES`, `SPEAKERS`, `PAGE_URLS`) |
| `src/engine/types.ts:142-173` | neue Effekte, falls nötig | TS nicht vollständig, `applyEffect` prüfen (`reducer.ts:254`) |
| `src/engine/types.ts:613-640` (Muster) | Ereignisnamen, Liste der Fehlversuche | still |
| `src/engine/types.ts:213-278`, `initial.ts:15` | Zustandsfeld | TS |
| `src/engine/reducer.ts:26-70`, `:366` ff. | Aktionen (Muster `mailMark` `:223`) | TS |
| `src/engine/persistence.ts:36-42` | Listen `APPS`, `SPEAKERS`, `CONVS`, `PAGES` | **teils still:** Eine fehlende App verschwindet beim Laden (`:570-572`). Fehlende Seite, Figur oder Unterhaltung verwirft den ganzen Stand |
| `src/engine/selectors.ts:4` | `CONV_IDS`, falls neue Unterhaltung | still |

### Story und Inhalte
| Stelle | Was | Absicherung |
|---|---|---|
| `src/content/de/story.ts` | Beats `m5-post` … Ende. Pflicht: `task`, `focus` bei Rätseln, `time` bei Nachrichten | Test (`task.content.test.ts:48`, `orientierung.story.test.ts:56`, `:234`) |
| wie oben | Jede Nachrichten-`textId` in genau einem Beat (`chatTimeline.ts:5-17`) | Test (`orientierung.story.test.ts:227`) |
| wie oben | `*-post` schaltet Chat, Browser, Pinnwand usw. idempotent frei (Vorbild `story.ts:671-683`) | teils Test |
| `src/content/de/texts.ts:10` | Chat, `choice.*`, `task.*`, `tip.*`, `bericht.*`, `hint.*` in user/admin/root | Fehlende Schlüssel TS; **fehlende Stil-Fassung fällt still auf admin zurück** (`logic/text.ts:5-8`), nur `task.*` ist hart geprüft |
| `texts.ts:592`, `:741`, `:765` | `HINTS` (drei Stufen), `HINT_CHIPS`, `NO_HINT_PUZZLES` für Grenzen | Test |
| `texts.ts:762-771`, `HintPanel.tsx:185-200` | Sprungknöpfe der Hinweise, je Ziel eigene Verdrahtung | still |
| `src/content/de/tips.ts:9` | Ziel-App je Tipp, genau eines | Test (`orientierung.story.test.ts:147`) |
| `src/content/de/missions.ts:24` | Eintrag mit `firstBeat`, Startprofil, `solutionMarkers` | Test (`missingMissionEntries`, `logic/missions.ts:21`) |
| `src/content/de/ui.ts:68-77`, `:285` | `mission.mN.title/teaser`, `end.title.*`, Feld-Beschriftungen | TS |
| `src/content/de/mails.ts:1`, `:109` | Auftrag mit Erlaubt/Nicht erlaubt, Antwort-Mail, `SENT_MAIL` | **`SENT_MAIL` still:** `report.ts:34` castet den Schlüssel |
| `src/content/de/reports.ts:10` | Bericht, Check, Empfänger:in | Test |
| `src/content/de/clues.ts:17` | Karten mit `mission` | Test (`orientierung.story.test.ts:211`, Quellenliste je Mission von Hand) |
| `src/content/de/handbook.ts` | Einträge; Kurzfassung höchstens 5 Sätze | Test je Mission |
| `src/content/de/encyclopedia/` | Artikel, `index.ts:30`; 80–150 Wörter, 2–4 Links mit Prüfdatum | Test (Artikelzahl fest, `encyclopedia.test.ts:37`) |
| `encyclopedia/spoilers.ts:48-54` | Lösungen der Mission ergänzen | **still** |
| `lexikon-verweise.ts:14`, `:39` | `LEX_GATES`, `COMMAND_TERMS` je Befehl | teils Test |
| `intros.ts:13`, `videos.ts:17`, `metaphern.ts:7` | Karte, Video, Bild je Begriff | Test, optional |
| `ask.ts:10-60`, `:107` | Fragen an Nyx | **still, siehe 4.8** |
| `people.ts:8`, `world.ts:32-66`, `theme.ts:52` | Figuren, Farben, Adressen, Lesezeichen | Test (Farbabstand, siehe 4.2) |
| `ranks.ts:8`, `Overlays.tsx:98-101` | Ende, siehe Abschnitt 2 | – |
| `adults.ts:23-30`, `:47-61` | Lernziele („Prolog und vier Missionen“), Gesprächsanlässe, Hilfestellen | **still** |
| README, `KONZEPT.md:50 ff.`, `docs/ARBEITSWEISE.md`, OpenSpec | Doku, Spec je Mission | – |

### Oberfläche
| Stelle | Was | Absicherung |
|---|---|---|
| `Desktop.tsx:34`, `:53-80` | App in Liste und `appContent` | **still:** Der `default`-Zweig zeigt ein leeres Fenster |
| `Desktop.tsx:51`, `pages.tsx:13` | neue Browser-Seite | teils TS |
| `device.ts:16` | `REMOTE_APPS`, nur wenn die App auf einem fremden Gerät läuft | still |
| Taskleiste (`TaskButton.tsx`, `orientation.ts:71-83`) | **nichts zu tun:** Kurzform „M5“ und Aufgabe werden abgeleitet | Test |
| Missionsauswahl (`MissionSelect.tsx:18`), Pinnwand (`Pinnwand.tsx:35`), Chat-Abschnitte | **nichts zu tun:** aus `MISSIONS` abgeleitet | – |
| `styles.css` (960 Zeilen, eine Datei) | Darstellung, drei Schriftgrößen, 1024 × 768 | teils Test |

### Terminal, falls neue Befehle
Je Befehl: `GAME_COMMANDS` (`terminal.ts:29`), Handler, Zeilenschlüssel mit Parametern (`:98`), Prüfung der Werte (`:208`), Rendern (`:318` ff.), UI-Texte `term.help/detail/example.*`, `COMMAND_TERMS`, Freischaltung per Effekt. Befehle ohne fremdes Gerät sind vorgesehen: Handler bekommen `env = null` (`:903`).

### Tests und Treiber
- Neu: `src/test/m5.ts` nach `src/test/m4.ts` (`directM5`, `M5_STEPS`, `playM5`).
- `src/test/story.ts:47-52`: `playAll` um die neue Mission verlängern. Viele generische Tests hängen daran.
- **Von Hand gepflegte Listen** mit `directM2`/`M3`/`M4`: `hintChips.test.ts:7-9`, `lexikon-verweise.content.test.ts:23-25`, `mission1.content.test.ts:3-5`, `intros.story.test.ts:14-16`, `orientierung.story.test.ts:187`. Eine neue Mission fehlt dort sonst still.
- `src/test/states.ts:71`: feste Liste der Unterhaltungen.
- `src/logic/missionStart.ts:57-117`: `pageTexts` ist TS-geprüft, **`appTexts` hat `default: []`**. Ohne neuen Zweig sieht die Lösungsprüfung den Inhalt der neuen App nicht.
- **Lesebudget:** `src/test/budget.ts` liefert Zählregeln und Mission 1; je Mission gibt es eine eigene Funktion wie `mandatoryM4` (`mission4.content.test.ts:53`). Grenze 900 Wörter (admin). Mission 4 liegt bei 899. Zum Budget zählen auch Bericht, Check, Overlay, Handbuch-Pflichttext und Inhalte, die man lesen muss, also auch Feed-Beiträge und Gruppennachrichten.
- Je Mission bisher fünf Testdateien: `engine`, `content`, `story`, `ui`, `integration`.

## 2. Was daran hängt, dass Mission 4 das Ende ist

### Fachlich im Code
- **Rang und Missionsende sind eins.** `rank` mit `final` setzt `mission-<rang>-end` (`reducer.ts:78`, `:282-283`), das Overlay liest Titel, Text und Ausblick über die Rangnummer (`Overlays.tsx:98-101`, `:107`).
- **Missionsgrenze im Test:** `missingMissionEntries` lässt eine Mission beim ersten Beat mit `rank` enden (`logic/missions.ts:28`). Eine Mission ohne Rang läuft dort bis zum nächsten Rang oder Storyende weiter und verdeckt fehlende Einträge.
- **Fehler bei Wiederverwendung [gemessen]:** Endet Mission 5 mit `rank: 4, final: true`, ist `overlay.closed:mission-4-end` schon gesetzt. Das Spiel springt sofort in `m6-post`, darüber liegt das alte Overlay.
- **Neon als letzter Rang:** `RANKS` (`reducer.ts:22`), `RANK_INFO` (`ranks.ts:8`), `ranks.complete` „Neon ist der höchste Rang …“ (`ui.ts:261`, gezeigt über `RankOverview.tsx:36`), `end.title.4` „Mission 4 geschafft: Rang Neon“ (`ui.ts:285`), `rank.text.4` als Rückblick (`:248`), `end.note.4` (`:287`).
- **„Geschichte bis hierhin geschafft“** steht nicht unter `mission.*`, sondern in `task.end` (`ui.ts:64`). Es erscheint nur beim letzten Beat (`orientation.ts:55-65`) und **wandert von selbst** ans neue Ende.

### Specs, die geändert werden müssen
- `progression/spec.md:109-114`: kein weiterer Rang, kein Hinweis darauf.
- `progression/spec.md:116-117`: Das Overlay von Mission 4 sagt, die Geschichte sei zu Ende, und zeigt keine Vorschau. Der erste Teil stimmt dann nicht mehr.
- `task-display/spec.md:60`: Zustand nach dem Schließen von Mission 4.

### Empfehlung [Vorschlag]
Neuer Effekt `{ type: 'missionEnd', mission: 'm5' }` mit Overlay-ID `mission-m5-end`. Inhalt aus Daten je Mission: Titel, Rückblick, „Neu für dich“, Ausblick. Rang bleibt Neon. Alte IDs `rank-1` und `mission-2-end` bis `mission-4-end` bleiben gültig, sonst werden alte Stände abgelehnt (`persistence.ts:104`, `:470`). Startprofile neuer Missionen tragen `rank: 4`.

Alternative: Neon ans neue Ende verschieben. Davon rate ich ab: Bestehende Spieler:innen haben Neon schon, ein Zurückstufen wäre ein sichtbarer Verlust.
Alternative: neue Ränge nach Neon. Technisch klein, widerspricht aber Spec und Konzept (`KONZEPT.md`, Zeile „Fortschritt“).

### Tests, die sich ändern
Fester letzter Beat `m4-neon`: `engine.test.ts:230`, `mission2.integration.test.tsx:56`, `mission4.story.test.ts:213-217`. `M4 = BEATS.slice(…)` ohne Ende: `mission4.story.test.ts:10`, `mission4.content.test.ts:41`. Aufgabe und Mission am Ende: `task.content.test.ts:34`, `:43`, `orientierung.ui.test.tsx:412`. Missionsliste: `missions.integration.test.ts:200`. Bleibt die Rangreihe, bleiben `content.test.ts:111-125`, `missionStart.test.ts:129` und `ui.test.tsx:546` unverändert. Weitere Tests, die nach dem Schließen von `mission-4-end` auf `m4-neon` prüfen, z. B. `mission4.engine.test.ts:324`, `mission4.integration.test.tsx:173`, einzeln ansehen.

### Gespeicherte Stände am Ende von Mission 4 [gemessen]
| Stand | Verhalten nach dem Update |
|---|---|
| Overlay geschlossen (`m4-neon`, „fertig“) | Beim Laden geht es direkt in `m5-post`. Rang 4 bleibt. Grund: `restoreState` ruft `advance` auf (`persistence.ts:608-611`) |
| Overlay noch offen | Overlay erscheint wieder, nach dem Schließen folgt `m5-post` |
| Export-Code vom Ende | gleicher Weg |

Keine Migration nötig, solange Beat `m4-neon` und Overlay `mission-4-end` erhalten bleiben. Wer Mission 4 beendet hatte, findet eine neue Mail vor, ohne Erklärung; das ist der gewohnte Übergang zwischen Missionen.

## 3. Spielstand

- **Version 11** (`types.ts:198`), gespeichert wird die Beat-ID statt des Index (`persistence.ts:614`).
- **Muster:** `MIGRATIONS[n]` hebt n auf n + 1 (`:248-298`), danach baut `normalize` den Zustand aus geprüften Feldern neu auf (`:454`). Unbekanntes wird abgelehnt oder fällt weg.
- **Neue Beats, Texte, Mails, Karten, Seiten, Apps** brauchen **keine** neue Version, nur die Listen aus Abschnitt 1.
- **Neues Zustandsfeld (klein bis mittel):** Typ, Anfangswert, Migration (ein Einzeiler wie `:293`), Prüffunktion wie `cryptoState` (`:177`), Aufruf in `normalize`, Gültigkeit im Reducer (`applyCrypto`, `reducer.ts:208`), Fixture `saveV11`, Migrations- und Manipulationstest. Die Zahl 11 steht fest in `persistence.test.ts:120`, `contracts.test.ts:49` und `:144`, `lexikon.test.tsx:275`.
- **Eingefroren halten:** `migrateV9` und `migrateV10` enthalten feste Listen bis `m4` (`:301`, `:372`). Neue Missionen dort **nicht** eintragen; sie gab es in diesen Versionen nicht.

**Ein Feld für alle neuen Missionen [Vorschlag], einmalig Version 12:**
```ts
/** Markierte IDs je Prüfaufgabe, z. B. 'datenspuren', 'gruppe', 'gruppe-blockiert'. */
marks: Record<ReviewId, string[]>;
/** Stand des Feed-Labors; null = noch nicht geöffnet. */
feed: { weights: Record<WeightId, 0 | 1 | 2 | 3>; signals: { post: PostId; kind: SignalKind }[] } | null;
```
Geprüft gegen ein Inhaltsregister, nur eigene Schlüssel. So brauchen die zweite und dritte Mission voraussichtlich keine weitere Version. `marks` ersetzt nicht `crypto.marked`; das bleibt, wie es ist.

**Grenzen [gemessen, admin]:** Am Ende von Mission 4 stehen 101 Flags und 84 Nachrichten, Grenze je 500 (`limits.ts:3`). Der Export-Code hat 3.254 Zeichen, je Mission kommen etwa 600–700 dazu. Mit drei Missionen wären es etwa 5.200. Platz genug; `importCode` erlaubt 65.536 (`:30`).
Achtung: Eine Nachrichtenliste über 500 würde beim Laden **abgelehnt**, der Reducer begrenzt sie nicht. Gruppennachrichten deshalb als Inhaltsdaten führen, nicht in `state.messages`.

**Datenschutz:** Keine Eingaben speichern. Selbstauskünfte („Welche Apps nutzt du?“) nur lokal im Fenster halten wie in `CheckOverlay` (`Overlays.tsx:162`).

## 4. Wiederverwendbar oder neu

| Baustein | Urteil | Aufwand |
|---|---|---|
| 4.1 Markieren (`mailbox-review`) | Muster übernehmen, Code verallgemeinern | mittel |
| 4.2 Gruppen-Chat | neue Ansicht | groß |
| 4.3 Browser-Seiten | wiederverwenden | klein |
| 4.4 Feed-Labor | Muster Kryptolabor, neuer Inhalt | groß |
| 4.5 Pinnwand | wiederverwenden | klein |
| 4.6 Bericht | wiederverwenden | klein |
| 4.7 Karten und Videos | wiederverwenden; neue Szene kostet mehr | klein je Karte, mittel je Video |
| 4.8 „Frag Nyx“ | anpassen | klein |

**4.1 Markieren.** Gut übertragbar: IDs mit `minStyle`, Begründung bei falschem Markieren, Fehlversuch nur einmal, Live-Region, Fokus-Rückgabe (`Mail.tsx:73-185`, `reducer.ts:214-237`, `postfach.ts`). Nicht übertragbar: Alles ist fest an `KISTE_INBOX`, `crypto.marked` und `phishing: boolean` gebunden. Für die neuen Missionen braucht es statt ja/nein eine Kategorie, z. B. `druck`, `geheimhaltung`, `daten`, `ausgrenzung`, `harmlos`. Der Stilwechsel mitten in der Aufgabe muss neu prüfen, ob alles gefunden ist (`reducer.ts:377-380`).

**4.2 Gruppen-Chat.** `ChatApp` zeigt fest nur `nyx` (`Chat.tsx:376`). Auch Zählung (`Desktop.tsx:122`), Leuchten (`orientation.ts:32`) und Tipp-Ende (`Chat.tsx:89`) kennen nur `nyx`. `blocked` sperrt eine **ganze Unterhaltung** und blendet Antworten aus, keine Person (`types.ts:251`, `Chat.tsx:184`). `personOf` macht jede Nachricht ohne Absender:in zu Nyx (`people.ts:22-25`).
- Empfehlung: Gruppe als Inhaltsdaten (`GroupDef` mit Personen und Nachrichten) in einer eigenen Prüfansicht, **ausdrücklich als Übungsgruppe oder Auftrag gekennzeichnet**. Blockieren und Melden sind Einträge in `marks`.
- Kein freies Textfeld, Meldegründe zur Auswahl.
- **Farben sind knapp:** Jede Figur braucht ΔE ≥ 15 zu allen Figuren-, Spieler- und Reizfarben, auch bei drei Farbfehlsichtigkeiten (`people.theme.test.ts:12-31`). Schon 13 Farben sind belegt. Gruppenmitglieder bekommen deshalb eine gemeinsame neutrale Farbe und Initialen.

**4.3 Browser-Seiten.** Neue `PageId`, Komponente in `pages.tsx`, Adresse und Lesezeichen in `world.ts`. Geeignet für Profilseite, Datenschutzerklärung und Einstellungen von „Swyp“. Muster für sammelbare Stellen: `Clue`.

**4.4 Feed-Labor.** Vom Kryptolabor übernehmbar:
- `useLabRunner` (`Kryptolabor.tsx:134-149`): Knopf löst einen Terminal-Befehl aus, das Ergebnis kommt aus dem Terminal-Verlauf. So sind beide Wege gleichwertig.
- Drehfeld mit Pfeiltasten (`:68`), Live-Satz (`:152`), Reiter nach Freischaltung (`:173`).

Anders lösen:
- Das Kryptolabor verlangt eine Anmeldung am fremden Gerät (`:185`). Das Feed-Labor sollte auf dem **eigenen Notebook** laufen. Das spart Gerät, Zugang, Anmelde- und Abmelde-Beat und Lesebudget.
- Gewichte ändern sich oft, das Terminal hält nur 200 Zeilen (`limits.ts:8`). Regler deshalb erst mit „Feed neu berechnen“ anwenden, nicht bei jedem Schritt.
- Befehle etwa `feed zeigen`, `feed gewicht aufregung 0`, `feed warum <beitrag>`. Ausgabe höchstens 20 Zeilen (`terminal.ts:260`). `VALUE_CHECKS.n` erlaubt nur 0–99 (`:215`), Punktzahlen also klein halten oder eigenen Parameter anlegen.

**4.5 Pinnwand.** Karten gruppieren sich selbst nach Mission. Der Baukasten darunter ist auf das Passwort aus Mission 1 zugeschnitten (`Pinnwand.tsx:28`, `:132`) und passt nicht zu Datenspuren. Karten nur als Sammlung nutzen.

**4.6 Bericht.** `ReportDef` kann Pflichtfunde, Ablenker, Haltungsfragen, Optionen nach Flag, Antwort-Mail und Check. Reicht für „Vorfall melden“ an eine erwachsene Vertrauensperson. `reportFormActive` leitet das Formular aus der Mission ab (`report.ts:19`); **je Mission ist nur ein Bericht sinnvoll**, der erste passende gewinnt.

**4.7 Karten, Videos, Bilder.** Karte: `IntroId`, Textschlüssel `intro.*`, höchstens 80 Wörter, höchstens ein Handbuch-Ziel. Video: sieben Bildarten sind vorhanden; `board` und `packets` decken viel ab. Bilder für „Algorithmus“, „Profil“ und „Datenspur“ gehören **vor** dem Texten in `metaphern.ts`. Offene Entscheidung F8: Weitere Karten erst nach dem Kinder-Playtest (`docs/ENTSCHEIDUNGEN.md`, Nachtrag 2026-12-18).

**4.8 „Frag Nyx“.** `instagram`, `tiktok`, `video` und `foto` lösen heute die Kontakt-Schutzantwort aus (`ask.ts:35-56`), und diese geht den Begriffsfragen vor (`logic/ask.ts:64-68`). „Wie funktioniert TikTok?“ bekommt also die falsche Antwort. Neue Begriffe wie „Algorithmus“ kommen in `ASK_TERMS`. Bei der Änderung darf der Schutz vor Kontaktaufnahme nicht schwächer werden.

**Leitplanke aus dem Didaktik-Review:** Dark Patterns werden nur gezeigt, nie an Spieler:innen ausgeübt (`docs/reviews/2026-12-12-didaktik.md:63`). Technisch: Feed mit festem Ende, kein automatisches Nachladen, kein Autoplay, keine Zähler oder Serien.

## 5. Empfehlungs-Algorithmus [Vorschlag]

```ts
export type WeightId = 'interesse' | 'sog' | 'aufregung' | 'folgen' | 'ruhe';
export type Weights = Record<WeightId, 0 | 1 | 2 | 3>;
export type SignalKind = 'ganz' | 'like' | 'weiter';     // ganz angesehen, gemocht, weitergewischt
export interface Signal { post: string; kind: SignalKind }
export interface FeedPost {
  id: string;
  topic: 'sport' | 'tiere' | 'drama' | 'kreativ' | 'alltag';
  follow: boolean;                                     // Konto, dem man folgt
  hook: 0 | 1 | 2 | 3 | 4;                             // hält am Bildschirm
  upset: 0 | 1 | 2 | 3 | 4;                            // regt auf
  calm: 0 | 1 | 2 | 3 | 4;                             // tut gut, hat ein Ende
  ad?: true;
}
export interface Ranked { id: string; score: number; parts: Record<WeightId, number> }

const SIGNAL = { ganz: 2, like: 2, weiter: -1 } as const;

export function interests(posts: readonly FeedPost[], signals: readonly Signal[]): Map<FeedPost['topic'], number> {
  const topic = new Map(posts.map((p) => [p.id, p.topic]));
  const m = new Map<FeedPost['topic'], number>();
  for (const s of signals) {
    const t = topic.get(s.post);
    if (t) m.set(t, (m.get(t) ?? 0) + SIGNAL[s.kind]);
  }
  for (const [t, v] of m) m.set(t, Math.min(4, Math.max(0, v)));   // erst am Ende begrenzen: Reihenfolge egal
  return m;
}

export function rankFeed(posts: readonly FeedPost[], signals: readonly Signal[], w: Weights): Ranked[] {
  const i = interests(posts, signals);
  return posts
    .map((p, index) => {
      const parts = {
        interesse: w.interesse * (i.get(p.topic) ?? 0),
        sog: w.sog * p.hook,
        aufregung: w.aufregung * p.upset,
        folgen: w.folgen * (p.follow ? 4 : 0),
        ruhe: w.ruhe * p.calm,
      };
      return { id: p.id, parts, score: Object.values(parts).reduce((a, b) => a + b, 0), index };
    })
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ index: _index, ...r }) => r);
}
```

- Nur ganze Zahlen, kein Zufall, keine Uhr. Gleichstand entscheidet die feste Reihenfolge im Inhalt.
- `parts` beantwortet „Warum sehe ich das?“ und speist Labor und Terminal.
- Die Rückkopplung zeigt eine zweite reine Funktion: Runde n liefert Signale für Runde n + 1, höchstens drei Runden, ausgelöst per Knopf.
- **Lösungsprüfung als Eigenschaft statt fester Zahlen**, z. B. „kein Beitrag mit `upset ≥ 3` unter den ersten fünf“. So gelten mehrere Lösungen.
- `hook`, `upset` und `calm` sind im echten Leben Schätzungen eines Modells. Das gehört in „Wo der Vergleich hinkt“.
- **Tests:** gleiche Eingabe, gleiche Ausgabe; Reihenfolge der Signale egal; alle Gewichte 0 ergibt die Inhaltsreihenfolge; ein höheres Gewicht senkt nie einen eigenen Teilwert; für jeden Lernschritt existiert eine Einstellung; Startwerte lösen das Ziel nicht.

**Wie viele Beiträge?** 12 Kandidaten, 5 sichtbar. Probe mit 12 Beispielbeiträgen und einer Vorfassung derselben Formel **[gemessen]**: 1.024 Einstellungen ergeben 239 verschiedene erste Fünf und 6 verschiedene Plätze 1. Ohne Signale und mit Gewicht auf Sog und Aufregung stehen Streit und Challenge oben, mit „Folgen“ und „Ruhe“ kommen Freund:innen und Basteln. Je Beitrag höchstens 10–12 Wörter: 12 Beiträge kosten damit bis zu etwa 140 Wörter des Budgets von 900.

## 6. Nachladen und Bündel

**Gemessen:** Hauptdatei 723.935 Byte im vorhandenen `dist`, rund 220 KB gzip bei einem Vergleichsbau. Erklärvideo-Chunk 19 KB. Anteile vor dem Verkleinern: React etwa 560 KB, Inhalte 306 KB, Apps 133 KB, übrige Oberfläche 142 KB, Logik 89 KB. Kryptolabor und Netzkarte sind mit je knapp 20 KB klein.

**Nachladen lohnt:** Oberfläche des Feed-Labors samt Beitragstexten, Ansicht des Gruppen-Chats samt Nachrichten, neue Videoszenen (im vorhandenen Chunk).

**Nicht nachladen:**
- `story.ts`, `texts.ts`, `missions.ts`, Mails: Reducer, `TextKey`-Typen und Ladeprüfung brauchen sie synchron (`persistence.ts:85`, `:455`; `GameContext` lädt synchron).
- IDs, Gewichte und Lösungsregeln: kleine Datei `feed.ids.ts` im Hauptbündel, große Texte im Chunk. Sonst kann ein Spielstand nicht geprüft werden.
- Rang- und Terminal-Logik: Das Terminal rechnet synchron. Die Zahlenwerte der 12 Beiträge gehören deshalb ins Hauptbündel.

**CSP** (`vite.config.ts:12-25`):
- `import()` vom eigenen Host ist durch `script-src 'self'` gedeckt; die Videos machen es schon. Das Modulepreload-Polyfill bleibt aus, weil `connect-src 'none'` gilt.
- CSS im Chunk wäre durch `style-src 'self'` gedeckt; einfacher bleibt `styles.css`.
- **Bilder:** `img-src 'self'` verbietet `data:`-Adressen, `media-src 'none'` verbietet Video und Ton. Feed-Beiträge werden Inline-SVG oder Text, keine Videos.
- Kein Worker, kein `fetch`, kein nachgeladenes JSON.

**Ausfall des Chunks:** Bei den Videos ist er verzichtbar, eine Pflicht-App wäre eine Sackgasse, etwa nach einem neuen Deploy mit alter Seite im Tab. Nötig sind eine Meldung mit Neuladen-Knopf und ein Terminal-Weg, der ohne Chunk auskommt. Der Fortschritt liegt lokal und übersteht das Neuladen.

**Tests:** `setup.ts:16` lädt den Video-Chunk vorab. Neue Chunks brauchen dasselbe. `lazy.tsx` zu einem allgemeinen Helfer machen und die Importsperre aus `lazy.test.tsx:118-128` je Chunk ergänzen. `reachableTexts` liegt in `missionStart.ts`, das auch der Reducer einbindet. Ein Import der Beitragstexte dort kann sie ins Hauptbündel ziehen; die Prüffunktionen vorher in eine reine Testdatei verschieben.

**Urteil:** Für Mission 5 empfehlenswert, nicht zwingend. Es gibt keine Größengrenze im Build, nur eine Vite-Warnung ab 500 KB.

## 7. Risiken, Vorarbeit, Reihenfolge

### Vorher klären
1. **Offener Change** `add-themen-einfuehrungen-und-erklaervideos`: Abnahmen und Archivierung stehen noch aus (`tasks.md:23`, `:77-165`). Er ändert die Specs `handbook` und `terminal`. Erst abschließen.
2. **Nummern festlegen.** `KONZEPT.md:60-61` plant Mission 5 „Die Endlosschleife“ (Feedcorp, Swyp) und Mission 6 „Glitzerkristalle“. Kommen Daten und Gruppen dazu, verschiebt sich die Liste. `m5` steht danach in Beat-IDs, Flags und Spielständen und lässt sich nur mit Migration ändern.
3. **Rang:** Neon bleibt der letzte (Empfehlung).
4. **Kinder-Playtest** bis Mission 4 steht aus und kann Bedienmuster ändern, die hier kopiert würden.

### Vorarbeit als eigener kleiner Change [Vorschlag]: `prepare-weitere-missionen`
| Teil | Aufwand |
|---|---|
| A. Missionsende vom Rang lösen, Overlay-Daten je Mission, `missingMissionEntries` anpassen, Specs ändern | mittel |
| B. Tests vom Ende „m4-neon“ lösen, `M4` begrenzen, Missionslisten aus einem Register `src/test/missions.ts` | klein |
| C. `story.ts` je Mission aufteilen (`story/m1.ts` … mit `BEATS = [...]`) | klein, reine Verschiebung |
| D. `texts.ts` und `ui.ts` je Mission aufteilen, per Spread zusammenführen; Typ `TextKey` bleibt | klein bis mittel, Doppelte per Test ausschließen |
| E. Spielstand 12 mit `marks` und `feed` | klein bis mittel |
| F. Prüf- und Markierlogik verallgemeinern | mittel |

A und B sind Pflicht vor der ersten neuen Mission. C und D sind Pflicht, wenn zwei Missionen gleichzeitig entstehen. E erst einchecken, wenn die Entwürfe feststehen; ein veröffentlichtes Feld lässt sich nur per Migration ändern. F zusammen mit der ersten Mission, die markiert, und am Kiste-Postfach nur dann umbauen, wenn dessen Tests unverändert bleiben.

### Dateien, die Parallelarbeit verhindern
- **Hart, gleiche Stellen:** `story.ts` (Array-Ende), `types.ts`, `persistence.ts`, `reducer.ts`, `texts.ts`, `ui.ts`, `missions.ts`, `test/story.ts`.
- **Mittel, additive Listen:** `Desktop.tsx`, `terminal.ts`, `styles.css`, `handbook.ts`, `mails.ts`, `reports.ts`, `clues.ts`, `world.ts`, `HintPanel.tsx`, `adults.ts`, `encyclopedia/index.ts`, `spoilers.ts`, `metaphern.ts`, `icons.ts`, `theme.ts`.
- **Gut parallel:** neue Dateien wie `logic/feed.ts`, `content/de/feed.ts`, `content/de/gruppe.ts`, die App-Komponenten, Lexikon-Artikel, `test/mN.ts`.
- `docs/ARBEITSWEISE.md` verlangt genau einen Schreiber je Dateibereich.

### Reihenfolge
1. Offenen Change abschließen, Nummern und Rang entscheiden.
2. Vorarbeit A–D, danach E, wenn die drei Entwürfe stehen.
3. **Mission Feed:** reine Funktion mit Tests, dann Terminal, Labor, Story, Texte.
4. **Mission Daten:** nutzt Swyp aus Mission Feed weiter und führt das allgemeine Markieren (F) an einfachen Listen ein.
5. **Mission Gruppen:** nutzt F mit Kategorien, dazu Blockieren und Melden. Inhaltlich am heikelsten, braucht die gründlichste Didaktik- und Jugendschutzprüfung und profitiert davon, dass die Mechanik schon steht.

Parallel möglich: Lexikon, Handbuch-Entwürfe und reine Logik der nächsten Mission, während die vorige verdrahtet wird.

### Aufwand je Baustein
| Baustein | Aufwand |
|---|---|
| Feed-Logik | klein |
| Feed-Labor mit Terminal-Befehlen | groß |
| Swyp als Browser-Seite | mittel |
| Berechtigungen und Datenspuren auswerten | mittel (nach F) |
| Gruppen-Prüfansicht mit Blockieren und Melden | groß |
| Bericht, Pinnwand, Tipps, Auswahl je Mission | klein |
| Texte in drei Stilen im Lesebudget je Mission | groß |
| Tests je Mission | mittel bis groß |
| Karte „Kurz erklärt“ / Video | klein / mittel |
| Eltern-Seite, Lexikon, „Frag Nyx“ | klein bis mittel |

### Weitere Risiken
- **Lesebudget:** Feed-Beiträge, Protokolle und Gruppennachrichten sind Pflichtlektüre. Bei 900 Wörtern bleibt für Chat und Erklärungen wenig. Umfang früh zählen, nicht am Ende kürzen.
- **Desktop-Platz:** Heute gibt es bis zu 12 Symbole. Höchstens eine neue App je Mission; die Auswertung der Daten passt in Browser, Dateien oder Mail.
- **Stiller Direkteinstieg:** Neue Missionen dürfen Swyp-Wissen aus Mission 5 nicht voraussetzen. Erinnerungssätze nur mit Flag-Bedingung (Muster `story.ts:703-705`).
- **Lösungsprüfung:** Marker müssen eindeutige Zeichenketten sein. Allgemeine Wörter wie „Standort“ schlagen überall an. Bei Gewichten und Kategorien gibt es keine sinnvollen Marker; dort die IDs prüfen.
- **Hilfestellen** (116 111, juuuport) sind schon auf der Eltern-Seite und im Handbuch „Fake-Kontakte“. In der Gruppen-Mission müssen sie ohne Rätselfortschritt erreichbar sein.
