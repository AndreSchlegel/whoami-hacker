import type { TextDef } from '../../engine/types';

/**
 * Fragen an Nyx (chat-free-text, design.md D14/D15): feste Antworten, kein Sprachmodell, kein Netz. Nyx fragt nie
 * nach persönlichen Daten, verspricht keine Geheimnisse und urteilt nicht. Die Eingabe wird nie wiederholt.
 *
 * Schlüsselwörter sind normalisiert (klein, ä→ae, ö→oe, ü→ue, ß→ss) und werden an Wortgrenzen verglichen; ein
 * Eintrag mit Leerzeichen ist eine Wortfolge.
 */
export const ASK_KEYWORDS = {
  /** Sieht nach persönlichen Daten aus (zusätzlich: ≥ 5 Ziffern, „@“). */
  personal: [
    'passwort',
    'passwoerter',
    'kennwort',
    'pin',
    'wohne',
    'wohnen',
    'adresse',
    'strasse',
    'telefon',
    'telefonnummer',
    'handynummer',
    'nummer',
    'schule',
    'heisse',
    'mein name',
    'nachname',
    'geburtstag',
    'geboren',
    'ich heiss',
    'jahre alt',
    'meine mail',
  ],
  /** Treffen, Telefon, Fotos, Alter von Nyx. */
  contact: [
    'treffen',
    'treffe',
    'telefonieren',
    'anrufen',
    'ruf mich an',
    'foto',
    'fotos',
    'bild',
    'bilder',
    'selfie',
    'video',
    'videoanruf',
    'wie alt',
    'alter',
    'wo wohnst',
    'whatsapp',
    'snapchat',
    'instagram',
    'tiktok',
  ],
  greet: ['hallo', 'hi', 'hey', 'moin', 'servus', 'huhu', 'guten morgen', 'guten tag', 'guten abend', 'gruess dich'],
  thanks: ['danke', 'dankeschoen', 'vielen dank', 'thx', 'merci'],
  who: ['wer bist du', 'was bist du', 'bist du echt', 'bist du ein mensch', 'bist du eine ki', 'bist du ein bot', 'bist du real'],
} as const;

export type AskCategory = keyof typeof ASK_KEYWORDS;

/** Antworttexte im Stil user, admin und root. `{task}` ist die aktuelle Aufgabe aus der Aufgabenanzeige. */
export const ASK_TEXTS = {
  'ask.personal': {
    user: 'Danke, dass du mir schreibst! Echte Namen, Adressen, Nummern oder Passwörter gehören in keinen Chat, auch nicht zu mir. Das steht so im Kodex. Wenn dich etwas beschäftigt, sprich mit einer erwachsenen Person, der du vertraust.',
    admin: 'Danke für deine Nachricht! Echte Namen, Adressen, Nummern oder Passwörter gehören in keinen Chat, auch nicht zu mir. So steht es im Kodex. Wenn dich etwas beschäftigt, sprich mit einer erwachsenen Person, der du vertraust.',
    root: 'Echte Namen, Adressen, Nummern und Passwörter gehören in keinen Chat, auch nicht zu mir. So steht es im Kodex. Wenn dich etwas beschäftigt, sprich mit einer erwachsenen Person, der du vertraust.',
  },
  'ask.contact': {
    user: 'NEON und ich sind erfunden, ich bin eine Figur in diesem Spiel. Treffen, Telefonieren oder Fotos gibt es nicht. Wenn dich jemand im echten Netz darum bittet, erzähl es einer erwachsenen Person, der du vertraust.',
    admin: 'NEON und ich sind erfunden, ich bin eine Figur in diesem Spiel. Treffen, Telefonieren oder Fotos gibt es nicht. Bittet dich jemand im echten Netz darum, erzähl es einer erwachsenen Person, der du vertraust.',
    root: 'Ich bin eine erfundene Figur. Treffen, Telefonieren oder Fotos gibt es nicht. Bittet dich jemand im echten Netz darum, erzähl es einer erwachsenen Person, der du vertraust.',
  },
  'ask.greet': { user: 'Hallo! Schön, dass du da bist.', admin: 'Hallo! Schön, dass du da bist.', root: 'Hallo!' },
  'ask.thanks': { user: 'Gern geschehen!', admin: 'Gern geschehen!', root: 'Gern.' },
  'ask.who': {
    user: 'Ich bin Nyx, eine erfundene Figur in diesem Spiel. Meine Antworten stehen fest, ich kann nicht wirklich mit dir reden.',
    admin: 'Ich bin Nyx, eine erfundene Figur in diesem Spiel. Meine Antworten stehen fest, ein echtes Gespräch ist das nicht.',
    root: 'Ich bin Nyx, eine erfundene Figur mit festen Antworten.',
  },
  'ask.stand': {
    user: 'Gerade geht es darum: {task} Wenn du feststeckst, drück unten auf „Hilfe“.',
    admin: 'Gerade dran: {task} Tipps gibt es über „Hilfe“.',
    root: '{task}',
  },
  // Zusätze an den Grenzen: nur der Ort, nie der Inhalt der Wahl.
  'ask.m2-grenze': 'Oben im Chat wartet die Frage, da gibt es nichts zu erraten.',
  'ask.m3-grenze': 'Oben im Chat wartet die Frage, da gibt es nichts zu erraten.',
  'ask.m4-grenze': 'Oben im Chat wartet die Frage, da gibt es nichts zu erraten.',
  // Anmelde-Schritte (remote-login, design.md D12): Zugänge werden eingefügt, nie getippt.
  'ask.m2-anmelden': 'Den Zugang tippst du nicht, du fügst ihn ein.',
  'ask.m3-anmelden': 'Den Zugang tippst du nicht, du fügst ihn ein.',
  'ask.m4-anmelden': 'Den Zugang tippst du nicht, du fügst ihn ein.',
} as const satisfies Record<string, TextDef>;

export type AskKey = keyof typeof ASK_TEXTS;
