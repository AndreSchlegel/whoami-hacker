# Proposal

## Why

Kinder, die den Computer nur zum Zocken nutzen, finden bisher keinen Einstieg, der bei ihnen anfängt. Ein eigenes kleines Spiel zeigt ihnen in der ersten Minute, dass Spiele aus Zahlen und Regeln bestehen, die man ändern kann. Grundlage ist die Abstimmung eines Dreiergremiums (`docs/reviews/2026-12-25-zocken/`).

## What Changes

- **Mini-Spiel „Dachkatze“**, zugweise: Die Welt bewegt sich nur, wenn man sich bewegt. Ein rechnender Kern für alle drei Einsatzorte.
- **Schnellstart „Hack in 60 Sekunden“** auf der Startseite: eine Zahl ändern und über die Mauer springen. Ohne Uhr, Figur, Name und Spielstand.
- **Mission 9 „Der Cheat“** nach Mission 8, direkt startbar ohne Vorwissen: mit Erlaubnis eine Zahl fälschen, die Folge für Ehrliche sehen, Prüfungen einbauen, den Server nachrechnen lassen.
- **Spielwerkstatt:** vier Regler mit sichtbaren Codezeilen und eine Wenn-dann-Karte.
- **Drei Türen in eine Geschichte:** Zocken, Geschichte, Basteln. Kein gespeicherter Pfad.
- **Ergebnis mitnehmen:** Wer Mission 9 geschafft hat, behält Mappenblatt und Spielwerkstatt beim Weitergehen.

Nicht Teil: Rangliste, Bestwerte, Countdown, Teilen, Felder setzen, Ton, Änderungen an Mission 7 und 8.

## Capabilities

### New Capabilities
- `arcade-game`: Spielkern, Spielfeld, Bedienung und Spielwerkstatt.
- `missions/der-cheat`: Ablauf und Abschluss von Mission 9.

### Modified Capabilities
- `mission-select`: Schnellstart, drei Türen und das Mitnehmen des Ergebnisses.
- `encyclopedia`: Artikel „Online-Spiele“ und „Programmieren“.
- `handbook`: zwei Einträge zu Mission 9.
- `hint-system`: Hinweise zu Mission 9.
- `chat-free-text`: Fragen zu Spielen, klare Grenze beim Cheaten.

## Impact

- `src/logic/arcade`, `src/engine/arcade.ts`, `src/ui/arcade`, `src/ui/apps/Dachkatze.tsx`, Startseite und Missionsauswahl, Inhalte zu Mission 9.
- Keine neue Spielstandversion, keine neuen Abhängigkeiten, CSP unverändert.
