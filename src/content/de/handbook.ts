import { KODEX_NUMBERED } from './kodex';
import { BILDER_REGEL, HILFE_ZEILE } from './schutz';
import type { HeadPictureId } from './headPictures';
import type { VideoId } from './videos';

/** Nachschlage-Tabelle eines Eintrags; die erste Spalte benennt die Zeile. */
export interface HandbookTable {
  head: string[];
  rows: string[][];
}

export interface HandbookEntry {
  id: string;
  title: string;
  /** Kernsatz. */
  core: string;
  /** Kopfbild unter dem Kernsatz; bewusst keins bei Schutzthemen („Fake-Kontakte“, „Mobbing“, „Vertrauen“). */
  picture?: HeadPictureId;
  /** Kurzerklärung, höchstens fünf Sätze. */
  short: string;
  /** Tabelle unter der Kurzerklärung. */
  table?: HandbookTable;
  /** Vertiefung (aufklappbar); leer, wenn der Eintrag keine hat („Wenn jemand dein Vertrauen ausnutzt“). */
  deep: string;
  /** Abschnitt „Im echten Leben“, falls die eigene Sicherheit betroffen ist. */
  realLife?: string[];
  /** Passender Lexikon-Artikel oder Begriff (`artikel` oder `artikel#begriff`), zeigt „Mehr dazu im Lexikon“. */
  encyclopedia?: string;
  /** Erklärvideo zum Eintrag (explainer-videos), zeigt „Video ansehen (Dauer)“ unter der Kurzerklärung. */
  video?: VideoId;
}

export const HANDBOOK: HandbookEntry[] = [
  {
    id: 'kodex',
    encyclopedia: 'ethik-recht',
    title: 'Der NEON-Kodex',
    picture: 'erlaubnis',
    core: 'Wir hacken nur mit Erlaubnis.',
    short:
      'Hacken heißt, Technik so gut zu verstehen, dass man ihre Schwächen findet. White-Hat-Hacker:innen (die Guten mit Erlaubnis) tun das, um Menschen zu schützen. Sie arbeiten nur mit Erlaubnis und melden, was sie finden. Erlauben kann nur, wem das Konto oder System gehört – vorher, ausdrücklich und mit Grenzen. Ohne Erlaubnis in fremde Konten oder Systeme einzudringen, ist verboten.',
    deep:
      `Die fünf Regeln von NEON:\n${KODEX_NUMBERED}\n\n` +
      'In Deutschland ist es nach § 202a des Strafgesetzbuchs strafbar, sich ohne Berechtigung Zugang zu geschützten Daten zu verschaffen. Viele Firmen laden Hacker:innen aber ausdrücklich ein, Lücken zu suchen – in sogenannten Bug-Bounty-Programmen. Wer dort eine Lücke meldet, bekommt oft sogar eine Belohnung.',
  },
  {
    id: 'fake-kontakte',
    encyclopedia: 'phishing-social-engineering',
    title: 'Fake-Kontakte erkennen',
    core: 'Prüf, wer dir schreibt – über einen zweiten, unabhängigen Weg.',
    short:
      'Im Netz kann sich jede:r als jemand anderes ausgeben. Manche fragen nach privaten Daten oder machen Zeitdruck, andere sind lange freundlich. Das gemeinsame Warnzeichen: Du sollst etwas geheim halten. Prüf Behauptungen an einer Quelle, die die Person nicht selbst kontrolliert. Auch Webseiten und Codes lassen sich fälschen: Bei Fremden aus dem Netz frag immer eine erwachsene Person.',
    deep:
      'Wenn jemand vorgibt, eine andere Person zu sein, nennt man das Social Engineering: Statt Technik wird der Mensch „gehackt“. Angreifer:innen nutzen Gefühle wie Angst („Du fliegst raus!“), Neugier oder Hilfsbereitschaft. Die beste Verteidigung: kurz innehalten, nachprüfen und im Zweifel nichts schicken.',
    realLife: [
      'Schick Unbekannten keine privaten Daten wie Adresse, Schule, Telefonnummer oder Fotos.',
      'Lass dich nicht unter Druck setzen. Auch wer lange nett ist, kann dich ausnutzen wollen. Nett sein ist kein Warnzeichen, Geheimhaltung schon.',
      'Wenn dir etwas komisch vorkommt: Sprich mit einer erwachsenen Person, der du vertraust.',
      'Will jemand, dass du etwas vor deinen Eltern geheim hältst? Das ist ein Warnzeichen – erzähl es einer erwachsenen Person.',
      'Antworte nicht mehr und zeig es einer erwachsenen Person. Dann könnt ihr zusammen Texte sichern und Hilfe holen. Löscht den Chat nicht und meldet das Konto erst danach. Blockieren ist nie falsch, wenn du es sofort brauchst.',
      BILDER_REGEL,
      HILFE_ZEILE,
    ],
  },
  {
    id: 'passwoerter',
    encyclopedia: 'passwoerter',
    title: 'Passwörter',
    picture: 'passphrase',
    core: 'Lang und zufällig schlägt kurz und kompliziert.',
    short:
      'Passwörter aus persönlichen Dingen wie Haustiername oder Geburtsjahr lassen sich leicht erraten. Jedes zusätzliche Zeichen vervielfacht die Möglichkeiten, die Angreifer:innen durchprobieren müssen. Eine Passphrase aus vier zufälligen Wörtern ist lang, leicht zu merken und online kaum zu erraten.',
    deep:
      'Angreifer:innen probieren selten wahllos. Sie beginnen mit häufigen Passwörtern (123456, passwort) und mit Infos über die Person. Rechnung im Spiel: Bei 1.000 Versuchen pro Sekunde auf einer Login-Seite dauert eine 4-stellige PIN 10 Sekunden, „Name + Jahr“ etwa 17 Minuten, 4 zufällige Wörter aus einer Liste mit 2.000 Wörtern dagegen rund 500 Jahre. Stiehlt jemand die gespeicherten Fingerabdrücke der Passwörter (Hashes), geht Raten ohne Login-Seite viel schneller, oft Milliarden Mal pro Sekunde. Dann reichen vier Wörter aus einer kleinen Liste nicht. Wichtig: Die Wörter müssen wirklich zufällig sein, nicht ein bekannter Satz.',
    realLife: [
      'Gib dein echtes Passwort nie in Spiele oder Webseiten ein, die angeblich prüfen, ob es sicher ist.',
      'Nutze für jedes Konto ein anderes Passwort.',
      'Nimm für wichtige Konten sechs zufällige Wörter aus einer großen Liste und schalte 2FA ein, die Anmeldung mit einem zweiten Schritt.',
      'Ein Passwort-Manager kann sich Passwörter für dich merken – frag deine Eltern oder eine andere erwachsene Person danach.',
    ],
  },
  {
    // Passwort-Manager (Entscheidung A2): am Ende von Mission 1 eingerichtet; geteilte Zugänge ab Mission 2.
    id: 'passwort-manager',
    encyclopedia: 'passwort-manager-fernzugriff',
    title: 'Passwort-Manager und geteilte Zugänge',
    picture: 'tresor',
    core: 'Zugänge werden eingefügt, nie abgetippt und nie im Chat verschickt.',
    short:
      'Ein Passwort-Manager merkt sich für jedes Konto ein eigenes, starkes Passwort. Wer dir einen Zugang erlaubt, teilt ihn dort mit dir, nicht per Mail. Mit verbinde und dem Gerätenamen meldest du dich an, den Zugang fügst du mit „Anmelden“ ein. Mit trennen meldest du dich wieder ab. Ohne geteilten Zugang meldest du dich nirgends an.',
    deep:
      'Einen geteilten Zugang benutzt du, ohne das Passwort zu sehen. Die Besitzerin oder der Besitzer beendet die Freigabe, wenn der Auftrag fertig ist. Wer mit einem erratenen Passwort in ein fremdes Konto kommt, macht sich strafbar ([[ethik-recht|Eindringen ohne Erlaubnis]], § 202a StGB). Probier es gar nicht erst.',
    realLife: [
      'Richte einen Passwort-Manager zusammen mit einer erwachsenen Person ein: ein langes Hauptpasswort nur dafür, und schalte Zwei-Faktor ein.',
      'Schick Passwörter nie per Mail oder Chat.',
      'Will jemand am Telefon auf deinen Computer zugreifen? Leg auf und sag einer erwachsenen Person Bescheid.',
    ],
  },
  {
    id: 'osint',
    encyclopedia: 'osint',
    title: 'OSINT – Infos aus offenen Quellen',
    picture: 'schnipsel',
    core: 'Was öffentlich ist, kann jede:r lesen und kombinieren.',
    short:
      'OSINT steht für „Open Source Intelligence“: Informationen aus offenen Quellen wie Profilen, Posts oder Webseiten. Einzelne Infos wirken harmlos, zusammen verraten sie viel. So lassen sich zum Beispiel [[passwoerter|Passwörter]] erraten, die aus persönlichen Infos bestehen.',
    deep:
      'Journalist:innen und Sicherheitsforscher:innen nutzen OSINT, um Dinge aufzudecken. Angreifer:innen nutzen dieselben Methoden, um Passwörter zu erraten oder Menschen zu täuschen. Deshalb gilt: Je weniger Privates öffentlich ist, desto schwerer wird es für sie.',
    realLife: [
      'Schau dir deine eigenen Profile mal mit fremden Augen an: Was verraten sie?',
      'Stell Profile auf „privat“, wenn möglich.',
      'Benutze nichts, was in deinen Posts steht, als Passwort.',
    ],
  },

  // ── Terminal (add-themen-einfuehrungen, design.md D7): frei ab `m12-whoami`, in den Startprofilen von Mission 2–4 ──
  {
    id: 'terminal',
    encyclopedia: 'terminal',
    video: 'terminal',
    title: 'Terminal',
    picture: 'befehl',
    core: 'Im Terminal sagst du dem Computer mit kurzen Befehlen, was er tun soll.',
    // Optionen nur als Form, ohne Beispiel (D5): Die Option für versteckte Dateien bleibt das Aha in Mission 2.
    short:
      'Du tippst einen Befehl und drückst Enter, dann antwortet der Computer mit Text. help zeigt alle deine Befehle, help mit einem Befehlsnamen wie help whoami erklärt einen genauer. Viele Befehle kennen Optionen: ein Leerzeichen, ein Minus und ein Buchstabe nach dem Befehl. Tab ergänzt angefangene Namen, und die Pfeiltaste nach oben holt deinen letzten Befehl zurück. Mit lexikon oder kurz man und einem Begriff schlägst du nach, zum Beispiel lexikon terminal.',
    deep:
      'Vor deiner Eingabe steht der Prompt, zum Beispiel name@neon:~$. Er zeigt, wer du bist, auf welchem Rechner du arbeitest und in welchem Ordner du gerade bist. Ein unbekannter Befehl macht nichts kaputt: Der Computer sagt nur, dass er ihn nicht kennt. Ein bekannter Befehl tut aber genau, was dasteht. Lies deshalb vor dem Enter noch einmal nach, was du getippt hast.',
    realLife: ['Kopier nie Befehle von Fremden in ein echtes Terminal.', 'Willst du es ausprobieren? Frag eine erwachsene Person.'],
  },

  // ── Mission 2 ──
  {
    id: 'dateien-pfade',
    encyclopedia: 'dateien-ordner',
    video: 'dateien',
    title: 'Dateien & Pfade',
    picture: 'pfad',
    core: 'Dateien liegen in Ordnern, und ein Pfad beschreibt den Weg dorthin.',
    short:
      'Ordner können weitere Ordner enthalten, so entsteht ein Baum. Ein Pfad wie /home/ag/Dokumente nennt jeden Ordner auf dem Weg, getrennt durch /. Mit pwd siehst du, wo du bist, mit [[dateien-ordner#ordner-ansehen|ls]], was im Ordner liegt, mit cd wechselst du hinein und mit cat liest du eine Datei. Die Abkürzung ~ steht für den eigenen Home-Ordner, .. für eine Ebene höher, und die App „Dateien“ zeigt dasselbe als Bild.',
    deep:
      'Absolute Pfade beginnen mit / und gelten von überall. Relative Pfade gehen vom Ordner aus, in dem du gerade bist. Mit der Tab-Taste vervollständigt das [[terminal|Terminal]] Namen, deshalb tippen Profis selten einen Namen ganz aus.\n\nSo merkst du dir die Befehle, sie sind Abkürzungen aus dem Englischen:\n• pwd: „print working directory“, zeig den Ordner, in dem ich arbeite\n• ls: „list“, auflisten\n• cd: „change directory“, Ordner wechseln\n• cat: „concatenate“, aneinanderhängen, denn cat kann mehrere Dateien hintereinander zeigen',
  },
  {
    id: 'versteckte-dateien',
    encyclopedia: 'dateien-ordner',
    title: 'Versteckte Dateien',
    picture: 'versteckt',
    core: 'Was man nicht sieht, ist trotzdem da.',
    short:
      'Dateien und Ordner, deren Name mit einem Punkt beginnt, gelten als versteckt. ls zeigt sie nur mit der Option -a, das steht für „all“. Meist sind das harmlose Einstellungen. Manche [[betriebssystem|Schadprogramme]] verstecken sich aber genau so.',
    deep:
      'Auch Dateimanager wie der Explorer oder der Finder können versteckte Dateien anzeigen. Versteckt heißt nicht geheim oder geschützt: Die Dateien sind nur aus dem Blick geräumt, damit niemand aus Versehen etwas ändert.',
  },
  {
    id: 'prozesse',
    encyclopedia: 'prozesse',
    title: 'Prozesse',
    picture: 'ort',
    core: 'Ein Prozess ist ein Programm, das gerade läuft.',
    short:
      'ps zeigt alle Prozesse als Tabelle. PID ist die Nummer, mit der du einen Prozess ansprichst. CPU sagt, wie viel Rechenkraft er gerade braucht. Pfad zeigt, wo das Programm liegt, und verrät so, ob es zum System gehört. Gleiche Namen beweisen nichts, denn Schadprogramme tarnen sich gern mit harmlosen Namen.',
    deep:
      'Mit kill und der PID [[prozesse#prozesse-beenden|beendet man einen Prozess]]. Das ist nicht dasselbe wie Löschen: Das Programm liegt weiter auf dem Rechner und kann beim nächsten Start wiederkommen. Wichtige Systemprozesse beendet man nie, deshalb gilt: erst prüfen, dann handeln.\n\nSo merkst du dir die Namen:\n• ps: „process status“, Zustand der Prozesse\n• PID: „process identifier“, die Kennnummer eines Prozesses\n• CPU: „central processing unit“, der Prozessor\n• kill: meint hier nur „beenden“\n• grep: „global regular expression print“, grob: such überall nach einem Muster und zeig die Treffer',
    realLife: [
      'Auf deinem eigenen Gerät zeigt der Task-Manager die Prozesse. Nur ansehen, nichts beenden.',
      'Viele Namen klingen seltsam und sind trotzdem normal. Kennst du etwas nicht? Frag eine erwachsene Person.',
    ],
  },
  {
    id: 'gratis-cheats',
    title: 'Gratis-Cheats als Falle',
    core: 'Wer „gratis“ Skins, Münzen oder Cheats verspricht, will meist etwas von dir.',
    short:
      'Programme, die angeblich gratis Skins oder Spielwährung erzeugen, sind oft Schadprogramme. Sie merken sich Passwörter, zeigen Werbung oder bremsen den Rechner. Sie täuschen gezielt, deshalb fallen viele darauf herein, und das ist keine Schande.',
    deep:
      'Solche Programme nennt man auch Trojaner: Sie sehen nützlich aus, tun aber heimlich etwas anderes. Spielefirmen verschenken Inhalte nur in ihren eigenen Shops, nie über fremde Generatoren.',
    realLife: [
      'Installier keine „Gratis“-Generatoren, Cheat-Tools oder Skin-Hacks.',
      'Hast du schon etwas installiert oder einen Verdacht? Frag eine erwachsene Person und ändert gemeinsam die Passwörter.',
      'Gib dein Passwort nie in ein Programm oder eine Seite ein, die dir etwas schenken will.',
    ],
  },
  // ── Mission 3 ──
  {
    id: 'ip-router',
    encyclopedia: 'ip-dns',
    video: 'internet',
    title: 'IP-Adressen und Router',
    picture: 'netz',
    core: 'Jedes Gerät im Netz hat eine Adresse, und der Router ist das Postamt deines Netzes: Alles nach draußen geht über ihn.',
    short:
      'Eine IP-Adresse besteht aus vier Zahlen von 0 bis 255, zum Beispiel 10.0.0.23. Geräte im selben Netz haben ähnliche Adressen, die sich nur in der letzten Zahl unterscheiden. Der [[wlan-heimnetz#router-verwaltung|Router]] verbindet das Netz mit dem Internet, darum heißt er auch Gateway. Mit [[ip-dns#eigene-adresse|ipconfig]] siehst du deine Adresse, mit [[ip-dns#ping|ping]] prüfst du, ob ein Gerät antwortet.',
    deep:
      'Adressen, die mit 10. oder 192.168. beginnen, sind privat: Sie gelten nur im eigenen Netz, und viele Netze auf der Welt benutzen dieselben. Der Router merkt sich, welches Gerät was angefragt hat, und reicht die Antworten aus dem Internet richtig weiter. Er führt auch eine Liste aller Geräte, die gerade verbunden sind.\n\nSo merkst du dir die Namen:\n• IP: „Internet Protocol“, die Regeln, nach denen Daten im Internet reisen\n• ipconfig: „IP configuration“, IP-Einstellungen\n• ping: wie der Ton beim Echolot, ein Ping hinaus, ein Echo zurück\n• traceroute: „trace“ und „route“, den Weg verfolgen',
  },
  {
    id: 'ports',
    encyclopedia: 'ports-dienste',
    video: 'ports',
    title: 'Ports',
    picture: 'ports',
    core: 'Ports sind wie nummerierte Türen eines Geräts: Unter jeder Nummer ist ein Dienst erreichbar. Offene Ports brauchen einen Grund.',
    short:
      'Daten kommen mit Adresse und Portnummer an und landen so beim richtigen Dienst. Unnötig offene Ports sind eine Angriffsfläche. Ohne Verschlüsselung kann man im Netz Passwörter mitlesen.',
    table: {
      head: ['Port', 'Wofür?', 'Verschlüsselt?'],
      rows: [
        ['22', 'Fernzugang', 'ja'],
        ['23', 'alter Fernzugang, sollte aus sein', 'nein'],
        ['53', 'DNS', 'nein'],
        ['80', 'Webseite', 'nein'],
        ['443', 'Webseite', 'ja'],
        ['445', 'Dateifreigabe', 'teils'],
        ['631', 'Drucken', 'teils'],
      ],
    },
    deep:
      'Port 23 gehört zu Telnet, einem Fernzugang aus der Zeit, als Netze noch klein und vertraut waren. Heute nimmt man dafür SSH („Secure Shell“, sichere Kommandozeile) auf Port 22, weil dort alles verschlüsselt ist. Viele Geräte wie Kameras oder Steckdosen kommen mit offenen Ports und einem [[passwoerter|Werkspasswort]], das im Handbuch des Herstellers steht. Deshalb gilt: Unnötige Ports schließen und Werkspasswörter ändern.',
  },
  {
    id: 'dns',
    encyclopedia: 'ip-dns',
    video: 'dns',
    title: 'DNS',
    picture: 'dns',
    core: 'DNS übersetzt Namen wie kiste.example in Adressen.',
    short:
      'Computer finden sich über Adressen, Menschen merken sich lieber Namen. Ein DNS-Server ist wie ein Telefonbuch: Er sagt, welche Adresse zu einem Namen gehört. Antwortet der eingetragene DNS-Server nicht, wirkt eine Webseite „weg“, obwohl sie noch da ist. Mit [[ip-dns#nslookup|nslookup]] fragst du den eingetragenen DNS-Server, mit einer Adresse dahinter einen anderen.',
    deep:
      'Welchen DNS-Server die Geräte benutzen, steht meist im Router. Der Router gibt diese Einstellung an alle Geräte im Netz weiter. Fällt der Server aus, funktionieren Adressen aus Zahlen weiter, nur Namen nicht mehr. Das ist ein typisches Fehlerbild, das man mit nslookup und ping schnell erkennt.\n\nSo merkst du dir die Namen:\n• DNS: „Domain Name System“, das System für Namen im Internet\n• nslookup: „name server lookup“, beim Namens-Server nachschlagen',
  },
  {
    id: 'scannen',
    encyclopedia: 'ports-dienste#portscan',
    title: 'Scannen nur mit Erlaubnis',
    core: 'Geräte und Netze scannst du nur, wenn sie dir gehören oder du eine Erlaubnis hast.',
    short:
      'Ein Scan fragt alle Ports eines Geräts ab und schaut, welche offen sind. Ohne Erlaubnis in fremde Geräte einzudringen ist verboten (§ 202a StGB, [[ethik-recht|unbefugter Zugang]]). Wer Werkzeuge dafür beschafft, herstellt oder weitergibt, um so etwas vorzubereiten, macht sich ebenfalls strafbar (§ 202c StGB). Echte Scan-Werkzeuge gehören deshalb nur in eigene Übungsumgebungen, und auch dort nur mit Erlaubnis. Der Befehl scan ist simuliert und wirkt nur im Spiel.',
    deep:
      'Profis bekommen für jeden Test einen schriftlichen Auftrag mit Scope: Welche Geräte, welcher Zeitraum, was ist ausdrücklich verboten. Wer ohne Auftrag scannt, kann Geräte stören und gerät schnell in Verdacht, einen Angriff vorzubereiten. Üben kann man in eigenen Übungsumgebungen, die extra dafür gebaut sind.',
    realLife: [
      'Installier keine Apps, die Netze oder Geräte scannen.',
      'Scanne nie fremde Netze, auch nicht im Café, in der Bahn oder bei Freund:innen.',
      'Hast du Fragen zu deinem Heimnetz? Frag die erwachsene Person, die sich um euren Router kümmert.',
    ],
  },
  // ── Mission 4 „Geheimbotschaften“ ──
  {
    id: 'caesar',
    encyclopedia: 'verschluesselung',
    video: 'geheimschrift',
    title: 'Caesar und Häufigkeit',
    picture: 'caesar',
    core: 'Caesar verschiebt jeden Buchstaben um gleich viele Stellen im Alphabet. Mit nur 25 Möglichkeiten ist das schnell durchprobiert.',
    short:
      'Bei einer Verschiebung um 3 wird aus A ein D, aus B ein E und so weiter. Wer die Zahl kennt, schiebt einfach zurück. Wer sie nicht kennt, [[verschluesselung#haeufigkeitsanalyse|zählt die Buchstaben]]: Im Deutschen ist E der häufigste. Ist im Geheimtext H am häufigsten, steht H vermutlich für E, und von E bis H sind es 3 Stellen. Oder man probiert alle 25 Verschiebungen aus.',
    deep:
      'Der Name kommt von Julius Caesar, der so Briefe geschrieben haben soll. Die Häufigkeitsanalyse ist über tausend Jahre alt und klappt bei langen Texten besonders gut. Deshalb schützt Caesar heute nichts mehr. Moderne Verfahren mischen jeden Buchstaben auf viele Arten, und der Schlüssel ist viel länger als eine Zahl. Probier die Verschiebung ruhig auf Papier aus, zum Beispiel in der Klasse.',
  },
  {
    id: 'pruefsummen',
    encyclopedia: 'hashes-pruefsummen',
    title: 'Prüfsummen und Hashes',
    picture: 'abdruck',
    core: 'Eine Prüfsumme ist wie ein Fingerabdruck einer Datei: Gleiche Datei, gleicher Wert.',
    short:
      'Ein Programm rechnet aus allen Zeichen einer Datei einen kurzen Wert. Schon ein geänderter Buchstabe ergibt einen ganz anderen Wert. So merkst du, ob eine Datei echt ist: Du vergleichst ihren Wert mit dem, den dir die Absender:in auf einem sicheren Weg genannt hat. Gute Dienste speichern auch Passwörter nur als so einen Fingerabdruck, einen Hash.',
    deep:
      'Einen Hash kann man nicht zurückrechnen: Aus einem Fingerabdruck kann man keinen Menschen nachbauen, aus einem Hash nicht die Daten. Viele Eingaben könnten zum selben Wert passen, nur Raten bleibt. Das geht bei gestohlenen Hashes oft Milliarden Mal pro Sekunde. Kurze Passwörter fallen dann schnell, sechs zufällige Wörter aus einer großen Liste halten stand. Die Prüfsumme im Spiel ist vereinfacht, echte Programme nutzen Verfahren wie SHA-256. Downloads geben oft einen solchen Wert an, damit du die Datei prüfen kannst.',
  },
  {
    id: 'schluessel',
    encyclopedia: 'verschluesselung',
    title: 'Schlüssel statt Geheimverfahren',
    picture: 'wege',
    core: 'Bei moderner Verschlüsselung ist das Verfahren öffentlich. Geheim ist nur der Schlüssel.',
    short:
      'Alle dürfen wissen, wie ein modernes Verfahren rechnet, denn Fachleute auf der ganzen Welt haben es geprüft. Ohne den Schlüssel bleibt die Datei trotzdem Zeichensalat. Ein Schlüssel mit 128 Bit hat mehr Möglichkeiten, als man in der Zeit seit dem Urknall durchprobieren könnte. Deshalb schickt man den Schlüssel nie zusammen mit der Datei, sondern auf einem anderen Weg.',
    deep:
      'Das Prinzip heißt nach Auguste Kerckhoffs, der es 1883 aufschrieb: Ein Verfahren muss sicher bleiben, auch wenn die Gegenseite es kennt. Echte Schlüssel sind lange Zahlen. Ein Programm berechnet sie oft aus einer [[passwoerter|Passphrase]] wie TIGER-WOLKE-GABEL, die sich Menschen merken können. Das Verfahren ist stark. Aber eine kurze Passphrase wie diese macht auch ein starkes Verfahren schwach. Sechs zufällige Wörter sind viel besser. Wer Datei und Schlüssel in dieselbe Mail packt, macht die Verschlüsselung nutzlos.',
  },
  {
    id: 'phishing',
    encyclopedia: 'phishing-social-engineering',
    title: 'Phishing erkennen',
    picture: 'link',
    core: 'Phishing-Mails wollen, dass du klickst, ein Passwort eingibst oder Geld schickst. Vier Warnzeichen verraten sie.',
    short:
      'Erstens die Absenderadresse: Passt sie zum Namen davor? Zweitens das Linkziel: Führt der Link woanders hin, als dort steht? Drittens Druck oder Geschenk, etwa „nur heute“, das allein beweist noch nichts. Viertens eine Frage nach Passwort, Code oder Geld. Bei falscher Adresse, falschem Linkziel oder so einer Frage reicht ein Zeichen: nicht klicken, auf anderem Weg nachfragen.',
    deep:
      'Betrüger:innen nutzen oft Doppelgänger-Adressen, in denen ein l statt eines i steht. Das Linkziel siehst du, wenn du die Maus über den Link hältst, ohne zu klicken. Am Handy drückst du lange auf den Link, statt ihn anzutippen. Auch gegen Betrüger:innen darfst du nicht selbst vorgehen: In fremde Systeme [[ethik-recht|einzudringen]] (§ 202a StGB) oder eine Seite lahmzulegen (§ 303b StGB) ist verboten. Melden hilft mehr, denn dann schalten die Betreiber:innen die Seite für alle ab.',
    realLife: [
      'Klick bei verdächtigen Mails auf nichts und öffne keine Anhänge.',
      'Gib dein Passwort nur auf der Seite ein, die du selbst aufgerufen hast, nie über einen Link aus einer Mail.',
      'Unsicher? Zeig die Mail einer erwachsenen Person, bevor du etwas tust.',
    ],
  },
  // ── Mission 5 „Die Endlosschleife“ ──
  {
    id: 'feed-sortiert',
    encyclopedia: 'feeds-empfehlungen',
    title: 'Wie ein Feed sortiert',
    core: 'Ein Feed gibt jedem Beitrag Punkte. Oben steht, was die meisten Punkte hat.',
    short:
      'Die App merkt sich, wo du hängen bleibst, was du likst und wem du folgst. Jedes Signal hat ein Gewicht: 0 zählt nicht, 3 zählt stark. Echte Feeds nutzen viel mehr Signale, das hier ist vereinfacht.',
    deep:
      'Die Punkte eines Beitrags sind eine Summe: Jedes Signal wird mit seinem Gewicht malgenommen, dann wird alles zusammengezählt. Die Gewichte legt die Firma fest. Sie entscheidet damit, was oben steht. Zählt vor allem die Zeit, gewinnt, was Leute festhält, und nicht unbedingt, was ihnen gefällt oder nützt. Andere Gewichte ergeben aus denselben Beiträgen einen ganz anderen Feed.',
  },
  {
    id: 'feed-einstellen',
    encyclopedia: 'feeds-empfehlungen',
    title: 'Feeds selbst einstellen',
    core: 'Du darfst entscheiden, was dich erreicht und wann Schluss ist.',
    short:
      'Viele Apps haben Schalter, die das Aufhören leichter machen. Sie sind oft gut versteckt. Fair bauen müssten es die Firmen, und dafür gibt es Gesetze. Diese Handgriffe kannst du trotzdem selbst nutzen.',
    deep:
      'Endloses Scrollen, automatisches Abspielen und Nachrichten aufs Handy sind Entscheidungen beim Bauen, keine Naturgesetze. Fehlt das Ende, fehlt auch die Stelle, an der man kurz überlegt. Darum helfen kleine Bremsen: Sie bringen diese Stelle zurück.',
    realLife: [
      'Schalte Nachrichten von Apps aus, die nicht von Menschen kommen, die du kennst.',
      'Schalte automatisches Abspielen aus, wenn es geht.',
      'Sehr große Apps müssen in der EU einen Feed ohne Profil anbieten. Such in den Einstellungen nach „nicht personalisiert“.',
      'Tipp bei Beiträgen, die du nicht magst, auf „Nicht interessiert“. Der Feed lernt auch daraus.',
      'Leg vorher fest, wann Schluss ist, und stell dir einen Wecker.',
      'Mach reißerische Mutproben nicht nach. Melde sie und zeig sie jemandem.',
      'Findest du eine Einstellung nicht? Such sie mit jemandem zusammen.',
    ],
  },
  // ── Mission 6 „Der Preis von gratis“ (design.md D16) ──
  {
    id: 'datenspuren',
    encyclopedia: 'daten-werbung',
    title: 'Eingetippt, nebenbei, vermutet',
    core: 'Manche Daten tippst du ein, etwa deinen Namen. Andere entstehen nebenbei: Ort, Uhrzeit, Bildschirm an.',
    short: 'Daraus zieht ein Programm Schlüsse. Die können stimmen oder falsch sein.',
    deep:
      'Alles zusammen ergibt ein Werbeprofil. Das ist wie ein Steckbrief, den andere über dich schreiben. Eine Messung sagt nur, was das Gerät gemerkt hat. Warum das so war, steht nicht dabei. Geht nachts ein Bildschirm an, kann ein Mensch wach sein. Vielleicht hat aber auch nur eine App das Handy geweckt.',
  },
  {
    id: 'gratis-geld',
    encyclopedia: 'daten-werbung',
    title: 'Wer bezahlt gratis?',
    core: 'Kostet nichts? Dann frag: Wer bezahlt das hier, und wofür?',
    short: 'Oft sind es Firmen, die Werbeplätze kaufen. Es können auch Spenden, Steuern oder Freiwillige sein.',
    deep:
      'Ein Werbeplatz ist wie eine Plakatwand, die man mietet. Manche Firmen handeln zusätzlich mit Daten. Auch Apps, die Geld kosten, können Daten auswerten. Du darfst fragen, was eine Firma über dich gespeichert hat, und verlangen, dass sie es löscht. Manches darf oder muss sie behalten. Für Kinder gelten strengere Regeln: In Deutschland müssen unter 16 meist Eltern oder Sorgeberechtigte zustimmen, wenn ein Online-Dienst eine Einwilligung braucht (geprüft am 22.12.2026).',
  },
  {
    id: 'app-check',
    encyclopedia: 'daten-werbung',
    title: 'Vier Fragen an jede App',
    core: 'Vier Fragen helfen dir, eine App einzuschätzen.',
    short: 'Erstens: Womit verdient die App Geld? Zweitens: Was will sie wissen, und braucht sie das? Drittens: Was macht das Aufhören schwer? Viertens: Kann ich melden, blockieren, löschen?',
    deep: 'Sterne und Preis beantworten diese Fragen nicht. Schau lieber in die Einstellungen, in die Beschreibung der App und auf das, was sie dir schickt. Kaum eine App ist in allem perfekt. Es geht darum, dass du den Haken kennst und selbst entscheiden kannst.',
    realLife: [
      'Geh die Fragen im Kopf oder auf Papier durch, gern mit einer erwachsenen Person, der du vertraust.',
      'Fenster mit „Alle akzeptieren“: Der bunte Knopf ist oft der, den die Firma will. Such „Ablehnen“ oder „Einstellungen“. Das ist erlaubt.',
      'Einstellungen helfen. Fair bauen müssen es die Firmen, und dafür gibt es Gesetze.',
    ],
  },
  // ── Mission 7 „Der Gruppenchat“ (Texte wörtlich aus `fachstelle.md`) ──
  {
    id: 'mobbing-gruppen',
    encyclopedia: 'cybermobbing',
    title: 'Mobbing in Gruppen',
    core:
      'Immer wieder gegen dieselbe Person: Das kann Mobbing sein, und Hilfe holen ist kein Petzen.',
    short:
      'Spaß ist es nur, wenn es sich für alle gut anfühlt, und manche lachen mit, obwohl es wehtut. Beim Streit sind beide etwa gleich stark. Beim Mobbing ist eine Person oder eine Gruppe immer wieder gegen jemanden, und die Person kommt allein schwer heraus, auch wenn sie sich wehrt. Schuld ist sie nie. Hol auch dann Hilfe, wenn du unsicher bist.',
    deep:
      'Drei Wege haben drei verschiedene Ziele. Die Meldung in der App soll den Inhalt entfernen. Die Schule klärt, wie es in der Klasse weitergeht. Die Polizei kümmert sich, wenn etwas strafbar sein könnte, zum Beispiel eine Drohung. Welche Wege passen, überlegst du mit einer erwachsenen Person.\n\nWiedergutmachen heißt: aufhören, sagen, was man getan hat, ohne Ausrede um Entschuldigung bitten und fragen, was hilft. Die andere Person muss nicht verzeihen.',
    realLife: [
      'Zeig es einer erwachsenen Person, zum Beispiel: Eltern, Großeltern, Tante, Trainer:in, Schulsozialarbeit, Lehrkraft oder die Eltern von Freund:innen.',
      'Zum Abschreiben: „Mir ist im Netz etwas passiert. Ich brauche Hilfe und möchte, dass du erst mal nur zuhörst.“',
      'Hört jemand nicht zu, liegt das nicht an dir. Sag es der nächsten Person, bis dir jemand hilft.',
      'Sichert zusammen die Texte, mit Namen, Datum und Uhrzeit. Peinliche Fotos ohne Nacktheit: nicht weiterschicken, zeigen und zusammen sichern.',
      BILDER_REGEL,
      'Du hast zugeschaut? Schreib der Person privat: „Das war nicht okay. Ich bin da.“ Leite nichts weiter und lach nicht mit. „Stopp“ in der Gruppe nur, wenn du dich sicher fühlst.',
      HILFE_ZEILE,
    ],
  },
  // ── Mission 8 „Nur unter uns“ (Texte wörtlich aus `fachstelle.md`) ──
  {
    id: 'vertrauen',
    encyclopedia: 'cybergrooming',
    title: 'Wenn jemand dein Vertrauen ausnutzt',
    core:
      'Ein komisches Gefühl reicht, um Hilfe zu holen. Du bist nie schuld.',
    short:
      'Manche Menschen sind im Netz lange nett, um Kinder auszunutzen, auch sexuell. Zeichen sind Geheimnisse, Druck, Geschenke, viel Lob, ein anderer Kanal und der Wunsch nach Bildern, Kamera oder einem Treffen. Antworte nicht mehr und zeig es einer erwachsenen Person, der du vertraust. Danach könnt ihr zusammen Texte sichern und Hilfe holen. Löscht den Chat nicht und meldet das Konto erst danach.',
    deep: '',
    realLife: [
      'Zeig es einer erwachsenen Person, zum Beispiel: Eltern, Großeltern, Tante, Trainer:in, Schulsozialarbeit, Lehrkraft oder die Eltern von Freund:innen.',
      'Zum Abschreiben: „Mir ist im Netz etwas passiert. Ich brauche Hilfe und möchte, dass du erst mal nur zuhörst.“ Du kannst vorher fragen, was mit dem passiert, was du erzählst.',
      'Hört jemand nicht zu, liegt das nicht an dir. Sag es der nächsten Person, bis dir jemand hilft.',
      'Sichert zusammen die Texte, mit Namen, Datum und Uhrzeit.',
      BILDER_REGEL,
      'Droht jemand mit Bildern? Nicht zahlen, nichts mehr schicken, sofort Hilfe holen. Das passiert vielen. Du bist nicht schuld.',
      'Ist es zu Hause nicht sicher? Es gibt Wege ohne deine Eltern: die Schulsozialarbeit oder das Jugendamt, das Kindern und Familien hilft. Oder das Hilfe-Telefon Sexueller Missbrauch, 0800 22 55 530: Montag, Mittwoch, Freitag 9 bis 14 Uhr, Dienstag und Donnerstag 15 bis 20 Uhr, nicht an Feiertagen, am 24. und 31. Dezember. Bei Gefahr ruf 110 an.',
      'Vertraut dir eine Freundin oder ein Freund so etwas an? Hör zu und glaub es. Versprich nicht, es geheim zu halten, sondern holt zusammen Hilfe.',
      'Du musst niemanden treffen, den du nur aus dem Netz kennst. Will jemand ein Treffen, erzähl es einer erwachsenen Person.',
      HILFE_ZEILE,
    ],
  },
  // ── Mission 9 „Der Cheat“ ──
  {
    id: 'rechner-server',
    encyclopedia: 'online-spiele',
    title: 'Dein Rechner und der Server',
    core: 'Was auf deinem Rechner läuft, kannst du ändern. Darum darf ein Server nicht jede Zahl glauben.',
    short:
      'Ein Online-Spiel läuft an zwei Orten. Auf deinem Rechner siehst und steuerst du es. Der [[online-spiele#server|Server]] ist wie die Spielleitung am Brettspieltisch: Er merkt sich für alle, was gilt. Schickt dein Rechner nur das Ergebnis, kann es falsch sein. Schickt er die Züge, rechnet der Server selbst nach.',
    deep:
      '[[online-spiele#lag|Lag]] heißt: Eine Nachricht ist lange unterwegs. Dann kommen viele Züge auf einmal an. Das sieht seltsam aus, ist aber nicht gelogen. Eine gute Prüfung hält Falsches auf und lässt Ehrliche mit schlechtem WLAN durch.\n\nAlles sieht auch sie nicht: Ob ein Mensch oder ein Programm gespielt hat, verrät das Ergebnis nicht.',
    realLife: ['Wirkt jemand im Spiel unfair? Nutz die Meldefunktion, statt im Chat zu schimpfen. Vielleicht war es nur Lag.'],
  },
  {
    id: 'eigenes-spiel',
    encyclopedia: 'programmieren',
    title: 'Eigenes Spiel, gemeinsames Spiel',
    core: 'Drei Fragen: Wem gehört das Spiel? Wer spielt mit? Haben alle Ja gesagt?',
    short:
      'Dein eigenes Spiel darfst du ändern, wie du willst. So lernen viele [[programmieren|programmieren]]. Spielen andere mit, gelten gemeinsame Regeln. Wer sie heimlich ändert, macht wertlos, was die anderen geschafft haben. In vielen Online-Spielen kann das auch das Konto kosten.',
    deep:
      'Ein Spiel besteht aus Zahlen und Regeln. Eine Zahl mit Namen heißt [[programmieren#variable|Variable]], zum Beispiel sprungkraft. Eine Regel mit „wenn“ und „dann“ heißt [[programmieren#bedingung|Bedingung]].\n\nIhr wollt zu mehreren mit verrückten Regeln spielen? Sprecht euch vorher ab. Dann ist es kein Cheat, sondern eine neue Spielart.\n\nFertige Cheat-Programme aus dem Netz sind noch einmal etwas anderes: Viele davon sind selbst die Falle.',
    realLife: ['Willst du eigene Spiele bauen? Such nach „Programmieren mit Blöcken“ oder frag in Schule, Bücherei oder Jugendtreff.'],
  },
];
