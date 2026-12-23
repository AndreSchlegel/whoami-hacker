# attention-highlight Specification

## Purpose

Lenkt den Blick auf neu aufgetauchte Elemente (Benachrichtigungen, Apps, Chat-Nachrichten, Handbuch-Einträge, Bedienungs-Tipps) mit einem einheitlichen, barrierefreien Rahmen, der nach dem Ansehen wieder verschwindet.

## Requirements

### Requirement: Einheitlicher Hervorhebungsrahmen
Das Spiel SHALL Elemente, die Aufmerksamkeit brauchen, mit einem einheitlichen Rahmen mit Neon-Glow hervorheben: Benachrichtigungen am Smartphone, das eine leuchtende App-Symbol nach der Vorrang-Regel, neue Chat-Nachrichten und neue Handbuch-Einträge. Ein Element MUST höchstens einen Hervorhebungsrahmen tragen, auch wenn zugleich ein Bedienungs-Tipp darauf zeigt.

#### Scenario: Neue App auf dem Desktop
- **WHEN** die Story die Pinnwand freischaltet und kein Tipp aktiv ist und keine Nachricht ungelesen ist
- **THEN** trägt das Pinnwand-Symbol die Markierung „Neu“
- **AND** es trägt den Hervorhebungsrahmen nur, wenn die aktuelle Aufgabe in der Pinnwand spielt

#### Scenario: Tipp und neue App am selben Element
- **WHEN** der Bedienungs-Tipp auf das Mail-Symbol zeigt und die Mail-App zugleich neu ist
- **THEN** zeigt das Mail-Symbol genau einen Rahmen

### Requirement: Erste Benachrichtigung fällt auf
Die erste Benachrichtigung am Smartphone im Prolog SHALL den Hervorhebungsrahmen tragen und das erste Tastatur-Ziel sein, damit sie ohne Vorwissen gefunden wird.

#### Scenario: Prolog beginnt
- **WHEN** eine Spieler:in nach der Stilauswahl den Prolog beginnt
- **THEN** trägt die erste Benachrichtigung den Hervorhebungsrahmen
- **AND** der Tastaturfokus liegt auf ihr

### Requirement: Kein Dauerblinken
Die Animation des Rahmens MUST nach höchstens drei Pulsen enden und in einen ruhigen Rahmen übergehen. Jeder Puls MUST mindestens 1 Sekunde dauern (unter 3 Hz). Erhält das Element den Fokus oder den Mauszeiger, MUST die Animation sofort enden. Der ruhige Rahmen SHALL bleiben, bis das Element angesehen wurde.

#### Scenario: Animation endet von selbst
- **WHEN** eine neue App erscheint und die Spieler:in nichts tut
- **THEN** pulsiert der Rahmen höchstens dreimal und bleibt danach ruhig sichtbar

#### Scenario: Pulsdauer prüfbar
- **WHEN** der automatische Test die Stilregeln der Hervorhebung ausliest
- **THEN** ist die Pulsdauer mindestens 1 s, die Wiederholungszahl höchstens 3 und nirgends `infinite`

#### Scenario: Fokus beendet die Animation
- **WHEN** die Spieler:in mit Tab auf eine pulsierende Benachrichtigung wechselt
- **THEN** endet die Animation sofort, und der ruhige Rahmen bleibt

### Requirement: Hervorhebung endet nach dem Ansehen
Die Hervorhebung SHALL enden, sobald das Element angesehen wurde: eine App beim ersten Öffnen, eine Benachrichtigung beim Öffnen, eine Chat-Nachricht, sobald sie gelesen ist (siehe „Gelesen-Zustand von Chat-Nachrichten“), und ein Handbuch-Eintrag beim ersten Öffnen.

#### Scenario: App geöffnet
- **WHEN** die Spieler:in die neue Pinnwand zum ersten Mal öffnet
- **THEN** verschwinden Rahmen und „Neu“-Markierung am Pinnwand-Symbol

#### Scenario: Neue Chat-Nachrichten gelesen
- **WHEN** Nyx zwei neue Nachrichten schickt und die Spieler:in den Chat öffnet, sodass beide zu sehen sind
- **THEN** pulsieren die beiden Nachrichten höchstens dreimal, danach verschwindet ihr Rahmen, und beim nächsten Öffnen tragen sie keinen Rahmen mehr

### Requirement: Ruhige Darstellung ohne Effekte
Sind Effekte abgeschaltet oder ist im System „Bewegung reduzieren“ aktiv, MUST der Rahmen ohne Animation und ohne pulsierenden Glow als statischer Rahmen erscheinen.

#### Scenario: Effekte aus
- **WHEN** Effekte in den Einstellungen deaktiviert sind und eine neue App erscheint
- **THEN** zeigt das Symbol einen statischen Rahmen ohne Bewegung

#### Scenario: Bewegung reduzieren
- **WHEN** im Betriebssystem „Bewegung reduzieren“ aktiv ist
- **THEN** erscheint jede Hervorhebung als statischer Rahmen, auch wenn Effekte eingeschaltet sind

### Requirement: Kontrast und nicht nur Farbe
Der Rahmen MUST gegen jeden Hintergrund, auf dem er erscheint, ein Kontrastverhältnis von mindestens 3:1 erreichen (WCAG-AA, Nicht-Text-Kontrast). Neue Apps und Handbuch-Einträge MUST zusätzlich die Textmarkierung „Neu“ tragen.

#### Scenario: Rahmen auf dem Desktop
- **WHEN** ein neues Symbol auf dem Desktop-Hintergrund hervorgehoben wird
- **THEN** hat die Rahmenfarbe gegen diesen Hintergrund mindestens das Kontrastverhältnis 3:1

### Requirement: Ansage für Screenreader
Neu aufgetauchte Elemente SHALL einmal über die bestehenden höflichen Live-Regionen angesagt werden, etwa „Neue Nachricht von Nyx“ oder „Neue App: Pinnwand“. Ihr zugänglicher Name MUST den Zusatz „neu“ tragen, solange die Hervorhebung besteht. Eine Ansage MUST NOT wiederholt werden, solange sich nichts Neues ergibt.

#### Scenario: Neue App mit Screenreader
- **WHEN** die Story die Pinnwand freischaltet
- **THEN** sagt die Live-Region einmal „Neue App: Pinnwand“ an
- **AND** der zugängliche Name des Symbols enthält „neu“

### Requirement: Genau ein Ziel je Tipp
Jeder Bedienungs-Tipp SHALL genau ein Ziel hervorheben. Schaltet ein Beat mehrere Apps zugleich frei, MUST nur das Ziel des Tipps leuchten, und die übrigen neuen Apps tragen nur die Markierung „Neu“. Öffnet die Spieler:in das Ziel oder holt sie sein Fenster nach vorn, MUST der Tipp enden. Zeigt der Tipp auf den NEON-Chat, endet er auch, sobald die Spieler:in die wartende Nachricht im Chat sieht.

#### Scenario: Auftrag in Mission 4
- **WHEN** die Spieler:in den Auftrag von Mission 4 annimmt und dabei Kryptolabor und Chat neu sind
- **THEN** leuchtet nur das Chat-Symbol als Ziel des Tipps, und das Kryptolabor trägt nur „Neu“

#### Scenario: Tipp endet
- **WHEN** die Spieler:in den Chat öffnet
- **THEN** verschwindet der Tipp, und das Leuchten geht nach der Vorrang-Regel weiter

#### Scenario: Chat schon offen
- **WHEN** ein Tipp auf den Chat zeigt, während das Chat-Fenster offen ist, und die Spieler:in das Fenster nach vorn holt
- **THEN** endet der Tipp

### Requirement: Höchstens ein leuchtendes App-Symbol
Auf Desktop und Smartphone MUST zu jeder Zeit höchstens ein App-Symbol leuchten. Welches, SHALL in dieser Reihenfolge gelten: (1) das Ziel des aktiven Tipps; (2) sonst NEON-Chat bzw. die Nachrichten-App mit ungelesenen Nachrichten, danach Mail mit ungelesenen Mails; (3) sonst die neue, noch nie geöffnete App, in der die aktuelle Aufgabe spielt; (4) sonst keines.

#### Scenario: Mehrere neue Apps ohne Tipp
- **WHEN** Browser, Pinnwand und Dateien neu sind, kein Tipp aktiv ist und keine Nachricht ungelesen ist
- **THEN** leuchtet höchstens eines der drei Symbole, und alle drei tragen „Neu“

#### Scenario: Nachricht vor neuer App
- **WHEN** in Mission 4 das Kryptolabor neu ist und Kiwi im Chat eine ungelesene Nachricht geschickt hat
- **THEN** leuchtet das Chat-Symbol
- **AND** nach dem Lesen leuchtet das Kryptolabor, weil die Aufgabe dort spielt

### Requirement: Bedeutung der Reize
Jeder Reiz SHALL genau eine Bedeutung haben: Glow-Rahmen heißt „hier geht es weiter“; Tipp-Karte erklärt die Bedienung und zeigt auf genau ein Ziel; „Neu“ heißt „noch nie geöffnet“; die Zahl nennt ungelesene Nachrichten; der Erfolgs-Effekt feiert einen gelungenen Hack. Andere Muster für diese Zwecke MUST NOT verwendet werden.

#### Scenario: Kein Briefsymbol mehr
- **WHEN** Nyx eine Nachricht schickt und der Chat geschlossen ist
- **THEN** trägt das Chat-Symbol die Zahl der ungelesenen Nachrichten und kein „✉“

### Requirement: Zahl ungelesener Nachrichten
NEON-Chat und Mail auf dem Desktop sowie die Nachrichten-Apps am Smartphone SHALL die Zahl ungelesener Nachrichten bzw. Mails am Symbol zeigen, ab 10 als „9+“. Die Zahl MUST genau dem Gelesen-Zustand entsprechen, der auch das Leuchten im Chat steuert; eine Mail gilt als gelesen, sobald sie angezeigt wurde. Ohne Ungelesenes MUST keine Zahl erscheinen, auch keine „0“.

#### Scenario: Zwei Nachrichten von Nyx
- **WHEN** Nyx zwei Nachrichten schickt, während der Chat geschlossen ist
- **THEN** zeigt das Chat-Symbol „2“
- **AND** sobald beide Nachrichten im geöffneten Chat zu sehen waren, verschwindet die Zahl

#### Scenario: Neue Mail
- **WHEN** in Mission 4 die Frage von Herrn Okafor als Mail ankommt
- **THEN** zeigt das Mail-Symbol „1“, bis die Mail angezeigt wurde

### Requirement: Zahl informiert, ohne zu drängen
Die Zahl MUST ruhig gestaltet sein: keine rote Farbe, kein Pulsieren der Zahl, kein Ton. Sie MUST mindestens 4,5:1 Kontrast zu ihrem Hintergrund haben. Der zugängliche Name des Symbols MUST die Zahl in Worten nennen, etwa „NEON-Chat, 2 ungelesene Nachrichten“.

#### Scenario: Zahl mit Screenreader
- **WHEN** der Chat drei ungelesene Nachrichten hat
- **THEN** lautet der zugängliche Name des Symbols „NEON-Chat, 3 ungelesene Nachrichten“

#### Scenario: Keine Warnfarbe
- **WHEN** der automatische Test die Stilregeln der Zahl ausliest
- **THEN** nutzt sie weder die Fehler- noch die Warnfarbe und hat keine Animation

### Requirement: Hervorhebung nach dem Neuladen
Nach dem Neuladen oder dem Laden eines Export-Codes SHALL dieselbe Vorrang-Regel aus dem Spielstand gelten: aktiver Tipp, gespeicherte Zahl ungelesener Nachrichten, gespeicherte neue Apps. Das leuchtende Ziel SHALL dabei erneut höchstens dreimal pulsieren, weil es nur ein Ziel gibt und es nach einer Pause wiedergefunden werden soll. Nachrichten, die vor dem Laden schon gelesen waren, MUST NOT wieder als ungelesen zählen.

#### Scenario: Neuladen nach dem Auftrag
- **WHEN** die Spieler:in in Mission 2 den Auftrag angenommen, den Chat aber nicht geöffnet hat und die Seite neu lädt
- **THEN** zeigt das Chat-Symbol dieselbe Zahl wie vorher und leuchtet als einziges Symbol

### Requirement: Tipp an jeder Wahl im Chat
Geht die Geschichte nur im NEON-Chat weiter, weil dort eine Wahl wartet oder nach der Auftragsannahme die Arbeit beginnt, SHALL ein Bedienungs-Tipp auf den Chat zeigen. Das gilt für die Grenzen in Mission 2, 3 und 4 und für die Auftragsannahme in Mission 2, 3 und 4.

#### Scenario: Grenze in Mission 2
- **WHEN** die Spieler:in in Mission 2 die versteckten Dateien gelesen hat und das Terminal vorn ist
- **THEN** zeigt ein Tipp auf das Chat-Symbol mit einem Satz, dass im Chat eine Frage wartet

#### Scenario: Grenze in Mission 3
- **WHEN** die Spieler:in in Mission 3 das auffällige Gerät markiert hat
- **THEN** zeigt ein Tipp auf das Chat-Symbol

### Requirement: Erfolgs-Effekt begrenzt
Jede leuchtende Hack-Meldung im Terminal und im Kryptolabor (etwa „NAMEN WERDEN ÜBERSETZT“ oder „ENTSCHLÜSSELT“) MUST nach höchstens drei Pulsen enden, jeder Puls mindestens 0,5 s. Mit Effekte aus oder „Bewegung reduzieren“ MUST sie ohne Bewegung erscheinen.

#### Scenario: Hack-Meldung im Terminal
- **WHEN** der automatische Test die Stilregeln der Hack-Meldungen ausliest
- **THEN** hat keine eine Animation mit `infinite`

### Requirement: Gelesen-Zustand von Chat-Nachrichten
Eine Chat-Nachricht SHALL als gelesen gelten, sobald sie vollständig angezeigt im sichtbaren Bereich der Unterhaltung stand, während das Chat-Fenster vorn ist bzw. die Unterhaltung am Smartphone offen ist. Kommt eine Nachricht, während das Chat-Fenster hinter einem anderen liegt oder weggescrollt ist, MUST sie ungelesen bleiben. Der Zustand MUST gespeichert werden.

#### Scenario: Chat liegt hinten
- **WHEN** das Chat-Fenster offen ist, das Terminal davor liegt und Nyx eine Nachricht schickt
- **THEN** zählt die Nachricht als ungelesen, das Chat-Symbol zeigt „1“ und leuchtet nach der Vorrang-Regel

#### Scenario: Chat liegt vorn
- **WHEN** das Chat-Fenster vorn ist und Nyx eine Nachricht schickt, die nach dem Tippen sichtbar erscheint
- **THEN** gilt sie sofort als gelesen, und am Chat-Symbol erscheint keine Zahl

### Requirement: Im Chat leuchtet nur wirklich Neues
In einer Unterhaltung SHALL nur eine Nachricht leuchten, die in diesem Moment vom ungelesenen in den gelesenen Zustand wechselt. Ihr Rahmen MUST nach höchstens drei Pulsen ganz verschwinden. Gelesene Nachrichten MUST NOT erneut leuchten, auch nicht nach dem Neuladen oder erneuten Öffnen.

#### Scenario: Chat bleibt lange offen
- **WHEN** das Chat-Fenster die ganze Mission vorn bleibt und nacheinander zehn Nachrichten kommen
- **THEN** leuchtet jede nur kurz beim Erscheinen, und zu keinem Zeitpunkt tragen ältere Nachrichten noch einen Rahmen

#### Scenario: Effekte aus
- **WHEN** Effekte aus sind und zwei ungelesene Nachrichten sichtbar werden
- **THEN** tragen sie einen statischen Rahmen und den Zusatz „neu“ für Screenreader, bis die Spieler:in die Unterhaltung verlässt oder eine weitere Nachricht kommt

### Requirement: Symbol-Schein ist keine Hervorhebung
Der ruhende Neon-Schein der App-Symbole MUST sich klar vom Hervorhebungsrahmen unterscheiden: Er liegt nur an den Linien des Symbols, hat keinen Rahmen um die Kachel und bewegt sich nie. Trägt ein Symbol den Hervorhebungsrahmen, MUST sein Schein unverändert bleiben. Die Bedeutung „hier geht es weiter“ SHALL allein am Hervorhebungsrahmen und an der Markierung „Neu“ hängen.

#### Scenario: Desktop ohne Neues
- **WHEN** auf dem Desktop keine App neu ist und kein Tipp aktiv ist
- **THEN** trägt kein Symbol einen Rahmen, und alle Symbole zeigen nur ihren ruhenden Linien-Schein

#### Scenario: Vorrang-Regel unverändert
- **WHEN** mehrere Apps neu sind und alle Symbole ihren ruhenden Schein zeigen
- **THEN** trägt weiterhin höchstens ein Symbol den Hervorhebungsrahmen, denn der Schein zählt nicht als Leuchten

#### Scenario: Hervorgehobenes Symbol
- **WHEN** das Chat-Symbol als Ziel eines Tipps hervorgehoben ist
- **THEN** pulsiert nur der Rahmen um die Kachel, und der Schein des Symbols selbst bleibt wie bei allen anderen Symbolen
