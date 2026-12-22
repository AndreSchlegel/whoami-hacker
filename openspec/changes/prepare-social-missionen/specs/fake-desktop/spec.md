# Spec Delta

## MODIFIED Requirements

### Requirement: Aufbau der Taskleiste
Die Taskleiste SHALL in einer Zeile vier Zonen in fester Reihenfolge zeigen, von links: Identität (Hackername, Geräte-Kennung aus `device-context`, Rang), Aufgabe, offene Fenster, System (Hilfe, Einstellungen, Schutzknöpfe). Zwischen den Zonen MUST ein sichtbarer Trenner stehen. Jede Zone MUST eine Gruppe mit zugänglichem Namen sein, die Fensterzone eine Navigation „Offene Fenster“. Alle Einträge MUST dieselbe Höhe haben und vollständig in der Leiste liegen.

#### Scenario: Zonen in fester Reihenfolge
- **WHEN** der automatische Test die Taskleiste mit offenem Mail-Fenster und aktivem Rätsel rendert
- **THEN** folgen Identität, Aufgabe, offene Fenster und System in dieser Reihenfolge, mit je einem Trenner dazwischen, und alle Einträge haben dieselbe Höhe

#### Scenario: Taskleiste im Notebook
- **WHEN** der Desktop im Notebook-Rahmen bei 1024 × 768 läuft
- **THEN** liegen Hilfe- und Einstellungen-Knopf in der Taskleiste und ragen nicht über ihren Rand

#### Scenario: Leere Fensterzone
- **WHEN** kein Fenster offen ist
- **THEN** bleibt die Fensterzone als leerer Platz zwischen ihren Trennern stehen, und die System-Zone springt nicht nach links

#### Scenario: System-Zone in einer heiklen Mission
- **WHEN** in einer heiklen Mission ein Rätsel aktiv ist
- **THEN** stehen in der System-Zone „Pause / Raus hier“, „Hilfe für dich“, „Hilfe“ und Einstellungen, immer in dieser Reihenfolge
