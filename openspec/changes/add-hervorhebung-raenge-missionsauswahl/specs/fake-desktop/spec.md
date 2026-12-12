# Spec Delta

## MODIFIED Requirements

### Requirement: Apps freischalten
Apps SHALL erst sichtbar werden, wenn die Story sie freischaltet. Eine neu freigeschaltete App MUST deutlich markiert werden, bis sie zum ersten Mal geöffnet wird: mit der Textmarkierung „Neu“ und dem Hervorhebungsrahmen nach `attention-highlight`.

#### Scenario: Neue App erscheint
- **WHEN** Nyx im Story-Verlauf die Pinnwand freischaltet
- **THEN** erscheint ihr Symbol auf dem Desktop mit einer „Neu“-Markierung und dem Hervorhebungsrahmen

#### Scenario: Neue App am Smartphone
- **WHEN** im Prolog die NEON-App auf dem Smartphone freigeschaltet wird
- **THEN** trägt ihr Symbol die „Neu“-Markierung und den Hervorhebungsrahmen, bis sie geöffnet wird
