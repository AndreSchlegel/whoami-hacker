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
};
