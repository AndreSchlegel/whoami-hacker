# attention-highlight Specification

## Purpose

Lenkt den Blick auf neu aufgetauchte Elemente (Benachrichtigungen, Apps, Chat-Nachrichten, Handbuch-Einträge, Bedienungs-Tipps) mit einem einheitlichen, barrierefreien Rahmen, der nach dem Ansehen wieder verschwindet.

## Requirements

### Requirement: Einheitlicher Hervorhebungsrahmen
Das Spiel SHALL neu aufgetauchte Elemente mit einem einheitlichen Rahmen mit Neon-Glow hervorheben: Benachrichtigungen am Smartphone, neu freigeschaltete Apps auf Smartphone und Desktop, neue Chat-Nachrichten und neue Handbuch-Einträge. Ein Element MUST höchstens einen Hervorhebungsrahmen tragen, auch wenn zugleich ein Bedienungs-Tipp darauf zeigt.

#### Scenario: Neue App auf dem Desktop
- **WHEN** die Story die Pinnwand freischaltet
- **THEN** trägt das Pinnwand-Symbol den Hervorhebungsrahmen und die Markierung „Neu“

#### Scenario: Tipp und neue App am selben Element
- **WHEN** der Bedienungs-Tipp auf das Mail-Symbol zeigt und die Mail-App zugleich neu ist
- **THEN** zeigt das Mail-Symbol genau einen Rahmen

### Requirement: Erste Benachrichtigung fällt auf
Die erste Benachrichtigung am Smartphone im Prolog SHALL den Hervorhebungsrahmen tragen und das erste Tastatur-Ziel sein, damit sie ohne Vorwissen gefunden wird.

#### Scenario: Prolog beginnt
- **WHEN** eine Spieler:in nach der Stilauswahl den Prolog beginnt
- **THEN** trägt die erste Benachrichtigung den Hervorhebungsrahmen
- **AND** der Tastaturfokus liegt auf ihr

### Requirement: Kein Dauerblinken
Die Animation des Rahmens MUST nach höchstens drei Pulsen enden und in einen ruhigen Rahmen übergehen. Jeder Puls MUST mindestens 1 Sekunde dauern (unter 3 Hz). Erhält das Element den Fokus oder den Mauszeiger, MUST die Animation sofort enden. Der ruhige Rahmen SHALL bleiben, bis das Element angesehen wurde.

#### Scenario: Animation endet von selbst
- **WHEN** eine neue App erscheint und die Spieler:in nichts tut
- **THEN** pulsiert der Rahmen höchstens dreimal und bleibt danach ruhig sichtbar

#### Scenario: Pulsdauer prüfbar
- **WHEN** der automatische Test die Stilregeln der Hervorhebung ausliest
- **THEN** ist die Pulsdauer mindestens 1 s, die Wiederholungszahl höchstens 3 und nirgends `infinite`

#### Scenario: Fokus beendet die Animation
- **WHEN** die Spieler:in mit Tab auf eine pulsierende Benachrichtigung wechselt
- **THEN** endet die Animation sofort, und der ruhige Rahmen bleibt

### Requirement: Hervorhebung endet nach dem Ansehen
Die Hervorhebung SHALL enden, sobald das Element angesehen wurde: eine App beim ersten Öffnen, eine Benachrichtigung beim Öffnen, Chat-Nachrichten beim Verlassen der geöffneten Unterhaltung und ein Handbuch-Eintrag beim ersten Öffnen.

#### Scenario: App geöffnet
- **WHEN** die Spieler:in die neue Pinnwand zum ersten Mal öffnet
- **THEN** verschwinden Rahmen und „Neu“-Markierung am Pinnwand-Symbol

#### Scenario: Neue Chat-Nachrichten gelesen
- **WHEN** Nyx zwei neue Nachrichten schickt und die Spieler:in den Chat öffnet und wieder schließt
- **THEN** tragen die beiden Nachrichten beim nächsten Öffnen keinen Rahmen mehr

### Requirement: Ruhige Darstellung ohne Effekte
Sind Effekte abgeschaltet oder ist im System „Bewegung reduzieren“ aktiv, MUST der Rahmen ohne Animation und ohne pulsierenden Glow als statischer Rahmen erscheinen.

#### Scenario: Effekte aus
- **WHEN** Effekte in den Einstellungen deaktiviert sind und eine neue App erscheint
- **THEN** zeigt das Symbol einen statischen Rahmen ohne Bewegung

#### Scenario: Bewegung reduzieren
- **WHEN** im Betriebssystem „Bewegung reduzieren“ aktiv ist
- **THEN** erscheint jede Hervorhebung als statischer Rahmen, auch wenn Effekte eingeschaltet sind

### Requirement: Kontrast und nicht nur Farbe
Der Rahmen MUST gegen jeden Hintergrund, auf dem er erscheint, ein Kontrastverhältnis von mindestens 3:1 erreichen (WCAG-AA, Nicht-Text-Kontrast). Neue Apps und Handbuch-Einträge MUST zusätzlich die Textmarkierung „Neu“ tragen.

#### Scenario: Rahmen auf dem Desktop
- **WHEN** ein neues Symbol auf dem Desktop-Hintergrund hervorgehoben wird
- **THEN** hat die Rahmenfarbe gegen diesen Hintergrund mindestens das Kontrastverhältnis 3:1

### Requirement: Ansage für Screenreader
Neu aufgetauchte Elemente SHALL einmal über die bestehenden höflichen Live-Regionen angesagt werden, etwa „Neue Nachricht von Nyx“ oder „Neue App: Pinnwand“. Ihr zugänglicher Name MUST den Zusatz „neu“ tragen, solange die Hervorhebung besteht. Eine Ansage MUST NOT wiederholt werden, solange sich nichts Neues ergibt.

#### Scenario: Neue App mit Screenreader
- **WHEN** die Story die Pinnwand freischaltet
- **THEN** sagt die Live-Region einmal „Neue App: Pinnwand“ an
- **AND** der zugängliche Name des Symbols enthält „neu“

### Requirement: Genau ein Ziel je Tipp
Jeder Bedienungs-Tipp SHALL genau ein Ziel hervorheben. Schaltet ein Beat mehrere Apps zugleich frei, MUST nur das Ziel des Tipps leuchten, und die übrigen neuen Apps tragen nur die Markierung „Neu“. Öffnet die Spieler:in das Ziel, MUST der Tipp enden.

#### Scenario: Auftrag in Mission 4
- **WHEN** die Spieler:in den Auftrag von Mission 4 annimmt und dabei Kryptolabor und Chat neu sind
- **THEN** leuchtet nur das Chat-Symbol als Ziel des Tipps, und das Kryptolabor trägt nur „Neu“

#### Scenario: Tipp endet
- **WHEN** die Spieler:in den Chat öffnet
- **THEN** verschwindet der Tipp, und kein anderes Symbol übernimmt das Leuchten
