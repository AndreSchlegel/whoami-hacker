# encyclopedia-links Specification

## Purpose

Verbindet Spieltexte und Spiel-Apps mit dem Lexikon: Fachbegriffe in Chat, Mails, Handbuch und Nyx-Antworten führen per Verweis zur passenden Erklärung, ohne das Spiel zu verlassen, ohne Spoiler und ohne die Lesemenge der Missionen zu erhöhen.

## Requirements

### Requirement: Verweise im Spieltext
Spieltexte SHALL einzelne Begriffe als Lexikon-Verweis zeigen können. Der sichtbare Text eines Verweises MUST genau das Wort bzw. die Wortgruppe sein, die ohne Verweis an dieser Stelle steht. Ein Verweis MUST auf einen Artikel oder auf einen Begriff innerhalb eines Artikels zeigen.

#### Scenario: Verweis im Chat
- **WHEN** Nyx in Mission 3 schreibt, dass ein Gerät auf Ping antworten muss, und der Handbuch-Eintrag „IP-Adressen und Router“ freigeschaltet ist
- **THEN** ist „Ping“ in der Nachricht als Lexikon-Verweis erkennbar
- **AND** der übrige Text der Nachricht ist derselbe wie ohne Verweis

### Requirement: Sparsame Verweise
In jedem Kanal (Chat, Mail, Handbuch, Antworten von Nyx) SHALL ein Ziel je Mission höchstens einmal verlinkt sein, an seinem ersten Vorkommen in Spielreihenfolge. Eine Chat-Nachricht MUST höchstens einen Verweis enthalten, eine Mail und ein Handbuch-Eintrag höchstens drei. Die Regeln MUST in jeder Stilfassung eines Textes gelten.

#### Scenario: Zweites Vorkommen
- **WHEN** „DNS“ in Mission 3 in einer zweiten Chat-Nachricht vorkommt
- **THEN** ist es dort kein Verweis

#### Scenario: Automatische Prüfung
- **WHEN** ein Inhalt zwei Verweise in einer Chat-Nachricht enthält
- **THEN** schlägt der Inhaltstest fehl

### Requirement: Verweise erst nach Freischaltung
Ein Verweis SHALL nur aktiv sein, wenn der zugehörige Handbuch-Eintrag im aktuellen Spielstand freigeschaltet ist oder das Ziel keinem Eintrag zugeordnet ist. Vorher MUST nur der Text ohne Hinweis auf einen Verweis erscheinen. Jeder Verweis in einem Pflichttext MUST beim normalen Durchspielen zum Zeitpunkt seines Erscheinens bereits aktiv sein.

#### Scenario: Direkteinstieg in Mission 4
- **WHEN** die Spieler:in direkt in Mission 4 einsteigt und eine Mail „Portscan“ erwähnt, ohne dass der Eintrag „Scannen nur mit Erlaubnis“ freigeschaltet ist
- **THEN** steht „Portscan“ dort als normaler Text

#### Scenario: Durchspielen prüft Freischaltung
- **WHEN** der automatische Test Prolog bis Mission 4 in allen Stilen durchspielt
- **THEN** ist an jeder neuen Nachricht und Mail jeder Verweis aktiv

### Requirement: Lexikon im Spiel öffnen
Ein aktiver Verweis SHALL auf dem Desktop das Lexikon-Fenster öffnen oder nach vorn holen, den Artikel zeigen und zum Begriff springen. Am Smartphone MUST er das Lexikon als Dialog öffnen. Der Spielstand MUST dabei unverändert bleiben, und die Spieler:in MUST im Spiel bleiben.

#### Scenario: Sprung zum Begriff
- **WHEN** die Spieler:in im Chat den Verweis „Ping“ wählt
- **THEN** zeigt das Lexikon-Fenster den Artikel „IP-Adresse und DNS“, der Begriff „Ping“ ist sichtbar und markiert, und der Fokus liegt auf seiner Überschrift

#### Scenario: Fenster schon offen
- **WHEN** das Lexikon-Fenster hinter dem Chat offen ist und die Spieler:in einen weiteren Verweis wählt
- **THEN** kommt dasselbe Fenster nach vorn und zeigt das neue Ziel, ein zweites Lexikon-Fenster entsteht nicht

### Requirement: Fokus kehrt zurück
Schließt die Spieler:in das Lexikon-Fenster oder den Dialog, SHALL der Fokus auf den auslösenden Verweis zurückkehren, sofern er noch angezeigt wird. Sonst MUST die übliche Fokusregel des Desktops greifen.

#### Scenario: Zurück in den Chat
- **WHEN** die Spieler:in nach dem Lesen im Lexikon-Fenster Escape drückt
- **THEN** schließt das Fenster, und der Fokus liegt wieder auf dem Verweis „Ping“ im Chat

### Requirement: Erkennbare und zugängliche Verweise
Ein Verweis SHALL als Bedienelement per Tastatur erreichbar sein und mit Enter oder Leertaste öffnen. Sein zugänglicher Name MUST den Linktext und „im Lexikon nachschlagen“ enthalten. Optisch MUST er sich von externen Links und von Linkzielen im Postfach unterscheiden, WCAG-AA-Kontrast einhalten, einen sichtbaren Fokusring haben und mit der Schriftgröße skalieren. In Chat-Nachrichten MUST er erst erscheinen, wenn die Nachricht fertig angezeigt ist.

#### Scenario: Screenreader
- **WHEN** ein Screenreader den Verweis „IP-Adresse“ vorliest
- **THEN** hört die Spieler:in „IP-Adresse, im Lexikon nachschlagen“

### Requirement: Keine Verweise an Übungs- und Steuerstellen
Wahlen im Chat, Aufgabentexte, Tipps, Hinweisstufen, Meldungen, Benachrichtigungen, das Bericht-Formular, Overlays, Pinnwand-Karten, Dateiinhalte, Terminal-Ausgaben und die zu prüfenden Mails im Postfach der Kiste SHALL keine Lexikon-Verweise enthalten. Wo ein Spieltext als reiner Text erscheint (Vorschau, Ansage, Fenstertitel), MUST der Linktext ohne Auszeichnung stehen.

#### Scenario: Postfach der Kiste
- **WHEN** die Spieler:in in Mission 4 eine verdächtige Mail im Postfach der Kiste öffnet
- **THEN** enthält sie keinen Lexikon-Verweis

#### Scenario: Keine Auszeichnung sichtbar
- **WHEN** der automatische Test alle Szenen von Prolog bis Mission 4 rendert
- **THEN** kommt im angezeigten Text nie eine Verweis-Auszeichnung vor

### Requirement: Jedes Ziel existiert
Jeder Verweis in Spieltexten, jede Zuordnung von Befehl zu Begriff und jeder Lexikon-Knopf in Spiel-Apps SHALL auf einen vorhandenen Artikel oder Begriff zeigen.

#### Scenario: Ziel umbenannt
- **WHEN** ein Begriff umbenannt wird und ein Spieltext noch auf die alte Kennung zeigt
- **THEN** schlägt der Inhaltstest fehl

### Requirement: Lesebudgets bleiben gleich
Verweise und Lexikon-Knöpfe SHALL die gezählten Wörter der Pflichtwege von Mission 2, 3 und 4 im Stil admin nicht verändern. Die Zählung MUST den Text ohne Auszeichnung verwenden, und die Grenze von 900 Wörtern je Mission MUST gelten.

#### Scenario: Mission 4
- **WHEN** der Lesebudget-Test für Mission 4 nach dem Einfügen der Verweise läuft
- **THEN** zählt er dieselbe Wortzahl wie vor dem Change

### Requirement: Kein Speichern beim Nachschlagen
Öffnen, Lesen und Schließen des Lexikons über Verweise, Knöpfe oder das Terminal SHALL nichts im Spielstand oder im Export-Code speichern, außer der Ausgabezeile des Terminal-Befehls im Terminal-Verlauf. Die Spielstand-Version MUST unverändert bleiben.

#### Scenario: Export nach dem Nachschlagen
- **WHEN** die Spieler:in drei Verweise öffnet, das Lexikon schließt und danach den Export-Code erzeugt
- **THEN** ist der Export-Code identisch mit dem vor dem Nachschlagen
