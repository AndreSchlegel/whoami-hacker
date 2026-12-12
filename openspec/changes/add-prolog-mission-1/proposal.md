# Proposal

## Why

Für „whoami: Hacker“ stehen Vision und Rahmen fest (`KONZEPT.md`), aber laut Gamedesign-Review (`REVIEW-GAMEDESIGN.md`) fehlt das eigentliche Spiel. Offen sind Core Loop, Kernmechaniken, Hilfesystem, Lernziele und ein Storyboard der ersten Minuten. Dieser Change legt sie für Prolog und Mission 1 fest und baut daraus den ersten spielbaren Prototyp (~20–30 Min.). Mit ihm prüfen wir in begleiteten Playtests die riskanteste Annahme: Schaffen 10- bis 16-Jährige ohne Vorwissen das Spiel allein, und macht es ihnen Spaß?

## What Changes

- Projekt-Grundgerüst: Vite + TypeScript + React, statisch baubar, ohne externe Ressourcen.
- **Core Loop** als wiederkehrendes Muster jeder Mission: Auftrag → Erkunden → Hinweise sammeln → Hack/Aktion → sichtbares Feedback → kurze Einordnung → Belohnung (Tool, Handbuch-Eintrag, Rang).
- **Spielstil-Einstellung** user/admin/root, jederzeit umschaltbar, plus Grundeinstellungen zur Barrierefreiheit (Schriftgröße, Effekte aus).
- **Spielstand** nur lokal im Browser, mit Export- und Import-Code.
- **Fake-Smartphone und Fake-Desktop** als Spielwelt. Apps werden storygetrieben freigeschaltet: Browser, NEON-Chat, Mail, Pinnwand, Handbuch, Terminal.
- **Gestaffeltes Hilfesystem** über Nyx: Richtung → konkreter Tipp → Lösung mit Erklärung. Proaktiv nach Fehlversuchen oder Inaktivität, ohne Strafe, ohne Sackgassen.
- **Pinnwand** zum Sammeln und Kombinieren von Hinweisen (erste Kernmechanik).
- **Minimales Terminal** mit `help`, `whoami` und `clear`, toleranten Fehlermeldungen und Befehlsvorschlägen.
- **Handbuch** mit freischaltbaren Einträgen in Kurz- und Langfassung.
- **Ränge** Signal → Spark als erster Fortschritt.
- **Prolog „Die Nachricht“**: Die Spieler:in löst ein öffentliches NEON-Rätsel und nimmt so selbst Kontakt auf. Danach überprüft sie Nyx, erkennt einen Fake-Account, nimmt den Kodex an und wechselt vom Smartphone auf den Hacker-Laptop.
- **Mission 1 „Der Test“**: Auf schriftlichen Auftrag knackt die Spieler:in das schwache Passwort eines von Nyx angelegten Testkontos per OSINT. Danach baut sie eine starke Passphrase, meldet den Fund verantwortungsvoll und gibt im Terminal ihr erstes `whoami` ein.

## Capabilities

### New Capabilities
- `game-settings`: Spielstil user/admin/root und Grundeinstellungen zur Barrierefreiheit, jederzeit änderbar.
- `save-system`: lokales Speichern des Spielstands, Export- und Import-Code, keine Datenübertragung.
- `fake-desktop`: simuliertes Smartphone und simulierter Desktop mit Fenstern und freischaltbaren Apps.
- `hint-system`: gestaffelte, proaktive Hilfe durch Nyx und tolerantes Feedback auf Eingaben.
- `clue-board`: Pinnwand zum Sammeln, Ansehen und Kombinieren von Hinweisen.
- `terminal`: simuliertes, kinderfreundliches Terminal mit freischaltbaren Befehlen.
- `handbook`: Hacker-Handbuch mit freischaltbaren Einträgen in Kurz- und Langfassung.
- `progression`: Ränge im Kollektiv NEON und Freischaltungen als Belohnung.
- `missions/prolog`: Ablauf, Lernziele und Ethik-Rahmen des Prologs „Die Nachricht“.
- `missions/der-test`: Ablauf, Lernziele, Erlaubnisrahmen und root-Challenge von Mission 1 „Der Test“.

### Modified Capabilities
(keine – es gibt noch keine Specs)

## Impact

- Neuer Code im ganzen Projekt (bisher ohne Code): Vite-Projekt, React-Komponenten, Spielinhalte als ausgelagerte Textdateien.
- Abhängigkeiten: `react`, `react-dom`, `vite`, `typescript`, Testwerkzeug `vitest`. Keine Laufzeit-Abhängigkeit zu externen Diensten.
- `KONZEPT.md` bleibt das Produktdokument. Verhalten, auf das wir uns festgelegt haben, steht danach in `openspec/specs/`.
- Nicht enthalten: Missionen 2–9, Feedcorp-Inhalte, Info-Seite für Eltern und Lehrkräfte (im Prototyp nur ein Platzhalter-Link), Vorlesen über den Prototyp-Umfang hinaus, Hosting/Deployment.
