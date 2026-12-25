import { KODEX } from './kodex';

/** Aussage mit ihren Quellen. */
interface SourcedText {
  text: string;
  sources: { label: string; url: string }[];
}

/** Seite „Für Erwachsene“ (Eltern und Lehrkräfte). Du-/Sie-Form: Sie, weil sich die Seite an Erwachsene richtet. */
export interface AdultsContent {
  title: string;
  intro: string;
  learn: { title: string; items: string[] };
  /** Schnellstart ohne Begleitung und Spielwerkstatt (Mission 9). */
  quick: { title: string; paragraphs: string[] };
  kodex: { title: string; items: string[]; note: string };
  privacy: { title: string; text: string };
  fiction: string;
  /** Missionen 7 und 8 (Mobbing, Cybergrooming): Stand der Prüfung und Rat für Erwachsene, wörtlich aus `fachstelle.md`. */
  sensitive: { title: string; review: string; sections: { title: string; paragraphs: string[] }[] };
  age: { title: string; text: string };
  talk: { title: string; items: string[] };
  /** Feeds in echten Apps (Mission 5): Einstellungen und Stand der EU-Verfahren, je Aussage mit Quelle und Prüfdatum. */
  feeds: { title: string; intro: string; settings: SourcedText[]; lawTitle: string; law: SourcedText[]; checked: string };
  help: { title: string; text: string };
  legal: { title: string; text: string };
  feedback: { title: string; text: string; repoLabel: string; issuesLabel: string };
}

export const ADULTS: AdultsContent = {
  title: 'Für Eltern und Lehrkräfte',
  intro:
    'whoami: Hacker ist ein kostenloses Browserspiel für Kinder und Jugendliche von 10 bis 16 Jahren. Die Spieler:innen schlüpfen in die Rolle von „White-Hat-Hacker:innen“: Sie verstehen Technik so gut, dass sie Schwachstellen finden, und nutzen dieses Wissen, um andere zu schützen. Auf einem simulierten Smartphone und Laptop lösen sie Rätsel, sammeln Hinweise und lernen nebenbei, wie Computer, Netze und Passwörter funktionieren. Alles ist erfunden: die Gruppe NEON, die Figur Nyx, alle Konten und Webseiten.',
  learn: {
    title: 'Was lernt Ihr Kind? (Prolog und neun Missionen, je etwa eine halbe Stunde)',
    items: [
      'Prolog und Mission 1 „Der Test“: Online-Kontakte können sich als jemand anderes ausgeben, auch mit scheinbaren Beweisen. Ihr Kind lernt, woran man Fakes erkennt: Fragen nach privaten Daten, Zeitdruck, Geheimhaltung. Bei Unsicherheit gehört eine erwachsene Vertrauensperson dazu. Außerdem geht es darum, warum Passwörter aus Haustiernamen oder Jahreszahlen leicht zu erraten sind, was öffentliche Profile verraten, wie man eine starke Passphrase aus zufälligen Wörtern bildet und warum eine Zwei-Faktor-Anmeldung zusätzlich schützt.',
      'Mission 2 „Unter der Oberfläche“: Ihr Kind sieht, wie Dateien, Ordner und laufende Programme zusammenhängen, und beendet ein schädliches Programm, ohne etwas zu löschen. Es erfährt, warum „Gratis“-Generatoren für Skins, Münzen oder Cheats oft selbst das Schadprogramm sind. Private Ordner bleiben tabu, solange die Person, der sie gehören, nicht zugestimmt hat.',
      'Mission 3 „Wege durchs Netz“: Ihr Kind lernt, wie Geräte über IP-Adressen, Router, Ports und DNS miteinander sprechen. DNS ist wie ein Telefonbuch (wie die Kontakte im Handy): Zum Namen einer Webseite schlägt es die Adresse des Geräts nach. Vergessene Geräte im Netz sind ein Risiko. Fremde Geräte untersucht man nur mit Erlaubnis (Strafgesetzbuch § 202a und § 202c: Eindringen in fremde Systeme und das Vorbereiten dazu).',
      'Mission 4 „Geheimbotschaften“: Ihr Kind entschlüsselt Geheimschriften und lernt Prüfsummen kennen, eine Art digitaler Fingerabdruck, der zeigt, ob eine Datei verändert wurde. Es erfährt, warum man einen Schlüssel auf einem zweiten Weg weitergibt, und erkennt Phishing-Mails an der Absenderadresse und daran, wohin ein Link wirklich führt, ohne etwas anzuklicken. Auch gegen Betrüger:innen schlägt man nicht zurück, sondern meldet sie.',
      'Mission 5 „Die Endlosschleife“: Ihr Kind baut in einem erfundenen Labor nach, wie der Feed einer Video-App sortiert, und verändert ihn dann. Es erkennt, dass schon das Hängenbleiben als Signal zählt, warum ein Feed immer enger werden kann, welche Bauteile das Aufhören schwer machen und womit solche Apps Geld verdienen. Das Modell ist stark vereinfacht: Es hat vier Signale, echte Feeds nutzen viel mehr. Die Mission kritisiert Entscheidungen von Firmen, nicht Kinder, die gern Videos schauen. Sie fragt nicht nach der eigenen Nutzung und speichert dazu nichts.',
      'Mission 6 „Der Preis von gratis“: Ihr Kind prüft eine erfundene Gratis-App. Es unterscheidet eingetippte, nebenbei entstandene und vermutete Daten, verfolgt an einem Beispiel, wer für Werbung bezahlt, und stellt Freigaben so ein, dass nur Nötiges das Handy verlässt. Zum Schluss gibt es eine begründete Empfehlung ab; keine Wahl gilt als falsch. Freiwillig kann es danach eine App auf dem eigenen Handy ansehen. Abgefragt oder gespeichert wird davon nichts. Zum Rechtsstand (geprüft am 22.12.2026): Stützt sich ein Online-Dienst auf eine Einwilligung, müssen in Deutschland bei Kindern unter 16 Jahren die Eltern oder Sorgeberechtigten zustimmen (Art. 8 DSGVO). Sie können Auskunft und Löschung verlangen (Art. 15 und 17 DSGVO); für die Löschung gibt es Ausnahmen.',
      'Mission 7 „Der Gruppenchat“: Ihr Kind lernt, Spaß, Streit und Mobbing zu unterscheiden, und berät eine Figur, die alles mitliest. Es testet außerdem eine erfundene Meldestelle und findet einen Fehler: Sie verrät, wer Hilfe geholt hat. Mobbing kann von einer Gruppe oder einer einzelnen Person ausgehen. Es kommen Ausgrenzung und Spott vor, aber keine schlimmen Schimpfwörter, keine Bilder und keine Gewalt. Ihr Kind sieht vorher, worum es geht, und kann jederzeit aufhören oder überspringen. Für 10- bis 12-Jährige empfehlen wir, gemeinsam zu spielen.',
      'Mission 8 „Nur unter uns“ ist kurz und handelt von Menschen, die im Netz das Vertrauen von Kindern ausnutzen, um sie sexuell auszunutzen (Cybergrooming). Ihr Kind lernt Warnzeichen kennen und sieht, wie sich eine erfundene Figur Hilfe holt. Das Wort „sexuell“ kommt in der Vorwarnung und in einer sachlichen Erklärung vor. Es gibt keine sexuellen Inhalte, keine Bilder, keinen Chat mit einer Täterfigur und keine Schockmomente. Ihr Kind kann jederzeit aufhören oder überspringen. Für 10- bis 12-Jährige empfehlen wir, gemeinsam zu spielen.',
      'Mission 9 „Der Cheat“: Ihr Kind ändert mit Erlaubnis ein kleines, eigens gebautes Spiel und fälscht eine Punktzahl. Dann sieht es, was das für ehrliche Mitspielende bedeutet, und baut eine Prüfung ein. Es lernt, warum ein Server nicht glauben darf, was ein einzelner Rechner meldet, und warum eine zu strenge Prüfung Ehrliche trifft. Drei Fragen trennen Basteln von Cheaten: Wem gehört das Spiel? Wer spielt mit? Haben alle Ja gesagt? Niemand wird gesucht oder bloßgestellt. Echte Spiele, Cheat-Programme und Tricks dafür kommen nicht vor. Die Mission braucht kein Vorwissen und eignet sich als Einstieg für Kinder, die vor allem gern spielen. Danach empfiehlt das Spiel den Prolog, denn dort geht es um Fremde, die online schreiben.',
      'Durchgehend: Man hackt nur mit ausdrücklicher Erlaubnis, bleibt im vereinbarten Rahmen und meldet Funde verantwortungsvoll. Zugangsdaten gehören in einen Passwort-Manager, nicht in Mails oder Chats. Fremde Geräte betritt man nur mit einem Zugang, den die Besitzer:in für den Auftrag freigibt, und meldet sich danach wieder ab. Nach den Missionen 2 bis 4 kann Ihr Kind freiwillig am eigenen Gerät nachsehen: laufende Programme, WLAN-Namen und Gerätename, das eigene Postfach. Der Schritt lässt sich überspringen, und nichts davon wird gespeichert.',
    ],
  },
  quick: {
    title: 'Schnellstart und Spielwerkstatt',
    paragraphs: [
      'Der Schnellstart „Hack in 60 Sekunden“ auf der Startseite ist ohne Begleitung gedacht. Ihr Kind ändert eine Zahl in unserem eigenen Übungsspiel und sieht sofort, was passiert. Trotz des Namens läuft keine Uhr. Niemand schreibt Ihrem Kind, es braucht keinen Namen, und gespeichert wird nichts.',
      'In der Spielwerkstatt baut Ihr Kind das kleine Spiel „Dachkatze“ um: vier Zahlen und eine Wenn-dann-Regel. Das ist ein erster Schritt ins Programmieren. Es gibt keine Punkte, keine Rangliste und kein Teilen mit anderen. Das Spiel bewegt sich nur, wenn Ihr Kind etwas tut. Aufhören geht also jederzeit, ohne etwas zu verpassen.',
    ],
  },
  kodex: {
    title: 'Der NEON-Kodex',
    items: [...KODEX],
    note: 'Im Spiel wird ausschließlich an erfundenen Testsystemen geübt. Das Spiel betont: Wer ohne Erlaubnis in fremde Konten eindringt, macht sich strafbar (§ 202a StGB), auch „nur aus Spaß“.',
  },
  privacy: {
    title: 'Datenschutz',
    text: 'Kein Konto, keine Werbung, keine Käufe, kein Tracking. Das Spiel selbst sendet keine Daten. Der Webserver, von dem die Seite geladen wird (GitHub Pages), sieht wie bei jeder Website die IP-Adresse der Besucher:innen. Hackername, Fortschritt und die letzten Befehle im Spiel-Terminal bleiben nur im Browser dieses Geräts (technisch notwendiger Speicher, kein Cookie-Banner nötig). Echte Passwörter oder persönliche Angaben werden nie abgefragt; Eingaben beim Übungs-Login werden nur als grobe Kategorie gespeichert, nicht im Klartext. Auf geteilten Geräten können Sie den Spielstand in den Einstellungen löschen. Es gibt keine Streaks, Countdowns oder Belohnungen für tägliches Spielen.',
  },
  fiction:
    'Wichtig: NEON und Nyx gibt es nur in diesem Spiel. Meldet sich jemand im echten Leben als ‚Nyx‘ oder ‚NEON‘, ist das ein Fake: blockieren und einer erwachsenen Person zeigen.',
  sensitive: {
    title: 'Mission 7 und 8: Mobbing und Cybergrooming',
    review:
      'Stand der Prüfung: Die Texte dieser beiden Missionen haben wir selbst geprüft. Die Prüfung durch eine Fachstelle steht noch aus. Fällt Ihnen etwas auf, freuen wir uns über Hinweise auf GitHub (Link unten). Schildern Sie dort keine Vorfälle, auch nicht ohne Namen. Hilfe finden Sie weiter unten unter ‚Hilfe für Erwachsene‘.',
    sections: [
      {
        title: 'Wenn Ihr Kind etwas erzählt',
        paragraphs: [
          'Bleiben Sie ruhig, hören Sie zu und glauben Sie Ihrem Kind. Danken Sie ihm für das Vertrauen und sagen Sie, dass es nicht schuld ist. Entscheiden Sie die nächsten Schritte gemeinsam. Nehmen Sie ihm nicht als Erstes das Handy weg: Die Angst davor lässt viele Kinder schweigen. Lesen Sie nicht heimlich mit. Klare Absprachen helfen mehr als Überwachung.',
        ],
      },
      {
        title: 'Beweise sichern, und wann nicht',
        paragraphs: [
          'Bei Beleidigungen, Drohungen und verdächtigen Textnachrichten: Machen Sie Screenshots mit Name, Datum und Uhrzeit. Melden und blockieren Sie danach. Bei Verdacht auf Cybergrooming fragen Sie erst die Polizei oder eine Fachberatungsstelle, bevor Sie das Konto melden. Braucht Ihr Kind sofort Ruhe, blockieren Sie gleich.',
          'Ausnahme: Bilder, auf denen Minderjährige nackt oder fast nackt sind. Fotografieren Sie nichts ab, speichern Sie nichts, zeigen Sie nichts herum und leiten Sie nichts weiter, auch nicht an sich selbst, die Schule oder eine Beratungsstelle. Verbreitung und Besitz können strafbar sein (§§ 184b, 184c StGB), auch wenn Sie nur Beweise sichern wollen. Lassen Sie das Gerät, wie es ist, und fragen Sie die Polizei, was mit dem Bild passieren soll. Schreiben Sie die verdächtige Person nicht selbst an.',
        ],
      },
      {
        title: 'Wenn Ihr Kind mitgemacht hat',
        paragraphs: [
          'Bleiben Sie auch dann ruhig. Sagen Sie klar, was nicht in Ordnung war, ohne Ihr Kind abzuwerten. Helfen Sie ihm, aufzuhören, sich zu entschuldigen und etwas wiedergutzumachen. Die andere Person muss nicht verzeihen. Hat Ihr Kind ein Nacktbild anderer Minderjähriger weitergeleitet, kann das strafbar sein. Lassen Sie sich rechtlich beraten, bevor Ihr Kind Angaben macht. Leiten Sie das Bild nicht weiter.',
        ],
      },
      {
        title: 'Gut zu wissen: Cybergrooming',
        paragraphs: [
          'Cybergrooming ist nicht selten: In einer Befragung der Landesanstalt für Medien NRW von 2026 haben 19 Prozent der 8- bis 17-Jährigen mindestens eine der abgefragten Formen erlebt. Täter:innen sind nicht immer fremde Erwachsene. Gegenüber Kindern unter 14 Jahren ist Cybergrooming nach § 176b StGB strafbar. Bei Älteren können andere Vorschriften greifen. Drohungen mit Bildern sind ein Grund für sofortige Hilfe: nicht zahlen, nichts mehr schicken, zur Polizei gehen. Sonst sprechen Sie vor einer Anzeige am besten erst mit einer Fachberatungsstelle und mit Ihrem Kind.',
        ],
      },
      {
        title: 'Für Lehrkräfte: Mission 7',
        paragraphs: [
          'Setzen Sie die Mission nicht unvorbereitet in der Klasse ein. Betroffene und Beteiligte sitzen womöglich im selben Raum. Beziehen Sie vorher die Schulsozialarbeit ein, erlauben Sie das Überspringen offen und fragen Sie niemanden nach eigenen Erfahrungen. Einzelne Handlungen können strafbar sein, etwa Beleidigung (§ 185 StGB) oder Bedrohung (§ 241 StGB). Einen eigenen Straftatbestand „Cybermobbing“ gibt es nicht.',
        ],
      },
      {
        title: 'Für Lehrkräfte: Mission 8',
        paragraphs: [
          'Setzen Sie die Mission nur mit Vorbereitung ein, am besten zusammen mit der Schulsozialarbeit oder einer Fachberatungsstelle. Klären Sie vorher, wer ansprechbar ist und was Ihr Schutzkonzept vorsieht. Erlauben Sie das Überspringen offen und fragen Sie niemanden nach eigenen Erfahrungen.',
        ],
      },
      {
        title: 'Grenzen des Spiels',
        paragraphs: [
          'Das Spiel ersetzt keine Beratung. Es erfährt nichts, meldet nichts und speichert nicht, ob Ihr Kind eine Mission übersprungen oder die Hilfe geöffnet hat. Solange eine der Missionen 7 oder 8 läuft, kennt nur der offene Browser-Tab den Stand. Danach beginnt der Auftrag von vorn. Manche Browser stellen einen geschlossenen Tab samt Stand wieder her, wenn man ihn erneut öffnet. Besuchte Webseiten merkt sich der Browser selbst.',
        ],
      },
      {
        title: 'Hilfe für Erwachsene',
        paragraphs: [
          'Fachberatungsstelle in Ihrer Nähe (zu finden über hilfe-portal-missbrauch.de), Hilfe-Telefon Sexueller Missbrauch 0800 22 55 530 (Montag, Mittwoch, Freitag 9 bis 14 Uhr, Dienstag und Donnerstag 15 bis 20 Uhr, nicht an Feiertagen, am 24. und 31. Dezember), auch für Angehörige und Fachkräfte. Elterntelefon 0800 111 0 550 (Montag, Mittwoch, Freitag 9 bis 17 Uhr, Dienstag und Donnerstag 9 bis 19 Uhr), Polizei 110 bei Gefahr, Meldestellen für Inhalte: jugendschutz.net und internet-beschwerdestelle.de. Stand: 22.12.2026.',
        ],
      },
    ],
  },
  age: {
    title: 'Altersempfehlung',
    text: 'Ab 10 Jahren, wenn Ihr Kind sicher liest. Wir empfehlen, den Einstieg (Prolog) gemeinsam mit einer erwachsenen Person zu spielen. Nötig sind ein PC oder Laptop mit Tastatur.',
  },
  talk: {
    title: 'Gesprächsanlässe',
    items: [
      '„Woran hast du gemerkt, dass ‚Nyx_offiziell‘ ein Fake war? Zu wem könnte jemand gehen, dem so etwas passiert?“',
      '„Was würde jemand aus deinem Profil über dich herausfinden?“',
      '„Wollen wir zusammen schauen, ob deine Passwörter stark genug sind?“ (Bitte nicht das Passwort selbst erfragen.)',
      '„Warum ist es nicht okay, das Passwort einer Freundin auszuprobieren, auch wenn es leicht wäre?“',
      '„Magst du mir an einer Mail zeigen, wie man prüft, wohin ein Link wirklich führt? Du suchst die Mail aus.“ Und dazu: „Falls du mal draufklickst, sag es mir. Dann ändern wir zusammen das Passwort. Ärger gibt es dafür nicht.“',
      '„Wenn du einen Feed bauen dürftest: Was käme nach oben? Und wo wäre Schluss?“',
      '„Zeig mir mal dein Spiel! Was würdest du daran ändern, wenn du es gebaut hättest?“',
      '„Wann ist Ändern Basteln, und ab wann ist es Cheaten?“ (Viele haben es schon einmal ausprobiert. Fragen Sie neugierig, nicht als Verhör.)',
      '„Womit verdient die App, die du am liebsten magst, eigentlich Geld?“ (Bitte ohne Vorwurf. Erzählen Sie ruhig, wo Sie selbst hängen bleiben.)',
      '„Welche App auf unseren Geräten weiß mehr, als sie braucht?“',
      '„Wollen wir zusammen im Router nachsehen, welche Geräte bei uns im WLAN hängen? Erkennst du alle? Und wie heißt eigentlich dein Handy dort?“',
      '„Woran merkst du, ob etwas noch Spaß ist?“',
      '„Was könnte jemand tun, der nur mitliest?“',
      '„Wen würdest du ansprechen, wenn ich gerade nicht die Richtige oder der Richtige bin?“',
      '„Welche Geheimnisse sind schön, und welche fühlen sich komisch an?“',
      '„Was müsste ich tun, damit du mir so etwas erzählen magst?“',
    ],
  },
  feeds: {
    title: 'Feeds in echten Apps',
    intro:
      'Hier stehen, anders als im Spiel, echte App-Namen. Menüs ändern sich oft, die Angaben sind deshalb nur ungefähr. Suchen Sie am besten gemeinsam.',
    settings: [
      {
        text: 'TikTok: In der EU lassen sich personalisierte Feeds in den Einstellungen abschalten. Statt „Für dich“ gibt es dann allgemein beliebte Inhalte.',
        sources: [{ label: 'TikTok-Hilfe', url: 'https://www.tiktok.com/support/faq_detail?id=7655285288050104852' }],
      },
      {
        text: 'Instagram: Die Ansicht „Gefolgt“ zeigt Beiträge der Konten, denen man folgt, die neueren zuerst.',
        sources: [{ label: 'Instagram-Hilfebereich', url: 'https://help.instagram.com/505299634436870' }],
      },
      {
        text: 'YouTube: Der Schalter für Autoplay sitzt am Handy und am Computer direkt im Videoplayer. Bei 13- bis 17-Jährigen ist Autoplay zu Beginn aus.',
        sources: [{ label: 'YouTube-Hilfe', url: 'https://support.google.com/youtube/answer/6327615?hl=de' }],
      },
      {
        text: 'Benachrichtigungen: Auf Android-Handys und iPhones lassen sie sich für jede App einzeln ausschalten.',
        sources: [
          { label: 'Android-Hilfe', url: 'https://support.google.com/android/answer/9079661?hl=de' },
          { label: 'Apple Support', url: 'https://support.apple.com/de-de/108781' },
        ],
      },
    ],
    lawTitle: 'Was die EU dazu sagt',
    law: [
      {
        text: 'Sehr große Plattformen müssen zu jedem Empfehlungssystem mindestens eine Option anbieten, die nicht auf Profiling beruht (Art. 38 des Gesetzes über digitale Dienste, DSA). Für kleinere Apps gilt das nicht.',
        sources: [{ label: 'Art. 38 DSA (dejure.org)', url: 'https://dejure.org/gesetze/DSA/38.html' }],
      },
      {
        text: 'TikTok: Am 17.12.2026 hat die EU-Kommission 1,91 Milliarden Euro Geldbuße verhängt. Sie stellt fest, dass TikTok die Risiken seines Designs nicht ausreichend geprüft und nicht wirksam verringert hat (Art. 34 und 35 DSA). Es geht unter anderem um endloses Scrollen, Autoplay und stark personalisierte Feeds. Bis Ende Mai 2027 muss TikTok einen Maßnahmenplan vorlegen. TikTok widerspricht und hat angekündigt, vor den EU-Gerichten zu klagen. Die Entscheidung ist nicht rechtskräftig.',
        sources: [
          { label: 'EU-Kommission, Pressemitteilung IP/26/2854 (englisch)', url: 'https://ec.europa.eu/commission/presscorner/detail/en/ip_26_2854' },
          { label: 'Agence Europe (englisch)', url: 'https://agenceurope.eu/en/bulletin/article/14006/14/european-commission-fines-tiktok-a-record-eur191-billion-for-its-addictive-features-a-landmark-decision' },
        ],
      },
      {
        text: 'Instagram und Facebook (Meta): Am 10.07.2026 hat die Kommission vorläufig festgestellt, dass Meta die Risiken des Designs nicht ausreichend geprüft und nicht wirksam verringert hat. Das ist keine endgültige Entscheidung, das Verfahren ist nicht rechtskräftig abgeschlossen.',
        sources: [{ label: 'EU-Kommission, 10.07.2026 (englisch)', url: 'https://digital-strategy.ec.europa.eu/en/news/commission-preliminarily-finds-addictive-design-instagram-and-facebook-breach-digital-services-act' }],
      },
    ],
    checked: 'Stand: 22.12.2026',
  },
  help: {
    title: 'Hilfe bei Problemen im Netz',
    text: 'Nummer gegen Kummer 116 111 (für Kinder und Jugendliche, Montag bis Samstag 14 bis 20 Uhr) und 0800 111 0 550 (für Eltern), krisenchat.de (Chat rund um die Uhr, für alle unter 25), juuuport.de, jugendschutz.net.',
  },
  legal: {
    title: 'Über dieses Projekt',
    text: 'whoami: Hacker ist ein privates Hobbyprojekt ohne Gewinnabsicht. Es wird von einer Privatperson betrieben, ohne Firma, ohne Werbung und ohne Käufe.',
  },
  feedback: {
    title: 'Vorschläge und Feedback',
    text: 'Das Spiel ist quelloffen (MIT-Lizenz). Vorschläge für Verbesserungen, Fehlermeldungen und Feedback sind herzlich willkommen, am liebsten als Issue auf GitHub. Bitte bedenken Sie: Issues sind öffentlich sichtbar und brauchen ein GitHub-Konto. Schreiben Sie deshalb keine Namen oder anderen persönlichen Angaben Ihres Kindes hinein. Schildern Sie dort keine Vorfälle, auch nicht ohne Namen. Hilfe finden Sie oben unter ‚Hilfe für Erwachsene‘.',
    repoLabel: 'Quellcode auf GitHub',
    issuesLabel: 'Vorschlag oder Feedback einreichen (GitHub Issues)',
  },
};
