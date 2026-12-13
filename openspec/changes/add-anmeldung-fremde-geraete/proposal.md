# Proposal: Anmeldung an fremden Geräten mit dem Passwort-Manager

## Why

Im eigenen Test fiel auf, dass man gar nicht merkt, wann man auf dem ag-pc (Mission 2) oder dem kiste-pc (Mission 3 und 4) arbeitet. Heute verbindet „Auftrag annehmen“ das Terminal unsichtbar, es gibt kein Anmelden, kein Abmelden und keine Zugangsdaten. Damit fehlt ein Kernstück von „Hacken nur mit Erlaubnis“: Zutritt zu einem fremden Gerät gibt es nur mit einem Zugang, den die Besitzer:in für einen Auftrag freigibt, und nur bis der Auftrag erledigt ist. Wie man Zugänge sicher weitergibt, nämlich im Passwort-Manager statt per Mail oder Chat, ist zugleich ein Alltagsthema für 10- bis 16-Jährige. Es schließt an Mission 1 (Passwörter) und Mission 4 (Schlüssel auf zweitem Weg) an.

## What Changes

- **Anmelden statt Verbinden beim Annehmen (BREAKING für den Spielablauf):** „Auftrag annehmen“ verbindet nicht mehr. Stattdessen legt der Auftrag einen geteilten Zugang in den Passwort-Manager. Die Spieler:in meldet sich selbst an: im Terminal mit `verbinde <gerät>` und dem Zugang aus dem Passwort-Manager, oder im Passwort-Manager mit „Anmelden“. Den Zugang tippt man nie ab, er wird eingefügt.
- **Spürbarer Wechsel:** Die Anmeldung zeigt im Terminal kurze Anmeldezeilen und einen Gruß des fremden Geräts mit Besitzer:in und Erlaubnis. Danach arbeitet man im Konto des Geräts, z. B. `ag@ag-pc:~$`, und `whoami` sagt, wo man ist.
- **Abmelden:** `trennen` (auch `exit`, `logout`, `abmelden`) führt zurück auf den eigenen Laptop. Am Ende von Mission 2, 3 und 4 meldet man sich als eigener Schritt ab. Danach beenden die Auftraggeber:innen die Freigabe sichtbar.
- **Neue App „Passwort-Manager“:** Ab Mission 1 eingerichtet. Sie zeigt die geteilten Zugänge mit Gerät, Konto, verdecktem Zugang, wer ihn geteilt hat, Zweck und Status (aktiv oder beendet). Ein Passwort lässt sich weder anzeigen noch kopieren noch eingeben, und es gibt kein Freitextfeld.
- **Nur mit Erlaubnis:** Ohne aktiven Zugang gibt es keine Anmeldung. Raten, Ausprobieren und fremde Geräte erklärt das Spiel ohne Fehlversuch und mit Bezug auf den Kodex. Getippte Zugänge werden verworfen, maskiert und nirgends gespeichert.
- **Passwort-Manager ab Mission 1:** Nach der Passwort-Werkstatt richtet Nyx den Passwort-Manager in einem neuen Beat ein: drei Schritte ohne Eingabe (Hauptpasswort, Zwei-Faktor, Teilen statt Schicken). Danach ist er leer. In Mission 2 kommt der erste geteilte Zugang dazu (neuer Beat „Erste Fernanmeldung“). Mission 3 und 4 bekommen je einen kurzen Anmelde- und Abmelde-Beat mit einem neuen Zugang je Auftrag.
- **Handbuch und Lexikon (ab Mission 1):** Es gibt einen Handbuch-Eintrag „Passwort-Manager und geteilte Zugänge“ mit dem Transfer „Im echten Leben: Passwort-Manager mit einer erwachsenen Person einrichten“ und einen Lexikon-Artikel „Passwort-Manager und Fernzugriff“.
- **Spielstand (nächste freie Version nach dem Orientierungs-Change, voraussichtlich v11):** Gespeichert werden geteilte Zugänge und der Stand je Gerät, beides nur als Kennungen und Pfade. Die Migration hält laufende Missionen angemeldet und meldet Stände zwischen zwei Missionen ab.
- **Direkteinstieg:** Die Startprofile von Mission 2 bis 4 enthalten den eingerichteten, leeren Passwort-Manager und den Handbuch-Eintrag, ohne Lösungsmarker aus Mission 1. Die Startprofile von Mission 3 und 4 enthalten außerdem `verbinde` und `trennen`, aber keine Zugänge und keinen Gerätestand früherer Missionen. Ein erneuter Start von Mission 1 beginnt ohne Passwort-Manager.
- **Lesebudget Mission 1:** Mission 1 bekommt einen eigenen Budget-Test. Die bisherige Vergleichszahl (879) zählt Bericht-Texte späterer Missionen mit. Für die Einrichtung wird in Mission 1 gekürzt.

## Capabilities

### New Capabilities

- `remote-login`: Anmelden und Abmelden an fremden Geräten. Umfasst Ablauf, Gruß des Geräts, Konto im Prompt, Zugang nur aus dem Passwort-Manager, Grenzen, Stand je Gerät und das Verhalten der Fern-Apps ohne Anmeldung.
- `password-manager`: die App „Passwort-Manager“ mit Einrichtung in Mission 1 und geteilten Zugängen. Umfasst Anzeige, Freigabe und Ende der Freigabe, keine Klartext-Passwörter und keine Eingabe sowie Bedienung per Tastatur und Screenreader.

### Modified Capabilities

- `terminal`: Freischaltung von `verbinde` und `trennen`, Konto und Rechner im Prompt, `ssh` verweist auf `verbinde`.
- `missions/der-test`: Einrichtung des Passwort-Managers nach der Werkstatt, Check-Tipp verweist darauf, eigenes Lesebudget.
- `missions/unter-der-oberflaeche`: Auftrag ohne automatisches Verbinden, erste Fernanmeldung, Abmelden am Ende, Lesebudget.
- `missions/wege-durchs-netz`: Auftrag mit geteiltem Zugang, Anmelden und Abmelden, Lesebudget.
- `missions/geheimbotschaften`: Auftrag mit neuem Zugang, Weiterarbeiten im reparierten Netz nach erneuter Anmeldung, Abmelden, Lesebudget.
- `mission-select`: Startprofile von Mission 2 bis 4 mit eingerichtetem Passwort-Manager, Mission 3 und 4 mit `verbinde`/`trennen`, ohne Zugänge früherer Missionen; Mission 1 ohne Passwort-Manager.
- `save-system`: Zugänge und Stand je Gerät speichern, Migration.
- `handbook`: Eintrag „Passwort-Manager und geteilte Zugänge“.
- `encyclopedia`: Artikel „Passwort-Manager und Fernzugriff“.
- `hint-system`: Hinweisstufen für Einrichtung, Anmelden und Abmelden, kein Fehlversuch.
- `device-context`: Kennung „Angemeldet auf …“ statt „Verbunden mit …“, Zwischenzustand „Anmeldung an …“, Ansage beim Abmelden (Abgleich nach dem Archivieren des Orientierungs-Changes, Task 1.2).

## Impact

- **Reihenfolge:** Umsetzung erst **nach** `add-orientierung-und-hinweise`. Dieser Change baut auf dessen Selektor `currentDevice`, der Gerätekennung, den Beat-Feldern `task`/`focus`, der Tipp-Vorrangregel und Spielstand v10 auf. Die Berührungspunkte stehen in `design.md`, Abschnitt D12.
- **Engine:** `src/engine/types.ts` (`AppId` `pwmanager`, Effekte `shareAccess`/`revokeAccess`, Bedingung `session`, Felder `access`/`devices`, Anmelde-Wartezustand, `SAVE_VERSION`), `reducer.ts` (`connect` entfällt als Story-Effekt, neue Anmelde- und Abmelde-Ereignisse), `persistence.ts` (Validierung, Migration), neue Fixture für den Stand vor diesem Change.
- **Logik:** neue reine Logik `src/logic/login.ts`; `src/logic/terminal.ts` (Befehle `verbinde`/`trennen`, Maskierung im Wartezustand, `promptText`, `whoami` auf fremden Geräten); `src/logic/device.ts` (Zwischenzustand `connecting`); `src/logic/missionStart.ts` (Startprofile).
- **UI:** neue App `src/ui/apps/PasswortManager.tsx` (mit Einrichtung); `Terminal.tsx` (Wartezustand, maskierte Eingabe, Abbrechen); Platzhalter ohne Anmeldung in `Dateien.tsx`, `Kryptolabor.tsx` und `Netzkarte.tsx`.
- **Inhalte:** `story.ts` (neuer Beat in Mission 1, neue Beats in Mission 2 bis 4), neue Datei `src/content/de/zugaenge.ts`, `agpc.ts`/`kiste.ts` (Konto und Gruß), `mails.ts` (Erlaubnis-Blöcke), `texts.ts`, `ui.ts`, `handbook.ts`, neuer Lexikon-Artikel. Für die Lesebudgets wird in Mission 1 bis 4 gekürzt.
- **Tests:** Fehlerklasse „vor dem Beat“ für Anmelden und Abmelden, Robustheit (`hasOwn`, Prototyp-Namen), Maskierung, Migration, Startprofile, Lesebudgets, Ablauf aller drei Missionen in allen Stilen.
- **Keine** neuen Abhängigkeiten, keine Netzwerkanfragen, keine echten Passwörter.
