# Lektorat: Lexikon-Begriffe (add-lexikon-verweise, Task 4.6)

Datum: 2026-12-13 · Lektorat: Sonnet-Subagent (nur lesend) · Gegenstand: die 16 Begriffe in `src/content/de/encyclopedia/*.ts`

## Geprüft

Lesbarkeit für 10-Jährige, technische Korrektheit, Gendern mit Doppelpunkt, Rechtsrahmen (§ 202a, § 202c StGB), Rechtschreibung und Zeichensetzung. Grenzen: 50–100 Wörter je Begriff, kein Satz über 20 Wörter, keine Spoiler-Token, keine Figuren, nur reservierte Beispieladressen.

Ergebnis der maschinellen Vorprüfung: alle Begriffe 68–87 Wörter, Grenzen eingehalten.

## Befunde und Umsetzung

| Begriff | Befund (Schweregrad) | Umgesetzt |
|---|---|---|
| ip-dns#traceroute | Erklärung der Lebensdauer (TTL) unklar (sollte) | ja: „nur 1 Station weit … ist sie null, wirft er das Paket weg“ |
| ip-dns#eigene-adresse | Aussage zur Router-Adresse ungenau (sollte); „das Netz“ unerklärt (kann) | ja, beides |
| ip-dns#ping | „blockt“ umgangssprachlich; Rechtsbezug fehlt (kann) | ja, beides |
| ports-dienste#portscan | § 202c zu pauschal (sollte); „Dienst“ unerklärt (kann) | ja, beides |
| wlan-heimnetz#router-verwaltung | § 202a: Einloggen/Raten statt „Öffnen“ (sollte); „Gastnetz“ (kann) | ja, beides |
| verschluesselung#entschluesseln | Kerckhoffs verdreht (sollte); „am Telefon“ als sicherer Weg fragwürdig (kann) | ja, beides |
| verschluesselung#haeufigkeitsanalyse | „H vorn“ mehrdeutig (sollte); „am öftesten“, „Geheimtext“ (kann) | ja |
| verschluesselung#caesar | Begriffsbruch Verschiebung/Verschlüsselung (kann) | ja |
| prozesse#prozesse-beenden | PID-Satz, „Pfad“ abstrakt (kann) | ja |
| terminal#hilfe | „Zusatzangaben“ (kann) | ja („Optionen eines Befehls“) |
| hashes-pruefsummen#pruefsumme-vergleichen | „echt“ überzogen (kann) | ja („unverändert“) |
| nslookup, ordner-ansehen, versteckte-dateien, suchen-verketten, autostart | ok | – |

## Gesamteinschätzung des Lektorats

Kurz, bildhaft und regelkonform. Die fachlichen Punkte (Kerckhoffs, TTL, § 202c, § 202a, Router-Adresse) sind die wichtigsten. Nach Umsetzung der „sollte“-Punkte ist der Bestand veröffentlichungsreif. Alle Punkte sind umgesetzt; die Inhaltstests (Wortzahl, Satzlänge, Spoiler, Adressen) bleiben grün.
