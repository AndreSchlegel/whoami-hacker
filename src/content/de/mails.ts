import type { TextDef } from '../../engine/types';

export interface MailDef {
  id: string;
  from: string;
  subject: string;
  body: TextDef;
  /** Erlaubnis-Block, hervorgehoben dargestellt. */
  permission?: string;
  action?: { label: string; doneLabel: string };
}

export const MAILS: Record<string, MailDef> = {
  auftrag: {
    id: 'auftrag',
    from: 'Nyx <nyx@neon-kollektiv.example>',
    subject: 'Dein Aufnahmetest',
    body: {
      user: 'Hi {name}! Dein Test: Find heraus, ob das Passwort von Mikas Testkonto sicher ist. Die Erlaubnis dafür steht unten.',
      admin:
        'Hi {name}!\n\nWillkommen auf deinem Laptop. Zeit für deinen Aufnahmetest: Find heraus, ob das Passwort von Mikas Konto auf unserem Übungsserver sicher ist.\n\nWichtig: Wir hacken nur mit Erlaubnis. Deshalb bekommst du sie schriftlich – siehe unten.',
      root:
        'Hi {name}!\n\nWillkommen auf deinem Laptop. Zeit für deinen Aufnahmetest: Find heraus, ob das Passwort von Mikas Konto auf unserem Übungsserver sicher ist.\n\nWichtig: Wir hacken nur mit Erlaubnis. Deshalb bekommst du sie schriftlich – siehe unten. Profis nennen so etwas „Scope“: Es ist genau festgelegt, was getestet werden darf und was nicht.',
    },
    permission:
      'ERLAUBNIS\nIch, Nyx (NEON), erlaube dir, das Testkonto „mika.sonnberg“ auf dem NEON-Übungsserver zu testen. Mika ist eine erfundene Person – ich habe das Konto für diesen Test angelegt.\nZiel: herausfinden, ob Mikas Passwort sicher ist.\nNicht erlaubt: andere Konten oder Server.',
    action: { label: 'Auftrag annehmen', doneLabel: 'Auftrag angenommen ✔' },
  },
  // Mission 2: Frau Demir (erwachsen, leitet die AG) bittet NEON um Hilfe; Nyx leitet weiter (design.md D1).
  // Pfadangabe je Stil (O1): user/admin nennen den Ordner, root nur „bei den Orga-Sachen“.
  'ag-anfrage': {
    id: 'ag-anfrage',
    from: 'Nyx <nyx@neon-kollektiv.example>',
    subject: 'Hilfe für die Schülerzeitungs-AG',
    body: {
      user: 'Hi {name}! Frau Demir leitet die Schülerzeitungs-AG. Ihr Laptop ist langsam, der Lüfter laut, und dauernd gehen „Gratis-Skins!“-Fenster auf. Ihre Notizen liegen unter Dokumente → AG-Orga. Die Erlaubnis steht unten.',
      admin:
        'Hi {name}!\n\nFrau Demir leitet die Schülerzeitungs-AG und bittet uns um Hilfe:\n\n„Unser AG-Laptop ist seit Tagen sehr langsam, der Lüfter rauscht, und dauernd gehen ‚Gratis-Skins!‘-Fenster auf. Meine Notizen dazu liegen unter Dokumente → AG-Orga.“\n\nDie Erlaubnis steht unten. Lies sie genau, sie legt fest, was wir dürfen.',
      root:
        'Hi {name}!\n\nFrau Demir leitet die Schülerzeitungs-AG und bittet uns um Hilfe:\n\n„Unser AG-Laptop ist seit Tagen sehr langsam, der Lüfter rauscht, und dauernd gehen ‚Gratis-Skins!‘-Fenster auf. Meine Notizen dazu liegen irgendwo bei unseren Orga-Sachen.“\n\nDie Erlaubnis steht unten. Profis nennen das Scope: Was nicht drinsteht, machen wir nicht.',
    },
    permission:
      'ERLAUBNIS von Frau Demir (Leitung der Schülerzeitungs-AG)\nErlaubt: den AG-Laptop „ag-pc“ untersuchen, Dateien und Programme ansehen, verdächtige Programme anhalten.\nNicht erlaubt: Dateien löschen ohne Rücksprache. Private Ordner einzelner Mitglieder ohne deren Zustimmung öffnen.',
    action: { label: 'Auftrag annehmen', doneLabel: 'Auftrag angenommen ✔' },
  },
};
