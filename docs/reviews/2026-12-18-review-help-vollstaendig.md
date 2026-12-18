# Review: help zeigt die Befehlsliste vollständig (2026-12-18)

Anlass: Beim Umsetzen von Schritt 1 der Themen-Einführungen ist aufgefallen, dass `help` in Mission 4 die Liste auf 20 Zeilen kürzt. Dadurch fehlten `pruefsumme`, `entschluessele` und `lexikon`.

Änderung: `truncate` in `src/logic/terminal.ts` kürzt die Liste von `help` ohne Argument nicht mehr. Erkennbar ist sie an der Fußzeile. Alle anderen Ausgaben werden weiter gekürzt. Der Test, der die Kürzung festschrieb, ist bewusst umgestellt und prüft jetzt die exakte Zeilenzahl. Die Spec `terminal` („Kurze Ausgaben“) hat dazu eine Ausnahme und ein Szenario bekommen.

Review (Subagent): Kein Muss. Übernommen: `lexikon` nicht doppelt im Test, Zeilenzahl exakt. Die Obergrenze ergibt sich aus 22 Befehlen plus `lexikon`, also höchstens 24 Zeilen. Kann, nicht umgesetzt: `help | grep` liefert die Fußzeile als Treffer mit, das ist harmlos und war schon vorher so.

Prüfung: 1827 Tests grün, `tsc -b` grün, `openspec validate --specs` grün.
