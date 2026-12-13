# Spec Delta

## ADDED Requirements

### Requirement: Notizen nach Missionen gruppiert
Die Pinnwand SHALL ihre Hinweiskarten in Gruppen zeigen: Prolog, Mission 1, 2, 3 und 4, in Story-Reihenfolge. Jede Karte MUST zu der Mission gehören, für die sie im Inhalt festgelegt ist. Gruppen ohne Karten MUST NOT erscheinen, außer der Gruppe der aktuellen Mission, die dann „Noch keine Hinweise“ zeigt. Jede Überschrift nennt die Zahl der Karten, etwa „Mission 2 (4)“.

#### Scenario: Pinnwand in Mission 3
- **WHEN** die Spieler:in in Mission 3 nach dem Sammeln zweier Netz-Hinweise die Pinnwand öffnet
- **THEN** zeigt sie die Gruppen „Mission 1 (…)“, „Mission 2 (…)“ und „Mission 3 (2)“ und keine Gruppe „Prolog“ oder „Mission 4“

### Requirement: Gruppen zuklappen
Jede Gruppe SHALL sich per Maus und Tastatur auf- und zuklappen lassen. Ihr Zustand MUST für Screenreader erkennbar sein. Beim Öffnen der Pinnwand MUST die Gruppe der aktuellen Mission aufgeklappt und alle anderen zugeklappt sein. Der Zuklapp-Zustand MUST NOT im Spielstand oder in den Einstellungen gespeichert werden.

#### Scenario: Per Tastatur aufklappen
- **WHEN** die Spieler:in in Mission 3 die Überschrift „Mission 1“ mit Tab erreicht und Enter drückt
- **THEN** klappt die Gruppe auf, und ihr Zustand wird als aufgeklappt angesagt

#### Scenario: Wieder öffnen
- **WHEN** die Spieler:in die Gruppe „Mission 1“ aufklappt, die Pinnwand schließt und wieder öffnet
- **THEN** ist wieder nur die Gruppe der aktuellen Mission aufgeklappt

### Requirement: Neue Notizen erkennbar
Eine Karte SHALL als neu gelten, bis sie in einer aufgeklappten Gruppe der vorn liegenden Pinnwand zu sehen war. Neue Karten tragen „Neu“ und beim Sichtbarwerden den Hervorhebungsrahmen nach `attention-highlight`. Steckt eine neue Karte in einer zugeklappten Gruppe, MUST deren Überschrift „Neu“ zeigen und es im zugänglichen Namen nennen. Solange es neue Karten gibt, trägt das Pinnwand-Symbol „Neu“, ohne deswegen zu leuchten.

#### Scenario: Hinweis gesammelt
- **WHEN** die Spieler:in in Mission 1 im Browser „Hund: Krümel“ sammelt
- **THEN** trägt das Pinnwand-Symbol „Neu“
- **AND** beim Öffnen der Pinnwand pulsiert die Karte höchstens dreimal, danach gilt sie als gesehen

#### Scenario: Neu nach dem Neuladen
- **WHEN** die Spieler:in einen Hinweis sammelt, die Pinnwand nicht öffnet und die Seite neu lädt
- **THEN** ist die Karte weiterhin neu

### Requirement: Direkteinstieg ohne frühere Notizen
Beim Direkteinstieg über „Mission wählen“ MUST die Pinnwand keine Gruppen und Karten früherer Missionen zeigen.

#### Scenario: Direkteinstieg in Mission 4
- **WHEN** die Spieler:in Mission 4 direkt startet und die Pinnwand öffnet
- **THEN** gibt es nur die Gruppe „Mission 4“, und sie zeigt „Noch keine Hinweise“
