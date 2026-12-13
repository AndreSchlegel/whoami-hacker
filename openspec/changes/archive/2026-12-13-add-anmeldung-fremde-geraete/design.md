# Design: Anmeldung an fremden Geräten mit dem Passwort-Manager

## Context

Zur Motivation siehe `proposal.md`, Abschnitt „Why“. Stand auf `main` (Spielstand v9):

- Der Story-Effekt `connect` (`src/engine/types.ts:147`, `reducer.ts:185`) setzt `state.remote = { host, cwd: home, killed: [], granted: [] }` und, bei einem Rechner mit Netz, `state.net`. Ist man schon mit demselben Rechner verbunden, ändert sich nichts. So bleibt das reparierte Netz von Mission 3 in Mission 4 erhalten.
- `connect` steht in `m2-auftrag`, `m3-auftrag` und `m4-auftrag` (`src/content/de/story.ts:208/361/515`). Die Beats gehen sofort in den nächsten Beat über, weil ihr `until` (`mail.action:*`) schon erfüllt ist.
- Die einzige Spur im Terminal ist die Zeile `term.connected` bzw. `term.connected.kiste` („Verbunden mit … (Fernwartung, … freigegeben)“). Der Prompt lautet `name@ag-pc:~$`. Ein Trennen gibt es nicht. `state.remote` bleibt nach Mission 2 auf ag-pc, bis Mission 3 verbindet.
- `term.notConnected` gibt es schon (Dateien-App ohne Verbindung). Das Muster zum Maskieren von Geheimnissen gibt es aus Mission 4 (`maskSecret`/`hideKey` in `cryptoCommands.ts`, Anforderung „Schlüssel werden nicht gespeichert“).
- Ereignisse wirken als Flags rückwirkend: Ein `until`, dessen Ereignis schon früher eingetreten ist, ist sofort erfüllt. Das war die Fehlerklasse aus Review M3 M1 („DNS-Fix vor der Grenze“).
- Lesebudgets im Stil admin: Mission 2 hat 841, Mission 3 hat 885, Mission 4 hat 895 von 900 Wörtern. Für Mission 1 gibt es keinen eigenen Test, nur die Vergleichszahl 879 aus `mission1Admin()` in `mission2.content.test.ts`. **Die ist zu hoch:** Der Filter `bericht.*` (ohne `bericht.ag`) zählt auch alle Bericht-Texte von Mission 3 und 4 mit, rund 330 Wörter. Ohne sie liegt Mission 1 bei etwa 540 Wörtern (Mail 78, Chat 178, Check/Hack/Export/Ende 141, „Im echten Leben“ 73, Bericht 72). Werkstatt-Texte sind bisher gar nicht gezählt.
- Die Passwort-Werkstatt ist Beat `m8-workshop` (`until: workshop.sorted, workshop.passphrase`), danach folgen `m10-report`, `m11-check`, `m12-whoami` und `m13-spark`. Der Check-Tipp `check.tipYes` empfiehlt schon, eine erwachsene Person „nach einem Passwort-Manager“ zu fragen.
- **Abhängigkeit:** `add-orientierung-und-hinweise` (Branch `claude/plan-orientierung-1931c2`) kommt vorher. Er bringt Spielstand v10 (Lesestand), die Beat-Felder `task`/`focus`, die Tipp-Vorrangregel, die Gerätekennung mit `currentDevice()` in `src/logic/device.ts` und die Akzentfarbe `--c-remote` für Fenster und Prompt.

## Goals / Non-Goals

**Goals:**
- Der Wechsel auf ein fremdes Gerät ist ein eigener, spürbarer Schritt der Spieler:in, und das Zurück auch.
- Zugangsdaten kommen nur aus dem Auftrag und nur über den Passwort-Manager. Es gibt keine echten Passwörter und keine Eingabe eines Passworts, die irgendwo bleibt.
- Die Engine trennt Sitzung und Gerätestand. Ab- und Wiederanmelden verliert nichts.
- Die Lehren aus den Reviews gelten: Nichts wirkt vor seinem Beat, pro Tipp ein Ziel, `hasOwn`, kurze `aria-live`-Texte.

**Non-Goals:**
- Die *Anzeige* von eigenem oder fremdem Gerät (Taskleiste, Akzentfarbe, Fenster-Titel) gehört dem Orientierungs-Change. Dieser Change liefert nur Zustand und Texte für den neuen Zwischenzustand.
- Kein eigenes Hauptpasswort, kein Anlegen eigener Einträge, keine Passwort-Generierung im Spiel. Das gehört in den Transfer „Im echten Leben“.
- Keine mehreren gleichzeitigen Sitzungen, kein Springen von Gerät zu Gerät.
- Der Fotobox-Login in Mission 1 bleibt, wie er ist. Mission 1 bekommt nur den Einrichtungs-Beat für den Passwort-Manager (D14).

## Decisions

### D1 Ablauf: `verbinde` im Terminal plus Einfügen aus dem Passwort-Manager (Empfehlung Frage A1)

```
name@neon:~$ verbinde ag-pc
Verbinde mit ag-pc …
Konto: ag
Zugang: ▌                              ← wartet, Eingaben erscheinen als •
Zugang: •••••••• (aus dem Passwort-Manager)
Angemeldet auf ag-pc, dem Laptop der Schülerzeitungs-AG.
Fernwartung durch NEON, erlaubt von Frau Demir.
ag@ag-pc:~$ … 
ag@ag-pc:~$ trennen
Abgemeldet von ag-pc. Du bist wieder auf deinem Laptop.
name@neon:~$
```

- **Befehlsname:** `verbinde` ist deutsch wie `pruefsumme` und `entschluessele`, eindeutig spielintern und gegen kein echtes Ziel nutzbar. `ssh` und `telnet` bleiben gesperrte echte Werkzeuge, verweisen aber auf `verbinde`. `trennen` ist das Gegenstück. `exit`, `logout` und `abmelden` sind Aliase, weil Kinder sie aus Spielen und Filmen kennen.
- **Zwei gleichwertige Wege:** im Terminal mit `verbinde`, dann im Passwort-Manager „Anmelden“; oder gleich im Passwort-Manager „Anmelden“. Der Knopf schickt `verbinde <gerät>` durch denselben Runner, fügt ein und öffnet das Terminal mit Fokus. So bleibt das Prinzip „jede App-Aktion entspricht einem Befehl“ (Dateien-App, Netzwerkkarte, Kryptolabor) erhalten, und Mission 3 bleibt im Stil user nur mit Maus spielbar (Test 6.3 aus Mission 3).
- **Spürbarkeit:** (1) eigene Anmeldezeilen; (2) der Gruß des Geräts mit Besitzer:in und Erlaubnis, zwei Zeilen aus den Inhaltsdaten (`HostDef.greeting`); (3) der Prompt zeigt das **Konto des Geräts** (`ag@ag-pc`, `kiste@kiste-pc`), nicht mehr den Hackernamen; (4) `whoami` antwortet auf dem fremden Gerät mit dem Konto und einem Satz zum eigenen Namen; (5) Akzentfarbe und Taskleiste aus dem Orientierungs-Change. Das Konto ist der Besitzer des Home-Ordners (`/home/ag`, `/home/kiste`), deshalb bleiben alle Pfade in Inhalten und Hinweisen gültig.
- *Alternative B, eigenes Fenster „Fernwartung“ mit Formular:* verworfen. Das ist ein weiteres Fenster mit Formular und einem Feld, das zum Tippen einlädt. Außerdem entfernt es sich vom Terminal, wo die Arbeit dann stattfindet.
- *Alternative C, nur ein Knopf im Passwort-Manager:* bleibt als zweiter Weg erhalten, allein wäre es zu wenig „echt“, und Befehl und Prompt-Wechsel fehlten.

### D2 Wartezustand und Maskierung

- `GameState.login: HostId | null` ist der Laufzeit-Wartezustand. `serialize` lässt ihn weg, `normalize` setzt ihn auf `null`. Nach dem Neuladen wartet also nichts mehr (Spec `save-system`).
- Solange `login` gesetzt ist, rendert das Terminal die Eingabe als `type="password"`-artiges Feld mit eigenem Label „Zugang“ (kein Autocomplete, `autocomplete="off"`, `spellcheck=false`). Enter verwirft den Text **vor** jedem Dispatch. Es entsteht nur die Zeile `login.typed`, der Text kommt weder in `terminal.lines` noch in `history`. Der Verlauf (Pfeil hoch) ist im Wartezustand aus, die Tab-Vervollständigung auch.
- Abbrechen mit Escape, Strg+C oder dem Knopf „Abbrechen“ neben der Zeile, Zeile `login.aborted`.
- Ein Test tippt `geheim123` und prüft `JSON.stringify(state)`, `localStorage` und den Export-Code.
- *Alternative:* die Eingabe ganz sperren. Verworfen, weil Kinder dann nicht verstehen, warum Tippen nichts tut. Die freundliche Antwort ist der Lernmoment.

### D3 Sitzung und Gerätestand getrennt (Spielstand-Modell)

- `remote: RemoteState | null` bleibt die **aktive Sitzung**. Damit stimmen `currentDevice()` und alle Fern-Apps unverändert: `null` heißt eigener Laptop.
- Neu ist `devices: DeviceProgress[]` mit `{ host, cwd, killed, granted }` je Gerät, als Liste statt Objekt, damit keine Prototyp-Schlüssel entstehen. `trennen` schreibt `remote` nach `devices` und setzt `remote = null`. Eine Anmeldung stellt den Stand aus `devices` wieder her, sonst gilt der Home-Ordner.
- Mission 4 verlangt „Pfad beginnt im Home-Ordner“, das reparierte Netz bleibt aber. Deshalb setzt die Anmeldung `cwd` immer auf den Home-Ordner. `killed`/`granted` kommen aus `devices`. Das entspricht dem heutigen Verhalten nach `connect` und dem Muss-Fund M1 aus Review M4: Die Chips gehen vom Startordner aus.
- `net` bleibt ein eigenes Feld. Die Anmeldung initialisiert es nur, wenn `net === null` und das Gerät ein Netz hat. `trennen` lässt es stehen. Die Validierung erlaubt `net` jetzt, wenn das Gerät mit Netz in `remote` **oder** in `devices` steht (heute nur über `remote`). Das behebt nebenbei Kann 3 aus Review M3 für diesen Fall.
- `access: AccessState[]` mit `{ id, active }`, `id` aus `src/content/de/zugaenge.ts`. Höchstens ein aktiver Zugang je Gerät. Eine Sitzung ohne aktiven Zugang für ihr Gerät ist ungültig.
- *Alternative:* `remote.online: boolean` statt `devices`. Verworfen, weil dann `state.remote` nicht mehr „verbunden“ bedeutet und der Selektor des Orientierungs-Changes und alle Fern-Apps eine zweite Bedingung bräuchten.

### D4 Zugänge als Inhaltsdaten, nie mit Passwort

`src/content/de/zugaenge.ts`:

```ts
export interface AccessDef { id: string; host: HostId; account: string; sharedBy: string; purpose: string; endedBy: string }
export const ACCESS: Record<string, AccessDef> = {
  'm2-ag-pc':      { host: 'ag-pc',    account: 'ag',    sharedBy: 'Frau Demir über Nyx',   purpose: 'Fernwartung für den Auftrag der Schülerzeitungs-AG', endedBy: 'Frau Demir' },
  'm3-kiste-netz': { host: 'kiste-pc', account: 'kiste', sharedBy: 'Herr Okafor über Nyx',  purpose: 'Netz der Kiste prüfen', endedBy: 'Herrn Okafor' },
  'm4-kiste-ag':   { host: 'kiste-pc', account: 'kiste', sharedBy: 'Herr Okafor über Nyx',  purpose: 'Übergabe der Technik-AG', endedBy: 'Herrn Okafor' },
};
```

- Es gibt kein Passwortfeld. Die Maske „••••••••“ ist ein fester UI-Text. Ein Inhaltstest prüft die erlaubten Schlüssel je Eintrag.
- Neue Effekte `shareAccess { id }` (idempotent; beendet keinen anderen Zugang, aber lehnt einen zweiten aktiven für dasselbe Gerät ab) und `revokeAccess { id }` (setzt `active: false`; besteht dann eine Sitzung auf diesem Gerät, wird zuerst abgemeldet, als Sicherheitsnetz).
- Nachschlagen nur über `Object.hasOwn(ACCESS, id)` bzw. eine `Map`.

### D5 Beats: Passwort-Manager in Mission 1, erste Fernanmeldung in Mission 2, Wiederholung in Mission 3 und 4 (Entscheidung A2 = B)

| Mission | Beat (neu) | Wirkung | `until` |
|---|---|---|---|
| 1 | `m9-pwmanager` (neu, nach `m8-workshop`) | `unlockApp pwmanager`, `unlockHandbook passwort-manager`, Nyx (≤ 3 Sätze), `puzzle pwsetup` | `pwmanager.setup` |
| 2 | `m2-auftrag` (geändert) | statt `connect`: `shareAccess m2-ag-pc`, `unlockCommand verbinde/trennen` (Passwort-Manager und Eintrag gibt es schon) | wie bisher |
| 2 | `m2-anmelden` | Nyx (≤ 3 Sätze), `puzzle login-ag` | `m2.angemeldet` |
| 2 | `m2-abmelden` (nach `m2-bericht`) | Nyx (1 Satz), `puzzle logout` | `m2.abgemeldet` |
| 2 | `m2-glow` (geändert) | zusätzlich `revokeAccess m2-ag-pc` | wie bisher |
| 3 | `m3-auftrag` (geändert) | statt `connect`: `shareAccess m3-kiste-netz`, idempotent `unlockCommand verbinde/trennen` | wie bisher |
| 3 | `m3-anmelden` | Nyx: 1 Satz mit `if: { flag: 'login.learned' }`, sonst die Erklärung aus Mission 2 | `m3.angemeldet` |
| 3 | `m3-abmelden`, `m3-flare` | wie Mission 2 | `m3.abgemeldet` |
| 4 | `m4-auftrag` (geändert) | statt `connect`: `shareAccess m4-kiste-ag` | wie bisher |
| 4 | `m4-anmelden`, `m4-abmelden`, `m4-neon` | wie Mission 3 | `m4.angemeldet` / `m4.abgemeldet` |

- **Abmelden nach dem Check:** Bericht-Formular und Check laufen im selben Fenster (`m2-bericht`, `until: report.sent + check.closed`). Nach dem Orientierungs-Change steht das Formular in der Mail-App statt in einer eigenen App „Bericht“. Für den Ablauf hier ändert das nichts, die Ereignisse `report.sent:*` und `check.closed:*` bleiben. Ein Schritt dazwischen würde das zerreißen. Deshalb kommt das Abmelden danach und vor dem Abschluss-Overlay. Die root-Challenges (`grep` auf dem ag-pc, Kiwis Gruß auf dem kiste-pc) brauchen die Sitzung bis zum Abschicken und bleiben so lösbar.
- **Freigabe endet sichtbar:** `revokeAccess` im Rang-Beat. Der Zugang bleibt mit „Freigabe beendet von …“ in der Liste. Das ist der Lernmoment „Erlaubnis gilt nur für den Auftrag“, ohne zusätzlichen Text auf dem Pflichtweg.
- **Warum Mission 1 (Entscheidung der Projektverantwortlichen):** Der Passwort-Manager gehört thematisch zu „Passwörter“. Nach der Werkstatt ist die Frage „Wer soll sich so lange Passphrasen merken?“ offen, und der Manager ist die Antwort. In Mission 2 bleibt nur das Neue: ein *geteilter* Zugang und die Anmeldung. Die Leere des Managers am Ende von Mission 1 ist gewollt: Er erklärt dort, dass hier später Zugänge aus Aufträgen landen. Das macht neugierig auf Mission 2, ohne zu spoilern.
- *Verworfen:* eigener Mini-Abschnitt zwischen Mission 1 und 2 (Option C), weil es ohne Auftrag kein Gerät zum Anmelden gibt.

### D6 Nichts wirkt vor seinem Beat

- Ereignisse sind `login.ok:<host>` und `logout:<host>`. Sie werden **nicht** direkt in `until` verwendet, weil sie als Flags rückwirkend gelten. Mission 4 wäre sonst durch die Anmeldung aus Mission 3 erledigt.
- Jeder Anmelde- bzw. Abmelde-Beat setzt in `on` ein eigenes Flag (`m2.angemeldet`, `m4.abgemeldet` …), das nur in diesem Beat entsteht.
- Ist der Zustand beim Betreten schon erfüllt (Migration: angemeldet mitten in der Mission; schon abgemeldet vor dem Abmelde-Schritt), setzt `enter` das Flag sofort. Dafür gibt es die neue Effekt-Bedingung `session`: `{ session: HostId }` gilt, wenn `remote?.host` gleich ist, `{ session: 'own' }`, wenn `remote === null`. `EffectCondition` bekommt das als zweite Form neben `flag`.
- `verbinde` wird erst in `m2-auftrag` freigeschaltet, der Zugang entsteht im selben Beat. Vorher gilt „brauchst du noch nicht“ bzw. „kein Zugang“.
- Der Passwort-Manager entsteht erst in `m9-pwmanager`. Das Ereignis `pwmanager.setup` kann vorher nicht eintreten, weil es die App vorher nicht gibt. Trotzdem setzt `m9-pwmanager` sein eigenes Flag erst in `on`. Regressionstest: Ein Stand vor der Werkstatt hat weder App noch Eintrag, und auch eine Einrichtung per Ereignis vor `m9-pwmanager` bewirkt nichts.
- Regressionstests: (a) An- und Abmelden mitten in Mission 2 erledigt `m2-abmelden` nicht vorab. (b) Die Anmeldung aus Mission 3 erledigt `m4-anmelden` nicht. (c) Wer im Abmelde-Beat schon abgemeldet ist, kommt sofort weiter. (d) Ein Direkteinstieg in jede Mission erreicht das erste Rätsel nach der Anmeldung (`TO_FIRST_PUZZLE` in `missions.integration.test.ts` bekommt den Anmeldeschritt).

### D7 Fern-Befehle und -Apps ohne Sitzung

- Ein gemeinsamer Wächter in `terminal.ts` (heute `needsRemote`) antwortet mit `term.login.needed`: „Du bist auf deinem Laptop. Melde dich mit `verbinde {host}` an.“ `{host}` ist das Gerät des einzigen aktiven Zugangs. Ohne aktiven Zugang lautet die Antwort „… Ohne Auftrag gibt es hier nichts zu tun.“
- Netz-Befehle (`netCommands.ts`) und Krypto-Befehle (`cryptoCommands.ts`) nutzen denselben Wächter. Heute prüfen sie `ctx.remote` je für sich.
- Dateien, Netzwerkkarte, Kryptolabor und Systemanzeige zeigen denselben Satz mit einem Knopf „Passwort-Manager öffnen“, wenn ein aktiver Zugang besteht. `term.notConnected` wird dadurch ersetzt.
- Keine dieser Antworten zählt als Fehlversuch (`failed` bleibt `false`).

### D8 Grenzen und Robustheit

- Argumente von `verbinde` werden auf 63 Zeichen gekürzt und mit `parseTarget` aus `net.ts` geprüft. Dann gilt: eine Adresse außerhalb des Übungsnetzes oder ein Name mit Punkt ohne `.example`/`.test` ergibt den Übungs-Hinweis (gleiche Zeile wie bei `ping`). Eine Adresse im Übungsnetz ergibt „Melde dich mit dem Gerätenamen aus dem Auftrag an.“ Ein Name ohne Punkt wird mit `Object.hasOwn(HOSTS, name)` gesucht, sonst „kennt die Fernwartung nicht“.
- Bekanntes Gerät ohne aktiven Zugang: Gab es einen beendeten Zugang, lautet die Antwort „Freigabe beendet von {endedBy}“, sonst „Für {host} hast du keinen Zugang. Zugänge gibt es nur mit einem Auftrag. Raten oder Ausprobieren wäre Eindringen ohne Erlaubnis.“ (Bezug auf Kodex-Punkt 1, Lexikon mit § 202a).
- Keine „Meintest du …?“-Vorschläge zu Gerätenamen ohne Zugang. Das soll nicht zum Ausprobieren einladen. Bei einem Tippfehler im Namen eines Geräts **mit** aktivem Zugang gibt es den Vorschlag (Levenshtein wie bei Pfaden).
- Prototyp-Namen, Leerzeichen und überlange Eingaben sind in einer Testtabelle wie in Mission 3 und 4 erfasst.

### D9 Hinweise und Tipps

- Je Mission ein Rätsel `login-<host>` mit drei Stufen nach Spec `hint-system`. H1 verweist auf den Handbuch-Eintrag, H2 nennt `verbinde` und den Passwort-Manager, H3 nennt `verbinde ag-pc` und „dann Anmelden im Passwort-Manager“. Dazu kommen im Stil user ein Chip und der Knopf „Passwort-Manager öffnen“ (Muster: Knopf zur Kamera in Mission 3).
- `logout` hat eine Stufe mit `trennen` als Chip.
- **Tipps, je ein Ziel:** Der Chat-Tipp nach dem Annehmen in Mission 2 aus dem Orientierungs-Change bleibt, denn Nyx erklärt die Anmeldung im Chat. Beim ersten Wartezustand einer Mission setzt der Reducer `tip.login.manager` mit `TIP_TARGET` = `pwmanager`. Weitere Tipps gibt es in diesen Beats nicht. Ein Test prüft, dass jeder neue Tipp genau einen Eintrag in `TIP_TARGET` hat.
- `focus` der Beats (Orientierungs-Change): `m?-anmelden` → `terminal`, `m?-abmelden` → `terminal`. Die Aufgabentexte stehen unter `task.m2-anmelden` usw.

### D10 Lesebudget

- **Mission 1** bekommt einen eigenen Budget-Test (Spec `missions/der-test`, „Begrenzte Lesemenge“). Er zählt nur Schlüssel von Mission 1, also `bericht.*` ohne die Präfixe späterer Missionen, und neu die Werkstatt-Texte (`werk.*`). `mission1Admin()` wird dafür in eine gemeinsame Hilfsfunktion verschoben und korrigiert. Neu kommen dazu: Nyx' Satz in `m9-pwmanager` (etwa 30 Wörter), drei Einrichtungsschritte (je etwa 15, zusammen etwa 45), der leere Zustand (etwa 15), zusammen etwa 90 Wörter. **Kürzungskandidaten in Mission 1** (zusammen etwa 50 Wörter, damit der Zuwachs klein bleibt, auch wenn das korrigierte Budget weit unter 900 liegt):
  - `nyx.pinnwand` 51 → etwa 30: Der Satz „Viele Leute bauen Passwörter aus Dingen …“ steht sinngemäß schon in `nyx.hack`.
  - `check.tipYes` 29 → etwa 20: Er verweist jetzt auf den eingerichteten Passwort-Manager („wie auf deinem NEON-Laptop“), statt ihn neu zu erklären.
  - `reallife.hack.2` 32 → etwa 20: Passwort-Manager und Zwei-Faktor werden dort nur noch genannt, die Erklärung steht in der Einrichtung.
  - `nyx.werkstatt` (13) und `nyx.bericht` (22) zu einem Übergang zusammenziehen, wenn `m9-pwmanager` dazwischen liegt: etwa −10.

- **Mission 2** zählt alles Neue: Nyx-Einführung zum geteilten Zugang (≤ 3 Sätze, etwa 30 Wörter; den Passwort-Manager selbst erklärt sie nicht mehr), Anmeldezeilen und Gruß (etwa 22), Eintrag im Passwort-Manager (etwa 18), Abmeldesatz von Nyx und Abmeldezeile (etwa 15), zusätzlicher Satz im Erlaubnis-Block (etwa 12). Das sind etwa 97 Wörter, bei heute 841 also etwa 938. **Gekürzt werden mindestens 40 Wörter:** Check (96 → etwa 70, der Task-Manager-Teil bleibt inhaltlich), Chat (323 → etwa 310). Die genauen Sätze legt die Umsetzung fest, und Lektorat prüft sie.
- **Mission 3 und 4** zählen nur die neuen Sätze, nicht die bekannten Vorlagen (Spec: Anforderung „Bekannte Anmelde-Texte im Lesebudget“, höchstens 60 Wörter, per Test begrenzt). *Begründung:* Die Vorlage ist dieselbe wie in Mission 2, nur mit anderem Gerätenamen. Sie wird wiedererkannt, nicht neu gelesen, wie der Prompt oder die Liste von `help`. Neu und gezählt sind der Satz im Erlaubnis-Block (etwa 12 Wörter), Nyx' Satz zum Zugang (etwa 10) und Nyx' Abmeldesatz (etwa 8), zusammen etwa 30 Wörter. **Gekürzt wird in Mission 3 um mindestens 15 Wörter** (Check 111 oder Ausgaben 103), **in Mission 4 um mindestens 25** (Mail 115 oder Check 89).
- Die Direkteinstieg-Variante von Nyx (Erklärung statt eines Satzes) ersetzt den kurzen Satz und ist höchstens so lang wie die Einführung in Mission 2. Der Test zählt die längere Variante, damit beide Wege unter 900 bleiben.
- Der Handbuch-Eintrag und der Lexikon-Artikel gehören jetzt zeitlich zu Mission 1. Sie sind nicht Pflichtweg (H1 verweist nur darauf) und zählen wie die übrigen Einträge nicht.

### D11 Spielstand und Migration

- Version: die nächste freie nach dem Orientierungs-Change, **v11** (geprüft in Task 1.3: `SAVE_VERSION` war 10) (Regel aus `ENTSCHEIDUNGEN.md`: wer zuerst mergt, nimmt die nächste Nummer). Neue Fixture für den Stand vor diesem Change (`saveV10.ts`).
- Migration auf v11:
  1. Ist `remote` gesetzt, wird `devices = [{ host, cwd, killed, granted }]`.
  2. Der Zugang ergibt sich aus der Beat-ID: Mission 2 bis `m2-glow` → `m2-ag-pc`, Mission 3 → `m3-kiste-netz`, Mission 4 → `m4-kiste-ag`.
  3. **Mitten in einer Mission** (Beat nach `m?-auftrag` und vor dem Rang-Beat): Die Sitzung bleibt, der Zugang ist aktiv, und `login.learned` wird gesetzt. Die neuen Anmelde-Beats liegen vor dem gespeicherten Beat, sie werden also nicht nachgeholt.
  4. **Im Rang-Beat oder im `*-post` der nächsten Mission:** `remote = null`, der Zugang der vorigen Mission ist beendet, `login.learned` gesetzt.
  5. **Vor `m2-auftrag`:** keine Zugänge, `devices` leer, `remote = null` (war schon so).
  6. `net` bleibt in jedem Fall, und `crypto` auch.
  7. **Mission 1:** Steht der Stand nach `m8-workshop` (Beat-Index ab `m10-report`, alle Beats von Mission 2 bis 4 eingeschlossen), bekommt er `pwmanager` in `apps` (nicht in `newApps`), das Flag `pwmanager.setup` und den Handbuch-Eintrag `passwort-manager` (nicht in `newHandbook`). Stände bis einschließlich `m8-workshop` bekommen nichts und laufen durch den neuen Beat. Es gibt keinen gespeicherten Stand *in* `m9-pwmanager`, weil der Beat neu ist.
- Export-Code: `access` und `devices` werden übernommen, beides nur Kennungen und Pfade aus den Inhaltsdaten. `login` (Wartezustand) wird nicht übernommen.
- Validierung: Geräte nur über `Object.hasOwn(HOSTS, …)`. Pfade wie heute bei `remote` (`str`, Länge, existiert im Baum). Zugänge bekannt, nicht doppelt, höchstens ein aktiver je Gerät. `remote` nur mit aktivem Zugang für sein Gerät. `net` nur mit einem Gerät mit Netz in `remote` oder `devices`.
- Zurückrollen: Ein v11-Stand lässt sich in einer älteren Version nicht laden. Das gilt wie bei jeder Erhöhung der Version, und es gibt noch keine Veröffentlichung.

### D12 Berührungspunkte mit `add-orientierung-und-hinweise`

| Punkt | Orientierungs-Change legt fest | Dieser Change |
|---|---|---|
| `currentDevice()` in `src/logic/device.ts` | `own` / `remote` aus `state.remote` | ergänzt `{ kind: 'connecting', host }` aus `state.login` und den Text „Anmeldung an {host} …“ für die Taskleiste (laut D16 dort ausdrücklich erlaubt) |
| Spec `device-context`, Szenario „Verbunden in Mission 2“ (WHEN Auftrag angenommen) | Kennung folgt `remote` | Nach dem Archivieren des Orientierungs-Changes kommt ein MODIFIED-Delta auf `device-context` dazu: WHEN „angemeldet“ statt „Auftrag angenommen“; Ansage „Angemeldet auf … (Fernwartung)“ statt „Verbunden mit …“. Bis dahin steht die Regel in `remote-login` („Gerätekennung folgt der Sitzung“). Task 1.2 |
| Live-Region | eine Ansage beim Wechsel der Verbindung | Keine zweite Ansage. Der Text kommt aus `ui.ts`, und dieser Change ändert ihn auf „Angemeldet auf …“ bzw. „Zurück auf deinem Notebook“ |
| Prompt (`terminal` „Rechner und Pfad im Prompt“) | Rechnername in `--c-remote` | Konto des Geräts statt Hackername. Das Delta in diesem Change ist eine Obermenge beider Fassungen und wird vor der Umsetzung gegen die dann archivierte Fassung abgeglichen (Task 1.1) |
| Beat-Felder `task`/`focus` | Pflicht für jeden Beat | neue Beats bekommen `task.<beat>` je Stil und `focus: 'terminal'` |
| Tipp-Vorrangregel, `TIP_TARGET` | höchstens ein leuchtendes Symbol | `tip.login.manager` → `pwmanager`; der Chat-Tipp nach dem Annehmen in Mission 2 bleibt |
| Spielstand | v10 (Lesestand) | v11 (Zugänge, Gerätestand), Migration setzt auf v10 auf |
| Fenster-Akzent der `REMOTE_APPS` | an, solange `remote` gesetzt ist | unverändert. Ohne Sitzung zeigen die Apps den Anmelde-Hinweis aus D7 ohne Akzent. Der Passwort-Manager ist eine **eigene** App und kommt nicht in `REMOTE_APPS` |
| App „Bericht“ | entfällt, das Formular wandert in die Mail-App | Keine Folge für die Abläufe hier. Die MODIFIED-Fassung von „Mission 3 in der Missionsauswahl“ in diesem Change nennt noch „Bericht“ in der Liste der Apps. Sie wird in Task 1.1 an die archivierte Fassung angeglichen |
| „Fragen an Nyx“ | Stand-Antwort aus `currentTask` | Im Anmelde-Beat bekommt `ask.m2-anmelden` den Zusatz „Den Zugang tippst du nicht, du fügst ihn ein.“ |

### D13 Nyx' Ton und Jugendschutz

- Nyx erklärt in Mission 2 den *Grund*: „Passwörter in Mails oder Chats können mitgelesen oder weitergeleitet werden.“ Das passt zu Mission 4 („Schlüssel auf zweitem Weg“), wird dort aber nicht wiederholt.
- Der Gruß des Geräts nennt die erwachsene Auftraggeber:in, nicht Nyx. Erlaubt wird von Erwachsenen, NEON hilft nur.
- Keine echten Produktnamen (Passwort-Manager, Fernwartungsprogramme). Ein Inhaltstest nimmt eine Sperrliste in die bestehende Markenprüfung auf.
- Der Transfer warnt vor Fernzugriff durch Fremde (Support-Betrug). Er sagt, was man tut (auflegen, erwachsene Person holen), ohne Schreckensbild.

### D14 Einrichtung in Mission 1

- **Beat `m9-pwmanager`** zwischen `m8-workshop` und `m10-report`. Nyx (≤ 3 Sätze admin, ≤ 2 user) sagt sinngemäß: „Vier zufällige Wörter für jedes Konto merkt sich niemand. Dafür gibt es einen Passwort-Manager, ich richte dir einen ein.“ Ein Tipp zeigt auf `pwmanager` (genau ein `TIP_TARGET`), `focus: 'pwmanager'`.
- **Einrichtung ohne Eingabe:** Die App zeigt drei Karten mit „Weiter“: (1) Hauptpasswort: „Auf dem NEON-Laptop entsperrt dein Laptop den Manager. Zuhause wählst du ein langes Hauptpasswort nur dafür, am besten eine Passphrase.“ (2) Zwei-Faktor: „Ist eingeschaltet. Ohne zweiten Schritt kommt niemand rein, auch nicht mit dem Hauptpasswort.“ (3) Teilen: „Zugänge schickt man nicht per Mail oder Chat. Man teilt sie hier, und sie gelten nur für einen Auftrag.“ Nach der dritten Karte entsteht das Ereignis `pwmanager.setup`. Danach zeigt die App „Noch keine Zugänge“ und einen Satz, wofür sie da ist. Zurückblättern geht, Abbrechen nicht nötig.
- **Keine Lösungsmarker:** Mikas Testkonto, die Werkstatt-Passphrase und alles aus der Fotobox erscheinen nie im Passwort-Manager. Ein Inhaltstest prüft die Texte der Einrichtung und den Handbuch-Eintrag gegen die Lösungsmarker von Mission 1 (`Krümel`, `2014`, `mika.sonnberg`, die Werkstatt-Wörter).
- **Startprofile:** Mission 2, 3 und 4 enthalten `pwmanager` in `apps`, das Flag `pwmanager.setup` und den Eintrag `passwort-manager` im Handbuch, ohne „Neu“. Mission 1 enthält nichts davon, also beginnt die Einrichtung bei einem erneuten Start frisch. Das ergibt sich daraus, dass das Startprofil den ganzen Stand neu aufbaut (Spec `mission-select` „Spielstand nur nach Bestätigung ersetzen“).
- **Hinweis:** Eine Stufe, „Öffne den Passwort-Manager und bestätige die drei Schritte mit ‚Weiter‘.“, im Stil user mit Knopf „Passwort-Manager öffnen“.

## Risks / Trade-offs

- [Mission 1 wird um einen Schritt länger] → Drei Karten mit „Weiter“, unter einer Minute. Die QA-Zeitmessung prüft das (Task 9.3).
- [Mehr Schritte vor dem ersten Rätsel in Mission 2 bis 4] → Die Anmeldung ist eine Eingabe bzw. ein Klick, und H3 liefert den Chip. Die QA-Zeitmessung prüft, ob der Einstieg merklich länger wird (Task 9.3).
- [Das Konto im Prompt statt des Hackernamens überrascht] → Das ist gewollt, `whoami` erklärt es. Falls der Kinder-Playtest Verwirrung zeigt, lässt sich der Hackername in Klammern ergänzen, ohne die Spec zu ändern.
- [Lesebudget-Ausnahme für Vorlagen in Mission 3 und 4 weicht von der bisherigen Zählweise ab] → Sie ist auf 60 Wörter begrenzt und per Test gesichert, und die neuen Sätze zählen weiter. Lehnt der Orchestrator sie ab, muss in Mission 3 und 4 je etwa 30 bis 40 Wörter mehr gekürzt werden (Frage A3).
- [Zwei Changes ändern dieselben Requirements (Prompt, Gerätekennung)] → Umsetzung strikt danach, und Task 1.1/1.2 gleichen die Deltas vorher ab.
- [Migration rät den Zugang aus der Beat-ID] → Die Zuordnung ist eindeutig, weil jede Mission genau ein Gerät hat. Getestet mit Ständen aus jedem Beat von Mission 2 bis 4.
- [Wartezustand nicht gespeichert] → Nach dem Neuladen muss man `verbinde` erneut tippen. Das ist bewusst so, ein halbfertiger Login soll nicht überleben.
- [Kinder tippen echte Passwörter in die Zeile „Zugang:“] → Sie wird nie gespeichert, und die Antwort sagt freundlich, dass man hier nichts tippt. Der Handbuch-Eintrag wiederholt die Regel „eigene Passwörter nie in Spiele oder fremde Seiten“.

## Migration Plan

1. Orientierungs-Change ist gemergt und archiviert. Danach die Deltas `terminal` und `device-context` abgleichen (Tasks 1.1, 1.2).
2. Zuerst die Engine-Tests: Zustand, Effekte, Bedingung `session`, Migration v10 → v11 mit Fixture (einschließlich der Regel für Mission 1).
3. Danach Logik (`login.ts`, Terminal), dann UI (Passwort-Manager, Terminal-Wartezustand), dann Inhalte (Beats, Texte, Kürzungen).
4. QA-Durchlauf aller drei Missionen in allen Stilen nur mit Tastatur sowie Screenreader-Stichprobe im Passwort-Manager.

## Open Questions

Keine. Entschieden (siehe `docs/reviews/2026-12-13-plan-anmeldung-fragen.md`): A1 = (A) `verbinde`/`trennen` mit Zugang aus dem Passwort-Manager, A2 = (B) Einführung des Passwort-Managers am Ende von Mission 1, A3 = (A) mittlerer Umfang.
