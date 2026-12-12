/** Seite „Für Erwachsene“ (Eltern und Lehrkräfte). Du-/Sie-Form: Sie, weil sich die Seite an Erwachsene richtet. */
export interface AdultsContent {
  title: string;
  intro: string;
  learn: { title: string; items: string[] };
  kodex: { title: string; items: string[]; note: string };
  privacy: { title: string; text: string };
  fiction: string;
  age: { title: string; text: string };
  talk: { title: string; items: string[] };
  help: { title: string; text: string };
  legal: { title: string; text: string };
}

export const ADULTS: AdultsContent = {
  title: 'Für Eltern und Lehrkräfte',
  intro:
    'whoami: Hacker ist ein kostenloses Browserspiel für Kinder und Jugendliche von 10 bis 16 Jahren. Die Spieler:innen schlüpfen in die Rolle von „White-Hat-Hacker:innen“: Sie verstehen Technik so gut, dass sie Schwachstellen finden, und nutzen dieses Wissen, um andere zu schützen. Auf einem simulierten Smartphone und Laptop lösen sie Rätsel, sammeln Hinweise und lernen nebenbei, wie Computer, Netze und Passwörter funktionieren. Alles ist erfunden: die Gruppe NEON, die Figur Nyx, alle Konten und Webseiten.',
  learn: {
    title: 'Was lernt Ihr Kind? (Prolog und Mission 1, ca. 20–30 Minuten)',
    items: [
      'dass sich Online-Kontakte als jemand anderes ausgeben können, auch mit scheinbaren Beweisen, und woran man Fakes erkennt: Fragen nach privaten Daten, Zeitdruck, Geheimhaltung. Bei Unsicherheit gehört eine erwachsene Vertrauensperson dazu,',
      'warum Passwörter aus Haustiernamen oder Jahreszahlen leicht zu erraten sind und was öffentliche Profile verraten,',
      'wie man eine starke Passphrase aus zufälligen Wörtern bildet,',
      'dass man nur mit ausdrücklicher Erlaubnis hackt und Funde verantwortungsvoll meldet.',
    ],
  },
  kodex: {
    title: 'Der NEON-Kodex',
    items: [
      'Wir hacken nur mit Erlaubnis.',
      'Wir schützen die Daten anderer und schaden niemandem.',
      'Wir melden, was wir finden – an die, die es beheben können.',
      'Wir teilen Wissen, keine Beute.',
      'Wir haben keine Geheimnisse vor den Menschen, die auf uns aufpassen.',
    ],
    note: 'Im Spiel wird ausschließlich an erfundenen Testsystemen geübt. Das Spiel betont: Wer ohne Erlaubnis in fremde Konten eindringt, macht sich strafbar (§ 202a StGB), auch „nur aus Spaß“.',
  },
  privacy: {
    title: 'Datenschutz',
    text: 'Kein Konto, keine Werbung, keine Käufe, kein Tracking. Das Spiel selbst sendet keine Daten. Der Webserver, von dem die Seite geladen wird, sieht wie bei jeder Website die IP-Adresse der Besucher:innen. Hackername und Fortschritt bleiben nur im Browser dieses Geräts (technisch notwendiger Speicher, kein Cookie-Banner nötig). Echte Passwörter oder persönliche Angaben werden nie abgefragt; Eingaben beim Übungs-Login werden nur als grobe Kategorie gespeichert, nicht im Klartext. Auf geteilten Geräten können Sie den Spielstand in den Einstellungen löschen. Es gibt keine Streaks, Countdowns oder Belohnungen für tägliches Spielen.',
  },
  fiction:
    'Wichtig: NEON und Nyx gibt es nur in diesem Spiel. Meldet sich jemand im echten Leben als ‚Nyx‘ oder ‚NEON‘, ist das ein Fake: blockieren und einer erwachsenen Person zeigen.',
  age: {
    title: 'Altersempfehlung',
    text: 'Ab 10 Jahren, wenn Ihr Kind sicher liest. Wir empfehlen, den Einstieg (Prolog) gemeinsam mit einer erwachsenen Person zu spielen. Nötig sind ein PC oder Laptop mit Tastatur.',
  },
  talk: {
    title: 'Gesprächsanlässe',
    items: [
      '„Woran hast du gemerkt, dass ‚Nyx_offiziell‘ ein Fake war? Ist dir so etwas schon mal passiert?“',
      '„Was würde jemand aus deinem Profil über dich herausfinden?“',
      '„Wollen wir zusammen schauen, ob deine Passwörter stark genug sind?“ (Bitte nicht das Passwort selbst erfragen.)',
      '„Warum ist es nicht okay, das Passwort einer Freundin auszuprobieren, auch wenn es leicht wäre?“',
    ],
  },
  help: {
    title: 'Hilfe bei Problemen im Netz',
    text: 'Nummer gegen Kummer 116 111 (für Kinder und Jugendliche) und 0800 111 0 550 (für Eltern), juuuport.de, jugendschutz.net.',
  },
  legal: {
    title: 'Impressum und Datenschutzerklärung',
    text: '[Platzhalter: Impressum (Anbieterkennzeichnung) und vollständige Datenschutzerklärung müssen vor der Veröffentlichung eingefügt werden. Dieser Abschnitt ist noch nicht rechtsverbindlich ausgefüllt.]',
  },
};
