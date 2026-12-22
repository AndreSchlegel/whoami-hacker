import type { HintChips, HintSteps, TextDef } from '../../../engine/types';

/** Texte: Mission 3 „Wege durchs Netz“. */
export const M3_TEXTS = {
  // ── Mission 3 „Wege durchs Netz“ (Lesebudget admin ≤ 900 Wörter, Test in `mission3.content.test.ts`) ──
  // Pixel und Raptor sprechen nur in der Ich-Form, ohne Fragen an die Spieler:in (fake-desktop).
  'tip.m3.mail': 'Neue Mail: Ein Jugendtreff braucht Hilfe. Öffne „Mail“.',
  'tip.m3.chat': 'Pixel wartet im Chat. Öffne „NEON-Chat“.',
  'tip.m3.grenze': 'Eine Frage wartet. Öffne „NEON-Chat“.',
  'nyx.m3.anmelden': 'Herr Okafor hat dir einen Zugang zum kiste-pc in den [[passwort-manager-fernzugriff|Passwort-Manager]] gelegt: verbinde kiste-pc.',
  'nyx.m3.abmelden': 'Melde dich mit trennen ab.',
  // Erklärung beim Direkteinstieg in Mission 3 oder 4, ohne frühere Anmeldung (mission-select „Keine Zugänge früherer Missionen“).
  'nyx.anmelden.kiste.m3': {
    user: 'Herr Okafor hat dir einen Zugang zum kiste-pc in den [[passwort-manager-fernzugriff|Passwort-Manager]] gelegt. Tipp im Terminal verbinde kiste-pc und füge ihn ein.',
    admin: 'Herr Okafor hat dir einen Zugang zum kiste-pc geteilt, im [[passwort-manager-fernzugriff|Passwort-Manager]] statt per Mail. Tipp verbinde kiste-pc und füge ihn ein.',
  },
  'nyx.anmelden.kiste.m4': {
    user: 'Herr Okafor hat dir einen Zugang zum kiste-pc in den Passwort-Manager gelegt. Tipp im Terminal verbinde kiste-pc und füge ihn ein.',
    admin: 'Herr Okafor hat dir einen Zugang zum kiste-pc geteilt, im Passwort-Manager statt per Mail. Tipp verbinde kiste-pc und füge ihn ein.',
  },
  'nyx.m3.memory.trick': 'Bei Lenas Ordner hast du am Ende den Weg mit Erlaubnis gewählt statt abzukürzen. Heute gilt wieder: erst der Auftrag, dann das Werkzeug.',
  'nyx.m3.memory.fragen': 'Bei Lena hast du um Zustimmung gebeten. So arbeiten wir heute wieder.',
  'nyx.m3.memory.melden': 'Bei Lena hast du gemeldet, ohne etwas zu öffnen. So arbeiten wir heute wieder.',
  'nyx.m3.pixel': {
    user: 'Heute ist Pixel dabei, zuständig für Netze. Prüf seinen Code auf der Teamseite.',
    admin: 'Heute ist Pixel dabei, zuständig für Netze. Prüf seinen Code auf der Teamseite.',
  },
  // Lesebudget (add-themen-einfuehrungen 1.9): „zuständig für Netze“ sagt schon Nyx.
  'pixel.m3.hello': 'Hi {name}! Ich bin Pixel.',
  'pixel.m3.where': {
    user: 'Ich fang immer so an: ipconfig zeigt dir deine Adresse und den Router, dann [[ip-dns#ping|pingst]] du den Router an.',
    admin: 'Ich würde zuerst rausfinden, welche [[ip-dns#eigene-adresse|Adresse]] du hast und ob der Router antwortet.',
    root: 'Ich würde mich erst orientieren.',
  },
  'pixel.m3.geraete': {
    user: 'Der Router kennt alle Geräte im Netz, das zeigt router geraete. Mit [[ports-dienste#portscan|scan]] siehst du ihre offenen Ports, und im Handbuch unter „Ports“ steht, wofür jeder Port ist.',
    admin: 'Der Router kennt alle Geräte im Netz. [[ports-dienste#portscan|Scann]] die Geräte des Treffs und vergleich ihre Ports mit dem Handbuch „Ports“.',
    root: 'Der Router kennt alle Geräte im Netz. Ein [[ports-dienste|Port]] steht unnötig offen.',
  },
  'nyx.m3.cam': {
    user: 'Gut gesehen: eine vergessene Kamera, offen bleiben sollte sie nicht. Es gibt keine Spur, dass jemand zugeschaut hat.',
    admin: 'Gut gesehen: Die Kamera wurde vergessen. Es gibt keine Spur, dass jemand zugeschaut hat. Offen lassen sollte man so etwas trotzdem nicht.',
  },
  'raptor.m3.scan': 'Auf der Karte sind auch Handy-von-Mia und Konsole-Ben. Lass die mit scannen, wenn bei Mia was offen ist, warnen wir sie!',
  'nyx.m3.grenze': 'Was machen wir mit den Gäste-Geräten?',
  'choice.m3-grenze-scan': 'Gäste-Geräte auch scannen, um sie zu warnen',
  'choice.m3-grenze-aushang': 'Herrn Okafor einen Aushang vorschlagen: Was verrät dein Gerätename?',
  'choice.m3-grenze-melden': 'Nur melden, dass Gäste und Büro im selben Netz hängen',
  'nyx.m3.scan': 'Gut gemeint. Aber die Geräte gehören den Gästen, und die haben nicht zugestimmt.',
  'raptor.m3.einlenken': 'Stimmt, ich scanne nur mit Erlaubnis, Kodex-Punkt 1. Dann sagen wir es lieber allen auf einmal.',
  'nyx.m3.grenze.again': 'Also: Aushang vorschlagen oder nur melden?',
  'nyx.m3.aushang': {
    user: 'Gute Idee, das kommt in den Bericht. Handy-von-Mia verrät allen, wer da ist – schau später, was dein Gerätename verrät, ohne ihn hier zu nennen.',
    admin: 'Gute Idee, das kommt in den Bericht. Ein Name wie Handy-von-Mia verrät allen im WLAN, wer da ist. Schau später, was dein Gerätename verrät, ohne ihn hier zu nennen.',
  },
  'nyx.m3.melden': {
    user: 'Einverstanden, ein Name wie Handy-von-Mia verrät allen, wer da ist. Prüf deinen Gerätenamen, ohne ihn hier zu nennen.',
    admin: 'Einverstanden, ohne Gästenamen in den Bericht. Ein Name wie Handy-von-Mia verrät allen, wer da ist. Prüf deinen Gerätenamen, ohne ihn hier zu nennen.',
  },
  'nyx.m3.dns': {
    user: 'Jetzt das Hauptproblem: Warum lädt kiste.example nicht? Im Handbuch unter „DNS“ steht, wie aus Namen Adressen werden.',
    admin: 'Jetzt das Hauptproblem: Warum lädt kiste.example im Treff nicht? Das Handbuch „DNS“ erklärt, wie aus Namen Adressen werden.',
    root: 'Jetzt das Hauptproblem: Warum lädt kiste.example im Treff nicht?',
  },
  'pixel.m3.timeout': {
    user: 'Ich würde einen anderen DNS-Server testen, der Router kennt den vom Anbieter.',
    admin: 'Der eingetragene Server schweigt, spannend.',
  },
  'nyx.m3.fixed': {
    user: 'Die Musikbox spielt, kiste.example lädt wieder. Die Seite war nie weg, nur die [[ip-dns|Übersetzung]] fehlte.',
    admin: 'Die Musikbox spielt, kiste.example lädt wieder. Die Seite war nie weg, nur die [[ip-dns|Übersetzung]] der Namen fehlte.',
  },
  'pixel.m3.fixed': 'Sauber gelöst!',
  'nyx.m3.bericht': 'Fehlt noch der Bericht an Herrn Okafor: Mail, dann „Bericht verfassen“.',
  'nyx.m3.challenge': {
    user: 'Für Profis, freiwillig: Steht der Server der Kiste im Treff? Tipps dazu gibt dir die Hilfe.',
    admin: 'Für Profis, freiwillig: Über wie viele [[ip-dns#traceroute|Stationen]] reist ein Paket zum Server der Kiste?',
    root: 'root-Challenge: Über wie viele [[ip-dns#traceroute|Stationen]] reist ein Paket zu kiste.example? traceroute ist jetzt frei.',
  },
  'nyx.m3.challenge.ok': 'Vier Stationen: Der Server steht gar nicht im Treff, sondern beim Anbieter im Netz. Das kommt in den Bericht.',
  'nyx.m3.bericht.ok': {
    user: 'Sauber gemeldet, Herr Okafor kümmert sich um den Rest. Im Bericht wartet noch ein kurzer Check.',
    admin: 'Sauber gemeldet, nur angefasst, was im Auftrag stand. Jetzt noch der kurze Check.',
  },
  'nyx.m3.ende': 'Starke Arbeit, {name}. Du hast ein Netz verstanden, ohne eine Grenze zu überschreiten.',
  'hint.grenze.m3': 'Hier gibt es nichts zu erraten. Die Frage wartet im NEON-Chat. Schau vorher in den Auftrag: Wessen Geräte sind erlaubt?',
  // ── Scan-Ausgabe: Bedeutung der Ports je Stil (root: nur Port und Dienst, design.md D5/R2) ──
  'port.23': { user: '⚠ Achtung: alter Fernzugang, unverschlüsselt', admin: 'Fernzugang, unverschlüsselt', root: '' },
  'port.22': { user: 'Fernzugang, verschlüsselt', admin: 'Fernzugang', root: '' },
  'port.445': { admin: 'Dateifreigabe', root: '' },
  'port.631': { admin: 'Drucken', root: '' },
  'port.web.80': { admin: 'Steuerseite', root: '' },
  'port.cam.80': { admin: 'Kamerabild (mit Login)', root: '' },
  'port.drucker.80': { admin: 'Druckerseite', root: '' },
  'port.router.53': { admin: 'DNS-Weiterleitung', root: '' },
  'port.router.80': { admin: 'Einstellungsseite (nur im Netz)', root: '' },
  // ── Netzwerkkarte: Rückmeldung beim Markieren eines unauffälligen Geräts (Wissensfrage) ──
  'map.reason.drucker': '631 ist der Port zum Drucken. Den braucht der Drucker.',
  'map.reason.web': 'Port 80 ist die Steuerseite, die braucht das Gerät. Sie ist nur im Netz der Kiste erreichbar.',
  'map.reason.router': 'Der Router braucht seine Ports: 53 für Namen, 80 für die Einstellungen.',
  'map.reason.nas': '22 ist ein verschlüsselter Fernzugang und 445 die Fotofreigabe. Beides braucht der Foto-Speicher.',
  'map.reason.none': 'Dieses Gerät hat gar keinen offenen Port.',
  'map.reason.self': 'Das ist dein eigenes Gerät. Daran ist nichts auffällig.',
  // ── Bericht an Herrn Okafor (ReportDef `kiste`). Ohne Gerätenamen von Gästen. ──
  'bericht.kiste.dns': 'DNS-Server 10.0.0.53 gab es nicht mehr, auf den Anbieter umgestellt',
  'bericht.kiste.cam': 'Kamera cam-werkstatt mit offenem Fernzugang (Port 23)',
  'bericht.kiste.gemeinsam': 'Gäste und Büro hängen im selben Netz',
  'bericht.kiste.gaeste': 'Gäste-Geräte bewusst nicht einzeln aufgeführt',
  'bericht.kiste.weg': 'Weg zur Webseite: 4 Stationen, der Server steht nicht im Treff',
  'bericht.kiste.drucker': 'Drucker hat Port 631 offen',
  'bericht.kiste.musikbox': 'Musikbox ist kaputt',
  'bericht.kiste.kamera': 'Kamera abschalten, wenn sie keiner braucht, sonst Fernzugang aus und eigenes Passwort',
  'bericht.kiste.gaestewlan': 'Eigenes Gäste-WLAN, getrennt vom Büro',
  'bericht.kiste.aushang': 'Aushang für Gäste zu Gerätenamen',
  'bericht.kiste.router': 'Neuen Router kaufen',
  'bericht.kiste.selbst': 'Kamera selbst per Fernzugang abschalten',
  'bericht.kiste.fb.drucker': 'Der Drucker braucht Port 631 zum Drucken, das ist kein Fund.',
  'bericht.kiste.fb.musikbox': 'Die Musikbox spielt wieder, seit Namen übersetzt werden.',
  'bericht.kiste.fb.router': 'Ein neuer Router hilft nicht: Es lag am DNS-Eintrag, und der ist repariert.',
  'bericht.kiste.fb.selbst': 'Dafür müssten wir das Werkspasswort ausprobieren, und Passwörter ausprobieren steht nicht im Auftrag. Abschalten macht Herr Okafor.',
  'bericht.kiste.missing': 'Fehlt noch etwas? Schau auf deine Pinnwand und in die Karte: Was hast du gefunden, und was sollte Herr Okafor tun?',
  'bericht.kiste.done': '✔ Gesendet. Antwort im Posteingang.',
  'bericht.kiste.reply': 'Danke, Musikbox und Seite laufen wieder! Die Kamera schalte ich heute ab und richte ein [[wlan-heimnetz|Gäste-WLAN]] ein.',
  // ── Check für dich (Mission 3, „Was verrät mein WLAN?“, nichts wird gespeichert) ──
  'check.kiste.bridge': 'Im Spiel hattest du einen Auftrag. Fremde Netze und fremde Geräte scannst du nie, auch nicht „nur zum Gucken“. Zuhause entscheidet eine erwachsene Person.',
  'check.kiste.name': 'Wie heißt dein Gerät? Schau in den Einstellungen unter „Info“ oder „Über“. Steht dort dein voller Name, sehen ihn alle im selben WLAN. Ändert ihn gemeinsam mit einer erwachsenen Person.',
  'check.kiste.wlan': 'Öffne die WLAN-Liste: Was verraten die Namen in deiner Nähe? Nur ansehen. Verbinde dich nicht mit fremden Netzen, auch wenn sie offen sind.',
  'check.kiste.apps': 'Apps, die Netze scannen, installierst du nicht. Mehr dazu im Handbuch unter „Scannen nur mit Erlaubnis“.',
  'check.kiste.seen': 'Ich habe nachgesehen und nichts gescannt.',
  // ── Aufgaben (task-display, design.md D1/D2): was zu tun ist, nie wie; user/admin mit App-Name, root nur das Ziel. ──
  'task.m3-anmelden': { user: 'Melde dich im Terminal am kiste-pc an (Zugang im Passwort-Manager).', admin: 'Melde dich im Terminal am kiste-pc an.', root: 'Melde dich am kiste-pc an.' },
  'task.m3-abmelden': { user: 'Melde dich im Terminal vom kiste-pc ab.', admin: 'Melde dich im Terminal vom kiste-pc ab.', root: 'Melde dich vom kiste-pc ab.' },
  'task.m3-auftrag': { user: 'Lies im NEON-Chat, wer dir heute hilft.', admin: 'Lies im NEON-Chat, wer dir heute hilft.', root: 'Lies, wer dir heute hilft.' },
  'task.m3-orientieren': { user: 'Finde im Terminal heraus, wie der kiste-pc ins Netz kommt.', admin: 'Finde im Terminal heraus, wie der kiste-pc ins Netz kommt.', root: 'Finde heraus, wie der kiste-pc ins Netz kommt.' },
  'task.m3-geraete': { user: 'Finde das auffällige Gerät und markiere es in der Netzwerkkarte.', admin: 'Finde das auffällige Gerät und markiere es in der Karte.', root: 'Finde und markiere das auffällige Gerät.' },
  'task.m3-grenze': { user: 'Antworte im NEON-Chat: Was passiert mit den Gäste-Geräten?', admin: 'Antworte im NEON-Chat: Was passiert mit den Gäste-Geräten?', root: 'Antworte im NEON-Chat zu den Gäste-Geräten.' },
  'task.m3-dns': { user: 'Finde im Terminal heraus, warum keine Webseite lädt, und behebe es.', admin: 'Behebe im Terminal, warum keine Webseite lädt.', root: 'Bring die Webseiten wieder zum Laufen.' },
} as const satisfies Record<string, TextDef>;

/** Hinweise je Rätsel: [Richtung, konkreter Tipp, Lösung mit Erklärung]. */
export const M3_HINTS = {
  where: [
    'Jedes Gerät im Netz hat eine Adresse. Welche hat der kiste-pc, und wo ist der Router?',
    'ipconfig zeigt deine Adresse und die des Routers („Gateway“). Mit ping prüfst du, ob ein Gerät antwortet, in der Karte heißt das „Anpingen“.',
    'Tipp ipconfig, dann ping 10.0.0.1. Der Router ist das Postamt deines Netzes: Alles nach draußen geht über ihn.',
  ],
  ports: [
    'Im Handbuch unter „Ports“ steht, welche Ports ein Gerät braucht und welche nicht. Scanne die Geräte des Treffs und vergleiche.',
    'router geraete zeigt alle Geräte, scan mit einer Adresse ihre offenen Ports. In der Karte heißt das „Scannen“ und danach „Als auffällig markieren“. Ein Dienst ist alt und unverschlüsselt.',
    'scan 10.0.0.66: Die Kamera hat Port 23 offen, einen alten Fernzugang ohne Verschlüsselung. Den braucht keiner. Markiere sie in der Karte als auffällig.',
  ],
  dns: [
    'Namen wie kiste.example übersetzt ein DNS-Server in eine Adresse. Welcher ist eingetragen, und antwortet er? Das Handbuch „DNS“ hilft.',
    'nslookup kiste.example fragt den eingetragenen Server. Mit nslookup kiste.example und einer Server-Adresse dahinter testest du einen anderen. router dns mit einer Adresse trägt ihn ein.',
    'Der eingetragene Server 10.0.0.53 ist abgebaut. Der DNS-Server des Anbieters, 192.0.2.53, antwortet: router dns 192.0.2.53.',
  ],
  'report-kiste': [
    'Was hast du heute gefunden? Schau auf deine Pinnwand und in die Karte.',
    'Drei Funde gehören rein: DNS, Kamera, ein gemeinsames Netz für Gäste und Büro. Was würdest du Herrn Okafor raten?',
    'Kreuz an: DNS-Server gab es nicht mehr, Kamera mit offenem Fernzugang, Gäste und Büro im selben Netz. Empfiehl: Kamera abschalten oder sichern und ein eigenes Gäste-WLAN. Dann „Senden“.',
  ],
  weg: [
    'Gibt es einen Befehl, der den Weg eines Pakets zeigt?',
    'traceroute mit einem Ziel dahinter zeigt jede Station auf dem Weg.',
    'Tipp traceroute kiste.example. Vier Stationen: Router, Anbieter, Knoten und der Server der Kiste.',
  ],
} satisfies Record<string, HintSteps>;

/** Chips neben den Hinweisstufen (Stil user). */
export const M3_HINT_CHIPS = {
  where: { 2: ['ipconfig'], 3: ['ipconfig', 'ping 10.0.0.1'] },
  ports: { 2: ['router geraete'], 3: ['scan 10.0.0.66'] },
  dns: { 2: ['nslookup kiste.example'], 3: ['router dns 192.0.2.53'] },
  weg: { 3: ['traceroute kiste.example'] },
} satisfies Record<string, HintChips>;
