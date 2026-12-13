# Spec Delta

## MODIFIED Requirements

### Requirement: Hilfe jederzeit abrufbar
Das Spiel SHALL in jedem Rätsel einen dauerhaft sichtbaren Hilfe-Knopf anbieten, unabhängig vom Spielstil. Auf dem Desktop MUST er als Element der Taskleiste rechts sitzen, im Prolog in der Leiste unter dem Smartphone. Das Hilfe-Panel und Nyx' Angebote MUST sich über dem Knopf öffnen, ohne die Taskleiste zu verdecken.

#### Scenario: Hilfe im Stil root
- **WHEN** eine Spieler:in im Stil root den Hilfe-Knopf drückt
- **THEN** erhält sie die nächste Hinweisstufe

#### Scenario: Hilfe in der Taskleiste
- **WHEN** auf dem Desktop ein Rätsel aktiv ist
- **THEN** steht der Hilfe-Knopf rechts in der Taskleiste, in der System-Zone mit derselben Höhe wie die anderen Einträge, und das Panel öffnet sich darüber

### Requirement: Grenze in Mission 4 ohne Hinweis
In Raptors Grenz-Moment SHALL der Hilfe-Knopf keinen Lösungshinweis zeigen, sondern sagen, wo die Wahl wartet, und auf den Auftrag verweisen: „Hier gibt es nichts zu erraten. Die Frage wartet im NEON-Chat. Schau vorher in den Auftrag: Was steht unter ‚Nicht erlaubt‘?“ Das Panel MUST die Knöpfe „Chat öffnen“ und „Auftrag öffnen“ anbieten.

#### Scenario: Hilfe im Grenz-Moment
- **WHEN** die Spieler:in während der Wahl „Was schlagen wir Herrn Okafor vor?“ auf Hilfe klickt
- **THEN** erscheint der Text mit dem Verweis auf Chat und Auftrag und den Knöpfen „Chat öffnen“ und „Auftrag öffnen“, ohne Hinweisstufe

## ADDED Requirements

### Requirement: Grenzen in Mission 2 und 3 nennen den Chat
An den Grenzen in Mission 2 und 3 SHALL die Hilfe wie in Mission 4 keinen Lösungshinweis zeigen, sondern sagen, dass die Frage im NEON-Chat wartet, und auf den Auftrag verweisen. Das Panel MUST die Knöpfe „Chat öffnen“ und „Auftrag öffnen“ anbieten.

#### Scenario: Hilfe an der Grenze in Mission 2
- **WHEN** die Spieler:in nach dem Lesen der versteckten Dateien auf Hilfe klickt
- **THEN** sagt das Panel, dass die Frage im NEON-Chat wartet, verweist auf den Auftrag und bietet „Chat öffnen“ an
- **AND** „Chat öffnen“ öffnet den NEON-Chat bzw. holt ihn nach vorn

### Requirement: Aufgabe im Hilfe-Panel
Das Hilfe-Panel SHALL oben die aktuelle Aufgabe aus der Aufgabenanzeige nennen, bevor die Hinweisstufen folgen. Das gilt auch an den Grenzen.

#### Scenario: Panel öffnen
- **WHEN** die Spieler:in in Mission 3 beim Port-Rätsel die Hilfe öffnet
- **THEN** steht oben im Panel die aktuelle Aufgabe und darunter die Hinweisstufen
