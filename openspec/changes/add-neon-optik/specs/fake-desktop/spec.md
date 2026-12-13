## MODIFIED Requirements

### Requirement: Notebook-Rahmen
Nach dem Wechsel vom Smartphone SHALL das Spiel den Desktop in einem Notebook-Rahmen zeigen (Display mit Rand, angedeuteter Unterseite und sichtbarem Abstand zum Browserrand), damit erkennbar ist, dass die Spieler:in jetzt am Notebook sitzt. Ist der Rahmen in den Einstellungen abgeschaltet, MUST der Desktop wie bisher die ganze Fläche füllen, ohne Außenabstand.

#### Scenario: Erster Desktop im Rahmen
- **WHEN** die Spieler:in im Prolog den Kodex angenommen hat und das Spiel zum Desktop wechselt
- **THEN** erscheint der Desktop im Notebook-Rahmen

#### Scenario: Rahmen abgeschaltet
- **WHEN** die Spieler:in den Rahmen in den Einstellungen abschaltet
- **THEN** füllt der Desktop sofort die ganze Fläche ohne Außenabstand, und offene Fenster bleiben offen

### Requirement: Platz bei kleinen Bildschirmen und großer Schrift
Bei einem Fenster von 1024 × 768 CSS-Pixeln SHALL das Display mit Rahmen einschließlich Außenabstand mindestens 94 % der Breite und 90 % der Höhe einnehmen. Bei knapperem Platz oder „Sehr groß“ SHALL der Rahmen schmal werden (je höchstens 4 px, ohne Unterseite), aber nie ausgeblendet. Auch dann MUST ein Fenster vollständig sichtbar sein, Rang und Hilfe MUST sichtbar bleiben, und jedes offene Fenster MUST über die Taskleiste erreichbar sein, notfalls über „+N“.

#### Scenario: 1024 × 768 mit „Sehr groß“
- **WHEN** das Spiel bei 1024 × 768 CSS-Pixeln mit Schriftgröße „Sehr groß“ und Rahmen läuft und die Spieler:in Mail öffnet
- **THEN** sind Fenster, Schließen-Knopf, alle Desktop-Symbole (notfalls per Scrollen) und die Taskleiste mit Rang vollständig sichtbar

#### Scenario: Viele Fenster in der engen Taskleiste
- **WHEN** bei 1024 × 768 mit „Sehr groß“ mehr Fenster offen sind, als Knöpfe in die Taskleiste passen
- **THEN** zeigt die Taskleiste Symbol-Knöpfe und einen Knopf „+N“, über dessen Liste jedes übrige Fenster erreichbar ist, und Rang und Hilfe bleiben sichtbar

#### Scenario: 1024 × 768 mit normaler Schrift
- **WHEN** das Spiel bei 1024 × 768 CSS-Pixeln mit normaler Schrift und Rahmen läuft
- **THEN** misst das Display mindestens 963 × 692 CSS-Pixel, und der Außenabstand ist sichtbar

#### Scenario: Schmaler Bildschirm
- **WHEN** das Spiel in einem 900 CSS-Pixel breiten Fenster mit Rahmen läuft
- **THEN** zeigt es den schmalen Rahmen mit höchstens 4 px Abstand und 4 px Rand, ohne Unterseite, und blendet den Rahmen nicht aus

### Requirement: Platz für ein App-Symbol
Jeder Fensterknopf SHALL vor der Beschriftung einen Platz fester Breite für ein Symbol haben, gefüllt über die Komponente `AppIcon` mit der App-ID. Das Symbol MUST dekorativ sein (`aria-hidden`), der zugängliche Name MUST die Beschriftung bleiben.

#### Scenario: Symbol ohne Einfluss auf den Namen
- **WHEN** der automatische Test den Mail-Knopf in der Taskleiste abfragt
- **THEN** heißt er für Screenreader „Mail“, und das Symbol davor ist `aria-hidden`

## ADDED Requirements

### Requirement: Notebook als Gerät erkennbar
Mit Rahmen und genügend Platz SHALL zwischen Browserrand und Gehäuse links, rechts und oben ein Außenabstand liegen, der mit der Bildschirmgröße wächst: mindestens 12 px bei 1024 × 768 und mindestens 20 px bei 1920 × 1080 CSS-Pixeln. Die Außenkante des Gehäuses MUST gegen den Seitenhintergrund mindestens das Kontrastverhältnis 3:1 erreichen. Das Gehäuse MUST NOT farbig leuchten oder pulsieren.

#### Scenario: Großer Bildschirm
- **WHEN** das Spiel bei 1920 × 1080 CSS-Pixeln mit Rahmen läuft
- **THEN** liegt links, rechts und oben ein Abstand von mindestens 20 px, und die Gehäusekante hebt sich mit mindestens 3:1 vom Seitenhintergrund ab

#### Scenario: Kein Hinweis-Look
- **WHEN** der automatische Test die Stilregeln des Rahmens ausliest
- **THEN** enthalten sie keine Animation und keinen farbigen Schein, nur einen dunklen Schatten

#### Scenario: Jeder Hintergrund
- **WHEN** die Spieler:in nacheinander alle Desktop-Hintergründe wählt
- **THEN** bleiben Außenabstand, Gehäuse und Displaygröße gleich
