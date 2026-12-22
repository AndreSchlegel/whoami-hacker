# Design: Vorarbeit für die Missionen 5 bis 8

## Context

Geprüft am Code (Stand 4588ff1):

- `applyEffect` behandelt `rank` als Rangwechsel und öffnet `mission-<rang>-end`. `RankOverlay` erkennt die ID über `^mission-(\d+)-end$`.
- `missingMissionEntries` in `logic/missions.ts` beendet eine Mission beim ersten Beat mit `rank`.
- `overlayIds` in `engine/persistence.ts` kennt nur Overlays aus `overlay`- und `rank`-Effekten. Ein unbekanntes Overlay macht den Stand ungültig.
- `restoreState` ruft `advance` auf. Ein Stand mit dem Flag `overlay.closed:mission-4-end` rückt deshalb von selbst in einen neuen Beat nach `m4-neon`.
- `SAVE_VERSION` ist 11. Unbekannte Apps fallen beim Laden still weg, unbekannte Seiten, Figuren und Unterhaltungen lehnen den Stand ab.
- `restoreState` führt `enter` des aktuellen Beats nicht aus. Eine Szene lässt sich nach dem Laden also nicht einfach neu starten.
- `saveLocal` läuft in `GameContext` nach jeder Zustandsänderung. `clearLocal` löscht nur den Hauptschlüssel, nicht die Sicherungskopie.
- `emit` speichert jedes Ereignis als Flag. Ohne Gegenmaßnahme stünde im Export-Code, was ein Kind in einer heiklen Mission gewählt hat.

## Goals / Non-Goals

**Goals:** ein Satz Bausteine für vier Missionen; eine einzige Migration; Schutzbausteine, die sich automatisch prüfen lassen; Veröffentlichung mit Mission 5 ohne tote Verweise.

**Non-Goals:** Missionsinhalte, neue Ränge, Belohnungen, Umbau der Engine über die genannten Stellen hinaus.

## Schnittstelle für heikle Missionen

Verbindlich für `add-mission-7-gruppenchat` und `add-mission-8-nur-unter-uns`. Grundlage ist Festlegung 1 und 2 der Gegenprüfung.

### Prinzip

Solange eine heikle Mission läuft, ist der dauerhafte Spielstand **eingefroren**. Er bleibt auf dem Stand am Tor der Mission. Der laufende Stand lebt nur in diesem Tab. Am Ende entsteht auf jedem Weg derselbe neue Stand. Niemand räumt etwas auf, weil nichts aus der Mission je im dauerhaften Stand ankommt.

| Name | Bedeutung |
|---|---|
| **T** (Torstand) | Spielstand im Beat `<id>-tor`, vor „Spielen“ |
| **R** (laufender Stand) | Kopie von T, in der gespielt wird |
| **E** (Endstand) | T plus feste Effekte, Ergebnis von `closeSensitive(T, id)` |

### Was eine heikle Mission liefert

```ts
interface SensitiveDef {
  topic: TextKey;      // Thema für die Vorwarnung, „In diesem Auftrag geht es um …“
  note?: TextKey;      // ein Zusatzsatz in der Vorwarnung, z. B. „Wenn du magst, spiel zusammen mit …“
  essentials: TextKey; // „Nur das Wichtigste lesen“, eigener Text, höchstens 150 Wörter (Mission 8: 190)
  card: TextKey;       // Schutzkarte beim Überspringen, höchstens 60 Wörter
  folder: TextKey;     // ein allgemeiner Satz auf dem Mappenblatt, ohne Schutzkarte
  handbook: string[];  // Einträge, die nach jedem Weg freigeschaltet sind
}
```

`MissionDef.sensitive?: SensitiveDef`. Dazu die Beats:

| Beat | Vorgabe |
|---|---|
| `<id>-tor` (erster) | `enter: []`, `until: ['gate.play:<id>']` |
| Beats dazwischen | frei. Kennungen brauchen kein bestimmtes Präfix |
| `<id>-ende` (letzter) | `enter: [{ type: 'missionEnd', mission: '<id>' }]`, `until: ['mission.closed:<id>']` |

Die Mission darf Apps, Seiten, Mails und Handbuch-Einträge in R frei schalten. Nach dem Ende ist davon nur noch da, was in `handbook` steht. Braucht eine Mission den Chat, schaltet sie ihn im ersten Beat nach dem Tor selbst frei. Gleiches gilt für Browser und Teamseite (`unlockPage neon-team`), damit alle Mitglieder prüfbar sind.

Startprofil: Flags `start.direct` und `pwmanager.setup`, **nie** `start.direct:<id>`.

### Was die Vorarbeit liefert (`logic/sensitive.ts`)

| Funktion | Aufgabe |
|---|---|
| `openSensitive(T, id)` | liefert R: Kopie von T mit `gate.play:<id>`, danach `advance` |
| `closeSensitive(T, id)` | liefert E, siehe unten |
| `durable(state, session)` | liefert, was gespeichert und exportiert wird: T, solange eine Sitzung läuft, sonst `state`. Beim Direkteinstieg vor „Spielen“ liefert es `null`: Es wird nichts geschrieben |

`GameContext` hält neben `state` eine Sitzung `{ id, gate: T } | null`. „In einer heiklen Mission“ heißt immer: `session !== null`. Die Sitzung steht nicht in `GameState`.

**`closeSensitive(T, id)`** tut immer genau das:

1. Handbuch-Einträge aus `handbook` ergänzen und als neu markieren, soweit sie in T fehlen
2. Flag `mission.closed:<id>` setzen. Daraus leitet die Mappe ihr Blatt ab
3. Beat auf `<id>-ende` setzen, **ohne** dessen `enter` auszuführen
4. `advance` aufrufen

R ist kein Parameter. Deshalb kann der Weg das Ergebnis nicht beeinflussen. Folgt eine Mission, steht E an deren Anfang. Folgt keine, bleibt E auf `<id>-ende` mit erfülltem `until`, und `storyFinished` gilt. Kommt später eine Mission dazu, rückt derselbe Stand beim Laden durch `advance` von selbst dorthin.

### Was wo steht, je Phase

| Phase | Bildschirm | localStorage | sessionStorage | Export-Code |
|---|---|---|---|---|
| Auftrag liegt bereit | Desktop | T | leer | T |
| Vorwarnung, Lesetext oder Schutzkarte offen | Fenster | T | leer | T |
| Mission läuft | Desktop mit R | T | `{ id, gate: T, run: R }` | T |
| Notausstieg | Startbildschirm | T | wie oben | T |
| Mission beendet, gelesen oder übersprungen | nach dem Spielen Abschlussfenster, sonst Desktop | E | leer | E |

- Schlüssel im sessionStorage: `whoami-hacker.tab`. Geschrieben wird nach jeder Aktion, wie sonst im localStorage.
- **Einstellungen** (Schrift, Stil, Effekte, Rahmen, Hintergrund, Avatar, Farbe) sind die einzige Ausnahme vom Einfrieren. Eine Änderung geht sofort in R **und** in T und damit in den localStorage. E übernimmt sie über T.
- Das Abschlussfenster ist UI-Zustand, kein `state.overlay`. Sobald `<id>-ende` erreicht ist, wird **zuerst** E gespeichert und die Sitzung gelöscht, dann öffnet sich das Fenster. Es zeigt den Export-Code von E. Wer jetzt neu lädt, verliert nichts. Der Inhalt steht weiter hinter „Noch einmal lesen“ in der Mappe.
- Nach dem Ende schließt das Spiel alle Fenster. Das Terminal zeigt wieder den Stand aus T.

### Sonderfälle

| Fall | Verhalten |
|---|---|
| **Neuladen** während der Mission | Es gilt R aus dem sessionStorage, geprüft wie jeder Spielstand mit `restoreState`. Zuerst erscheint der normale Startbildschirm. „Weiterspielen“ öffnet das Rückkehrfenster |
| **Tab geschlossen** | R ist weg. Beim nächsten Öffnen liegt der Auftrag wieder bereit, mit Vorwarnung |
| **Tab wiederhergestellt** | Manche Browser stellen dabei auch den sessionStorage wieder her. Dann geht es weiter wie nach dem Neuladen. Die Texte versprechen deshalb nicht „unwiederbringlich gelöscht“ |
| **Zweiter Tab** | Er liest T und zeigt den bereitliegenden Auftrag. Von der laufenden Mission im ersten Tab weiß er nichts |
| **Beide Tabs spielen** | Vor dem Fortsetzen und vor dem Speichern von E oder geänderten Einstellungen liest das Spiel den localStorage. Steht dieser Stand noch am selben Tor, gilt er als aktuelles T: Die Mission läuft weiter, und E entsteht aus ihm. Steht er woanders, gilt der localStorage. Die Sitzung wird verworfen, nichts wird überschrieben, und ein neutraler Hinweis sagt: „In einem anderen Tab wurde weitergespielt. Hier gilt jetzt dieser Stand.“ |
| **Dieser Tab wartet noch am Tor, der andere hat die Mission abgeschlossen** | Vor jedem Speichern am Tor einer heiklen Mission prüft das Spiel, ob der gespeicherte Stand schon `mission.closed:<id>` enthält. Dann gilt der gespeicherte, mit demselben Hinweis. Nur eine geänderte Einstellung kommt dazu |
| **Stand in einem anderen Tab gelöscht** | Sitzung verwerfen, Startbildschirm mit dem Hinweis „Hier ist kein Spielstand mehr gespeichert.“ |
| **sessionStorage gesperrt oder voll** | R bleibt im Arbeitsspeicher, die Mission ist normal spielbar. Nach dem Neuladen beginnt sie am Tor. Der Pausentext sagt das (Variante unten) |
| **localStorage gesperrt** | wie bisher: Spielen geht, Speichern nicht. Auch eine Sitzung wird dann nicht fortgesetzt |
| **sessionStorage beschädigt oder aus alter Fassung** | Sitzung ohne Meldung verwerfen, es gilt T |
| **Neues Spiel, Code laden, andere Mission, Spielstand löschen** | löscht die Sitzung, sobald der Stand wirklich ersetzt ist |
| **Direkteinstieg** | Nach Stil, Einstieg und Name entsteht T aus dem Startprofil, nur im Arbeitsspeicher. Die Vorwarnung öffnet sich sofort. Erst „Spielen“ schreibt T in den localStorage |
| **Direkteinstieg mit vorhandenem Stand** | Die übliche Bestätigung kommt vorher. Ersetzt wird erst mit „Spielen“. Wer in der Vorwarnung liest oder überspringt, landet danach im Startmenü. Der alte Stand ist Byte für Byte gleich, die Mission gilt als nie begonnen |
| **Letzte Mission im Spiel** | E bleibt auf `<id>-ende`, Text „Geschichte bis hierhin geschafft“ |
| **Später ergänzte Mission** | wird beim nächsten Laden angeboten, auch nach dem Überspringen |

### Drei Wege, ein Ergebnis

- **Spielen:** Tor → R → `<id>-ende` → E
- **Nur das Wichtigste lesen:** Vorwarnung → `essentials` → „Fertig“ → E
- **Überspringen:** Vorwarnung oder Rückkehrfenster → `card` → „Weiter“ → E

Das Abschlussfenster erscheint nur nach dem Spielen. Nach dem Lesen und Überspringen geht es direkt zum Desktop.

„Noch einmal lesen“ in der Mappe zeigt auf jedem Weg dasselbe in fester Reihenfolge: Lesetext (`essentials`), Schutzkarte (`card`), Abschlusstext der Mission. So verrät auch die Mappe den Weg nicht.

Beim Direkteinstieg mit vorhandenem Stand ändert Lesen oder Überspringen nichts, auch der Handbuch-Eintrag wird dann nicht freigeschaltet. Der Lexikon-Artikel ist immer lesbar.

„Fertig“ und „Weiter“ lösen den Schritt aus. Wer das Fenster vorher schließt, steht wieder am Tor.

### Notausstieg

Der Knopf „Pause / Raus hier“ steht während der Sitzung in der System-Zone. Alt+Q tut dasselbe.

- Der Tastendruck wird am Fenster in der Capture-Phase geprüft: `event.altKey && event.code === 'KeyQ'`, nicht `event.key`. Mit `ctrlKey`, `metaKey` oder `getModifierState('AltGraph')` zählt er nicht: AltGr+Q ist auf deutschen Windows-Tastaturen das „@“. Auf dem Mac bleibt `AltGraph` außer Acht, weil Firefox dort auch die Wahltaste so meldet. Auf dem Mac erzeugt die Kombination sonst „œ“. `preventDefault` verhindert das Zeichen im Eingabefeld. `code` meint die Tastenposition, auf einer französischen Tastatur liegt dort „A“. Der Knopf bleibt deshalb immer sichtbar.
- Er wirkt auch in Eingabefeldern, im Terminal, bei offenem Overlay, in der Vorwarnung und bei offenem Hilfe-Panel.
- Danach ist sofort der **normale Startbildschirm** zu sehen, mit denselben Knöpfen wie immer. Er nennt weder Mission noch Thema und bietet kein Überspringen an, damit einer mitlesenden Person nichts auffällt. Offene Fenster und Dialoge sind aus dem DOM entfernt, der Seitentitel ist der übliche.
- Darunter steht klein der Pausentext:
  - normal: „Pause. Solange dieser Tab offen ist, geht es hier weiter. Danach beginnt der Auftrag von vorn.“
  - ohne sessionStorage: „Pause. Lass diesen Tab offen und lade nicht neu. Sonst beginnt der Auftrag von vorn.“
- „Weiterspielen“ öffnet das **Rückkehrfenster**, ohne Thema: „Dein Auftrag ist noch offen.“ mit [Weiterspielen] [Auftrag überspringen] [Zurück zum Start].
- Aus der Vorwarnung heraus führt Alt+Q ebenfalls zum Startbildschirm, ohne Pausentext, weil nichts läuft.

### Zusagen und Grenzen

Zugesagt und getestet:

- Der dekodierte Export-Code ist nach allen drei Wegen Zeichen für Zeichen gleich.
- E unterscheidet sich von T nur in `mission.closed:<id>`, den Handbuch-Einträgen und dem Beat, dazu dem Beginn einer folgenden Mission. Der Test vergleicht Feld für Feld. Eine Suche nach „m7“ reicht nicht, denn laufende Nachrichten heißen im Code `m1`, `m2` … und damit auch `m7`.
- Während der Mission gleicht der Export-Code dem am Tor.

Nicht zugesagt:

- Solange der Tab offen ist, kann jemand am selben Gerät weiterlesen oder im sessionStorage nachsehen.
- Der Stand am Tor zeigt, dass ein Auftrag bereitliegt, wie bei allen, die so weit gespielt haben.
- Nach einem Direkteinstieg zeigt der Stand `start.direct` und das Mappenblatt. Dass jemand diese Mission geöffnet hat, ist dann erkennbar, nicht aber, wie sie endete.
- Browserverlauf und Systemprotokolle liegen außerhalb des Spiels.

Folge: Figuren erinnern sich später nicht an Entscheidungen aus Mission 7 und 8. Das ist gewollt.

*Verworfen:* Aufräumen nach Präfix am Missionsende (`leaveMission`). Eine übersehene Kennung hätte den Weg verraten. *Verworfen:* den Beat dauerhaft speichern. Er hätte einen Abbruch sichtbar gemacht. *Verworfen:* ein Flag `skipped`.

## Decisions

### D1 Missionsende als eigener Effekt

`{ type: 'missionEnd'; mission: MissionId }` öffnet das Overlay `mission-<id>-end`, z. B. `mission-m5-end`. Der Rang ändert sich nicht. Der Inhalt kommt aus `MISSION_ENDS[mission]` mit Titel, Rückblick, optionalem Mitnehm-Text, Export-Code und Pausenangebot.

- Die alten IDs `mission-1-end` bis `mission-4-end` sowie `rank-0` und `rank-1` bleiben gültig.
- Jede Mission ab Mission 5 endet auf einem Beat mit `until: ['mission.closed:<id>']`. So ist das Ende auch sauber, wenn keine Mission folgt, und eine später ergänzte wird angeboten.
- In heiklen Missionen öffnet der Effekt kein Overlay im Spielstand, sondern löst den Abschluss nach der Schnittstelle aus.
- Beim Schließen setzt der Reducer neben `overlay.closed:…` das Flag `mission.closed:<id>`. Mappe und Logik lesen nur dieses Flag.
- `overlayIds`, `restoreOverlay` und `missingMissionEntries` lernen den Effekt.

*Verworfen:* `rank` mit unverändertem Rang wiederverwenden. Die Aufstiegs-Zeremonie wäre dann falsch, und die Overlay-ID stieße mit `mission-4-end` zusammen.

### D2 Auftragsmappe in der Rangübersicht

Die Mappe ist ein Abschnitt im Fenster hinter „Rang: Neon“, kein neues Desktop-Symbol. Der Platz für Symbole ist bei 1280 × 800 schon knapp (S12).

- Der Abschnitt erscheint mit dem ersten Blatt oder dem ersten bereitliegenden Auftrag. Vorher fehlt er ganz.
- Ein Blatt zeigt Titel und einen Satz. Bei heiklen Missionen ist der Satz allgemein, Schutzkarte und Lesetext stehen erst hinter „Noch einmal lesen“. Missionen dürfen ein eigenes Element beisteuern (Mission 5: die Zeitungsseite).
- Es gibt keine Prozentzahl, keinen Zähler, keine Reihe leerer Plätze, kein „noch nicht gespielt“.
- Die Mappe leitet sich nur aus `mission.closed:<id>` und der Missionsliste ab, nicht aus der Position in der Story.
- Nach einem Direkteinstieg liegen nur Blätter aus diesem Spielstand in der Mappe. Der Text sagt nicht, dass etwas fehlt.

Text über den Blättern: „Neon ist der letzte Rang. Hier liegen deine Aufträge danach.“

### D3 Übergang nach Mission 4

Beat `m4-neon` und Overlay `mission-4-end` bleiben unverändert, deshalb braucht das Weiterlaufen keine Sonderbehandlung. Der Ausblick im Overlay und der Text nach dem letzten Beat hängen davon ab, ob ein weiterer Beat existiert:

| Lage | Text |
|---|---|
| Mission 5 ist im Spiel | „Neon ist der letzte Rang. Weitere Aufträge haben keine Eile.“ (gekürzt, sonst überschreitet Mission 4 das Lesebudget) |
| Mission 4 ist die letzte | Text wie bisher |

Der Abschlusstext der Taskleiste („Geschichte bis hierhin geschafft …“) wandert durch `storyFinished` ans jeweils letzte Ende.

### D4 Spielstand 12: zwei allgemeine Felder

```ts
/** Markierte oder geordnete Kennungen je Aufgabe. Die Reihenfolge ist Teil des Werts. */
marks: Record<TaskId, string[]>;
/** Ganzzahlige Einstellungen je Regler oder Schalter (Schalter: 0 oder 1). */
dials: Record<DialId, number>;
```

Beide Felder werden gegen Register in den Inhaltsdaten geprüft:

- `MARK_TASKS[id] = { items: string[]; max: number }`
- `DIALS[id] = { min: number; max: number; start: number }`

Prüfung nur mit `Object.hasOwn`. Unbekannte Aufgabe, unbekannte oder doppelte Kennung, zu viele Einträge, keine ganze Zahl oder ein Wert außerhalb der Grenzen: Der Code wird abgelehnt. Fehlende Einträge gelten als Startwert.

| Mission | Beispiele für `marks` | Beispiele für `dials` |
|---|---|---|
| 5 | Reihenfolge im Erklärkasten | Gewichte, Bremsen, Runde |
| 6 | geprüfte Angaben | Berechtigungen an oder aus |
| 7, 8 | höchstens im laufenden Stand, nie dauerhaft | ebenso |

Kennungen heißen einheitlich `<mission>-<aufgabe>-<teil>`, z. B. `m5-nachbau-like`.

Damit braucht keine der vier Missionen eine eigene Version. Neue Apps, Seiten, Figuren und Unterhaltungen sind Kennungen, keine Struktur, und erhöhen die Version nicht. Nachrichten einer simulierten Gruppe sind Inhaltsdaten und kommen nie in `state.messages`.

`migrateV11` ergänzt `marks: {}` und `dials: {}`. `crypto.marked` bleibt, wo es ist. Die eingefrorenen Missionslisten in `migrateV9` und `migrateV10` werden nicht erweitert.

*Verworfen:* ein Feld je Mission (`feed`, `privacy` …). Das ergäbe vier Migrationen oder ungenutzte Felder.

### D5 „Hilfe für dich“

Ein Knopf mit Herz-Symbol und Text in der System-Zone der Taskleiste, ab dem ersten Beat von Mission 5. Er bleibt danach stehen, auch wenn die Story zu Ende ist. Auf dem Startbildschirm steht er immer. In der Taskleiste von Prolog bis Mission 4 fehlt er, damit sich dort nichts ändert.

- Das Panel ist reiner UI-Zustand (React), kein `state.overlay` und kein `emit`. Es hinterlässt keine Spur im Speicher, im Export-Code oder im Terminal.
- Es öffnet sich auch über einem anderen Overlay und in der Vorwarnung. Escape schließt es, der Fokus kehrt zurück.
- Nie öffnet es sich von selbst, nie leuchtet es, nie trägt es „Neu“.
- Der Inhalt ist immer derselbe, gleich in welcher Mission. So verrät das Panel nichts, und wer erst später Mut fasst, findet dieselben Nummern.
- Adressen stehen als Text da, nicht als Link. Das Panel funktioniert ohne Netz.
- Bei Platzmangel bleibt der Knopf als Symbol mit zugänglichem Namen stehen und wandert nie in „+N“.
- Die Einträge liegen in `content/de/help.ts` mit `id`, `name`, `contact`, `hours`, `note`, dazu ein gemeinsames `checkedOn`.

**Text, in allen drei Stilen gleich (247 Wörter, Grenze 250, nach dem Schutz-Review zu Mission 7 und 8 von 190 angehoben):**

> **Hilfe für dich**
>
> **Bist du in Gefahr oder geht es dir sehr schlecht?** Hol sofort jemanden dazu oder ruf an: 110 (Polizei) oder 112 (Rettung).
>
> **Macht dir etwas im Netz Angst oder Stress?** Sag es jemandem, dem du vertraust: aus der Familie, der Schule, dem Verein oder woanders. Hilft die Person nicht, sag es der nächsten, bis dir jemand hilft. Macht dir genau so eine Person Angst oder will sie, dass du schweigst? Dann sag es jemand anderem, zum Beispiel in der Schule oder unten am Telefon. Du bist nicht schuld.
>
> **Droht dir jemand mit Bildern?** Du bist nicht schuld. Zahl nichts, schick nichts mehr und hol sofort Hilfe. Das passiert vielen, und es gibt einen Weg heraus.
>
> **Ein Anfang kann sein:** „Mir ist etwas passiert, und ich weiß nicht weiter.“
>
> **Kostenlos mit jemandem reden oder schreiben, auch ohne deine Eltern:**
>
> - Nummer gegen Kummer: 116 111, anonym, Montag bis Samstag 14 bis 20 Uhr. Chat und Mail: nummergegenkummer.de, mit erfundenem Namen
> - krisenchat.de: Chat rund um die Uhr, für alle unter 25
> - juuuport.de/beratung: Antwort innerhalb von zwei Tagen
> - Hilfe-Telefon Sexueller Missbrauch: 0800 22 55 530, Montag, Mittwoch, Freitag 9 bis 14 Uhr, Dienstag und Donnerstag 15 bis 20 Uhr. Nicht an Feiertagen, am 24. und 31. Dezember
>
> Ist besetzt? Das liegt nicht an dir. Versuch es noch mal oder schreib an krisenchat.de.
>
> Geprüft am 22.12.2026. Das Spiel speichert nicht, dass du hier warst. Dein Browser merkt sich aber Webseiten, die du öffnest. Nimm im Zweifel ein anderes Gerät.

Geprüft an den Seiten der Anbieter (siehe `docs/reviews/2026-12-22-ausbau/pruefung-jugendschutz.md`, Abschnitt C). „Anonym“ steht nur bei der Nummer gegen Kummer, denn nur dort ist es belegt. juuuport schreibt „vertraulich“. Zuerst steht die Vertrauensperson, weil die 116 111 nachts und sonntags nicht besetzt ist. Das Hilfe-Telefon Sexueller Missbrauch steht von Anfang an da, unabhängig vom Spielstand. Nummern für Eltern bleiben auf der Eltern-Seite.

Der Text zählt nicht zum Lesebudget.

### D6 Vorwarnung

Den Ablauf legt „Schnittstelle für heikle Missionen“ fest. Hier stehen Texte und Gestaltung.

1. Am Tor öffnet sich nichts. Die Aufgabe heißt:

   | Stil | Text |
   |---|---|
   | user, admin | „In deiner Auftragsmappe liegt ein Auftrag. Öffne ihn, wenn du magst.“ |
   | root | „Ein Auftrag liegt in deiner Auftragsmappe.“ |

   So folgt Mission 8 nie automatisch auf Mission 7. Die Taskleiste zeigt am Tor statt der Missionsnummer nur „Auftrag“, ohne Titel.
2. „Auftrag ansehen“ in der Mappe öffnet den Vorwarnbildschirm. Beim Direkteinstieg öffnet er sich sofort.
3. Drei gleichrangige Knöpfe: **Spielen · Nur das Wichtigste lesen · Überspringen**. Der Fokus liegt auf der Überschrift.

**Rahmentext:**

| Stil | Text |
|---|---|
| user | „In diesem Auftrag geht es um {Thema}. Alles ist erfunden. {Zusatz} Du kannst jederzeit aufhören oder überspringen. Niemand fragt, warum. Hilfe findest du unter „Hilfe für dich“.“ |
| admin, root | „In diesem Auftrag geht es um {Thema}. Alle Figuren und Nachrichten sind erfunden. {Zusatz} Du kannst jederzeit aufhören oder überspringen. Niemand fragt, warum. Unter „Hilfe für dich“ steht, wer dir im echten Leben hilft.“ |

`{Thema}` muss das eigentliche Thema nennen, auch wenn es schwer ist. Ein betroffenes Kind darf in der Mission nicht davon überrascht werden.

„Nur das Wichtigste lesen“ und „Überspringen“ zeigen verschiedene Texte: `essentials` mit Warnzeichen, Schritten und Hilfe, `card` als kurze Schutzkarte. Keine Rückfrage, keine Begründung, kein „Schade“.

### D7 Weitere Spuren

| Spur | Regel |
|---|---|
| Sicherungskopie `whoami-hacker.save:backup` | `clearLocal` löscht sie mit, ebenso die Sitzung `whoami-hacker.tab`. „Spielstand löschen“ lässt dann nichts zurück |
| Suchwörter von `lexikon` und `man` | Im Terminal bleiben sie bis zum Neuladen sichtbar. `serialize` schreibt die Eingabezeile nur als `lexikon` ohne Wort, lässt `target` und `query` der Ausgabezeile weg und nimmt den Eintrag nicht in `history` auf. Beim Laden läuft dieselbe Bereinigung, damit auch alte Stände sauber werden |
| Webseiten | Das Panel sagt, dass sich der Browser geöffnete Seiten merkt |

### D8 Keine Leistungsmessung in heiklen Missionen

Während der Sitzung wirken `fail` und Fehlversuchs-Ereignisse nicht. Es gibt kein Hilfe-Angebot nach Untätigkeit und keinen Vorschlag zum Stilwechsel. Der Knopf „Hilfe“ bleibt für Tipps bedienbar.

### D9 Freigabe und Reihenfolge

- **Reihenfolge der Veröffentlichung: 5, 6, 7, 8.** Keine spätere Mission erscheint vor 7 und 8. Ein Beat, der nachträglich vor dem Stand laufender Spiele eingefügt wird, würde dort nie angeboten.
- Mission 5 und 6 brauchen keine Fachstelle. 7 und 8 erscheinen nach dem internen Review, die Fachstelle prüft im Anschluss (B8).
- Texte und Code dürfen im öffentlichen Repo liegen (B8). Rückmeldungen kommen über GitHub.
- Ein Test prüft, dass `MISSIONS` lückenlos in der Reihenfolge 5, 6, 7, 8, dann alle weiteren steht.

*Verworfen:* ein Schalter im Code. Repo und Bündel wären trotzdem lesbar.

Den Schutzrahmen prüft bis dahin eine Test-Mission `m99`, die nur in den Tests existiert, einmal als mittlere und einmal als letzte Mission.

### D10 Dateien je Mission

- `content/de/story/{prolog,m1,m2,m3,m4}.ts` und `story/index.ts` mit `BEATS` in fester Reihenfolge. `story.ts` entfällt, der Import `content/de/story` bleibt gültig.
- `content/de/texts/` und `content/de/ui/` ebenso, zusammengesetzt per Spread. Ein Test meldet doppelte Schlüssel, denn der Spread würde sie still überschreiben.
- Reines Verschieben: Ein Test vergleicht vorher und nachher alle Schlüssel und Texte.

### D11 Tests ohne festes Ende

`src/test/story.ts` bekommt `endOf(mission)`, `beatsOf(mission)` und `lastBeat()`. Betroffen sind:

- `engine.test.ts`, `mission2.integration.test.tsx`, `mission4.story.test.ts`, `mission4.content.test.ts`, `mission4.engine.test.ts`, `mission4.integration.test.tsx`
- `task.content.test.ts`, `orientierung.ui.test.tsx`, `orientierung.story.test.ts`, `missions.integration.test.ts`, `anmeldung.story.test.ts`
- feste Version 11 in `persistence.test.ts`, `contracts.test.ts`, `lexikon.test.tsx`
- von Hand gepflegte Listen der Direktstarts in `hintChips.test.ts`, `lexikon-verweise.content.test.ts`, `mission1.content.test.ts`, `intros.story.test.ts` und `test/states.ts`

### D12 Grundsatzdokumente

| Datei | Änderung |
|---|---|
| `openspec/config.yaml` | „NEON hackt nur mit Erlaubnis (Testsysteme, Aufträge, Bug-Bounty). Ein Hinweis ist ein Anlass, nie eine Erlaubnis.“ |
| `KONZEPT.md`, Erlaubnis | Whistleblower:innen streichen, derselbe Satz |
| `KONZEPT.md`, Fortschritt | Neon ist der letzte Rang, danach Auftragsmappe |
| `KONZEPT.md`, Missionen | 5 Die Endlosschleife (Auftrag der Schülerzeitungs-AG), 6 Der Preis von gratis, 7 Der Gruppenchat, 8 Nur unter uns, 9 Glitzerkristalle, danach die übrigen in alter Reihenfolge |

## Risks / Trade-offs

- [„Hilfe“ und „Hilfe für dich“ werden verwechselt] → anderes Symbol, voller zugänglicher Name, eigener Platz. Im Kinder-Playtest beobachten. Notfalls heißt der Tipp-Knopf „Tipp“, das ändert mehrere Specs.
- [Nummern veralten] → Prüfdatum im Panel, Prüfung alle sechs Monate und vor jeder Veröffentlichung.
- [Mission 7 beginnt nach dem Schließen des Tabs von vorn, bei rund 30 Minuten ärgerlich] → bewusst, der Pausentext sagt es vorher.
- [Ein Nebenweg schreibt R doch in den localStorage] → `saveLocal` und `exportCode` bekommen nur noch das Ergebnis von `durable`. Ein Test prüft beide nach jeder Aktion der Test-Mission.
- [Alt+Q kollidiert mit Browser oder Hilfsmittel] → Der Knopf bleibt immer sichtbar, Prüfung in drei Browsern.
- [Aufteilung erzeugt Konflikte mit laufenden Branches] → erst nach Paket A und dem offenen Themen-Change, in einem eigenen Commit.
- [Ein älteres Spiel liest einen neuen Export-Code nicht] → bestehendes Verhalten, verständliche Meldung.

## Migration Plan

1. Dateien aufteilen und Tests lösen, ohne sichtbare Änderung.
2. Spielstand 12, Missionsende und Mappe.
3. „Hilfe für dich“, Schutzrahmen und Bereinigung nach D7.
4. Zusammen mit Mission 5 veröffentlichen. Ohne Mission 5 ist nichts Neues sichtbar.

Zurück geht es nur vor der Veröffentlichung, danach gibt es Stände der Version 12.

## Open Questions

Keine, die den Beginn blockieren. Die Fachstelle prüft vor Mission 7 auch die Texte in D5, D6 und zum Notausstieg.

## Abweichungen bei der Umsetzung (2026-12-22)

- **`durable` liefert nie `null`.** Beim Direkteinstieg liegt T vor „Spielen“ nur im Anzeigezustand von `App.tsx` und erreicht `GameContext` gar nicht. Es gibt deshalb nichts, was geschrieben werden könnte.
- **Reihenfolge im Hilfe-Panel:** Der Satz „Ein Anfang kann sein“ steht vor den Angeboten, wie es die Spec `personal-help` verlangt. D5 hatte ihn danach.
- **Migration und Missionsende** (3.1 bis 3.3) kamen schon mit den Verträgen, weil Typen und Version sonst nicht grün waren. Der Schnappschuss aus 1.1 ist nach dem Aufteilen wieder entfernt: Er hätte jede neue Mission als Fehler gemeldet.
- **Vergleich zweier Tabs:** Es zählt nur, ob der gespeicherte Stand noch am selben Tor steht, nicht ob er gleich ist. So verwirft eine Kleinigkeit im zweiten Tab keine laufende Mission. Der Vergleich gilt auch, wenn in der Sitzung ein Speichern gescheitert ist.
- **Aufgabe am Tor** ergibt sich automatisch (`task.tor`). `<id>-tor` braucht keinen eigenen Aufgabentext. Das Aufgabenfeld bekam den Knopf „Auftragsmappe öffnen“, weil die Mappe hinter der Rang-Anzeige sonst schwer zu finden ist.
- **Schutzknöpfe in jedem Fenster:** Ein offenes Fenster macht den Hintergrund samt Taskleiste unbedienbar. `Modal` zeigt „Pause / Raus hier“ und „Hilfe für dich“ deshalb zusätzlich am eigenen Ende.
- **Alt+Q** wirkt auch im Abschlussfenster und bei „Noch einmal lesen“, denn auch dort steht Text der Mission.
- **Lesebudget Mission 4:** Der Ausblick steht nur noch in der kurzen Fassung mit zehn Wörtern im Spiel. Der Pflichtweg von Mission 4 bleibt damit auch mit Mission 5 innerhalb der Grenze von 900 Wörtern.
- **Manipulierte Stände:** `restoreState` prüft jeden dauerhaften Stand und jeden Code. `gate.play:<id>` am oder vor dem Tor wird entfernt, dann wartet dort die Vorwarnung. Steht ein Stand zwischen Tor und Abschluss oder trägt er das Flag dahinter, wird er abgelehnt: Was aus der Mission stammt, lässt sich nicht mehr sauber trennen. Nur `loadTab` liest den laufenden Stand mit `restoreRun` ohne diese Prüfung.
- **E lässt sich nicht speichern:** Die Sitzung im sessionStorage bleibt liegen, bis ein späteres Speichern gelingt. Das Abschlussfenster sagt, dass der Browser nicht speichern konnte, und bietet den Code an.
- **Suchwörter im Terminal** verschwinden beim Speichern auch bei `help <unbekanntes Wort>`, `help lexikon <wort>`, `"lexikon" <wort>` und `man; lexikon <wort>`, samt der Meldung darunter.
