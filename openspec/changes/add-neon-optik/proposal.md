# Proposal: Einheitliche Neon-Optik für Symbole und Notebook-Rahmen

## Why

Beim eigenen Testen fällt auf: Die App-Symbole sind ein Mix aus bunten Emoji und Zeichen (✉ 📖 🌐 ◆ 📌 🔧 📝 >_ 🗂 🖧 🔐). Sie sehen je nach Betriebssystem anders aus und passen nicht zum Neon-Look. Fenstertitel und Taskleiste zeigen nur Text, sodass man offene Fenster nicht auf einen Blick der App zuordnen kann. Der Notebook-Rahmen liegt fast bündig am Browserrand und wird deshalb kaum als Notebook erkannt. Jetzt, wo das MVP komplett ist, lohnt sich ein einheitlicher Feinschliff. Er soll nach dem Change `add-orientierung-und-hinweise` kommen, weil dieser die Taskleiste neu ordnet.

## What Changes

- **Eigener Symbolsatz:** schlichte Linien-Symbole als Inline-SVG mit `currentColor`, im Repo gezeichnet. Es gibt keine neue Abhängigkeit, kein CDN und keine Web-Font, und die CSP bleibt unverändert. Ein Symbol je App-ID, auch für den Passwort-Manager aus `add-anmeldung-fremde-geraete`. Ein Symbol liegt bereit, falls ein eigenes Lexikon kommt. Dazu die UI-Symbole der Taskleiste aus dem Orientierungs-Change (Hilfe, eigenes Notebook, fremdes Gerät) und für den Knopf „Bericht verfassen“, weil die App „Bericht“ dort in die Mail-App wandert.
- **Neon-Stil:** fünf Farbgruppen aus Theme-Tokens (Kommunikation, Web, Wissen, Werkzeuge, Sicherheit) und ein ruhiger, nicht animierter Glow nur an den Linien des Symbols. Er ist klar vom Hervorhebungsrahmen (`attn`/`tip-target`) abgegrenzt. Mit „Effekte aus“ entfällt der Glow, bei `forced-colors` gelten die Systemfarben.
- **`AppIcon`-Komponente** an vier Stellen: auf dem Desktop, im Fenstertitel (`aria-hidden`), in den Fensterknöpfen der Taskleiste (`aria-hidden`) und auf dem Smartphone im Prolog. „Neu“ und die Ungelesen-Zahl bleiben unverändert funktionsfähig.
- **Notebook-Rahmen:** ein sichtbarer Außenabstand zum Browserrand, der mit der Bildschirmgröße wächst, eine etwas breitere Einfassung, eine kräftigere Unterseite und eine Gehäusekante mit mindestens 3:1. Die schmale Variante bei knappem Platz und „Sehr groß“ bleibt erhalten und bekommt einen kleinen Abstand. Die Platzgarantie bei 1024 × 768 (94 % × 90 %) gilt unverändert.
- Emoji-Felder `icon` in `DESKTOP_APPS` und `PHONE_APPS` entfallen.
- Kein neues Speicherfeld, keine neue Einstellung, keine Änderung am Spielstand.

## Capabilities

### New Capabilities
- `app-icons`: einheitlicher Symbolsatz der Spielwelt. Abdeckung aller App-IDs, Neon-Stil und Farbgruppen, ruhiger Glow, Einsatzorte (Desktop, Fenstertitel, Taskleiste, Smartphone), Barrierefreiheit (`aria-hidden`, Kontrast, `forced-colors`) und nur eigene Mittel ohne externe Quellen.

### Modified Capabilities
- `fake-desktop`: „Notebook-Rahmen“ nennt den Abstand zum Browserrand. „Platz bei kleinen Bildschirmen und großer Schrift“ rechnet den Außenabstand ein und legt die schmale Variante mit höchstens 4 px fest. Neu ist „Notebook als Gerät erkennbar“ mit Mindestabstand, Gehäusekante ≥ 3:1 und ohne Leuchten.
- `attention-highlight`: neue Anforderung, dass der ruhende Symbol-Glow nie wie eine Hervorhebung aussieht (kein Rahmen, kein Puls, nur Linien-Glow).

## Impact

- **Code:** neu `src/ui/AppIcon.tsx` und `src/ui/icons.ts` (Pfaddaten, Farbgruppen). Geändert werden `src/ui/Desktop.tsx` (Desktop-Symbole, `Window`-Titel, Taskleisten-Knöpfe), `src/ui/Phone.tsx`, `src/ui/styles.css` (Symbole, Glow, Rahmen), `src/ui/theme.ts` (zwei neue Tokens `sky` und `violet`, Kontrastpaare) und gegebenenfalls `src/ui/NotebookFrame.tsx` (nur Klassen).
- **Tests:** `theme.test.ts`, `notebook.test.tsx` (Rahmenmaße werden bewusst umgestellt), `ui.test.tsx`/`keyboard.test.tsx` (zugängliche Namen) und ein neuer `icons.test.tsx`.
- **Abhängigkeiten:** keine neuen. `package.json` behält nur `react` und `react-dom` als Laufzeitabhängigkeiten.
- **Bündelgröße:** etwa 3–4 KB unkomprimiert für etwa 20 Symbole.
- **Lizenz:** eigene Zeichnungen, also keine Namensnennung nötig (siehe design.md D1).
- **Reihenfolge:** Umsetzung **nach** `add-orientierung-und-hinweise`, wegen Taskleisten-Layout, `.taskbar-item`, Zahl-Badge, `--c-remote` und `.window.remote`. Unabhängig davon, ob `add-anmeldung-fremde-geraete` vorher oder nachher kommt, weil das Symbol `pwmanager` vorbereitet ist. Die Berührungspunkte stehen in design.md D9.
