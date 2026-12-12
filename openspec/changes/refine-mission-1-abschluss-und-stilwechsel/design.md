## Context

Beats werden über ihre ID gespeichert (`beatId`), Overlays als String im Stand. `normalize` lehnt unbekannte Beat- und Overlay-IDs ab. Entfernte Beats/Overlays würden also alte Stände ablehnen, wenn nichts migriert.

## Goals / Non-Goals

**Goals:** ein Abschluss-Overlay; alte Stände migrieren sauber; einmaliger, neutraler Stilwechsel-Vorschlag admin → user.
**Non-Goals:** Prolog-Ende straffen; Texte inhaltlich ändern; neue Stufen.

## Decisions

**D1 Abschluss im Rang-Overlay.** Der Beat `m13-spark` bleibt (Effekt `rank 1` öffnet `rank-1`). Die UI zeigt für Rang 1 die Abschluss-Fassung: Rang, Freischaltungen, Export-Code (`ExportCodeBox`), Pause-Hinweis „kein Countdown, nichts verfällt“, Knopf „Zum Laptop zurück“. Der Beat ist der letzte; Mission 2 hängt dahinter an. Rang 0 (Prolog) bleibt das kurze Rang-Overlay. Alternative „eigenes Overlay `abschluss`“ verworfen: Der Rang-Effekt setzt das Overlay schon, ein zweites bräuchte zusätzliche Beats.

**D2 Migration v4→v5.** `beatId` `m13-export` oder `ende` wird zu `m13-spark`. War `overlay` `export` oder `end`, wird es `rank-1` (Abschluss erscheint noch einmal mit Export-Code, schließen ist folgenlos); sonst bleibt `overlay` unberührt. Das Flag `overlay.closed:rank-1` ist bei diesen Ständen gesetzt, der Beat bleibt dadurch erfüllt. Die eingefrorene Liste der Version 1 (`V1_BEAT_IDS`) behält `m13-export`/`ende`; die Kette führt sie über v5.

**D3 Stilwechsel einmalig.** `shouldSuggestStyle(style, puzzle, flags)`: root wie bisher (5 Fehlversuche); admin bei `totalFails >= 5` oder `level >= 3`. Einmaligkeit über Flag `style.suggested:<stil>` im Stand (`flags`, schon gespeichert; keine Versionsänderung). Die Aktion `styleSuggested` setzt es. Ziel des Wechsels: root → admin, admin → user. Texte als eigene Schlüssel, neutral: Stil ist Vorliebe, keine Prüfung.

## Risks / Trade-offs

- Spieler:innen, die mitten im Export-Overlay gespeichert haben, sehen den Abschluss erneut. Akzeptiert.
- Version 5 kollidiert mit der Planung von Mission 2; dort ist auf v6 zu verschieben.
