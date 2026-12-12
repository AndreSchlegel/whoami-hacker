export interface ClueDef {
  id: string;
  /** Beschriftung der Karte auf der Pinnwand. */
  label: string;
  /** Was die Karte im Baukasten beisteuert. */
  token: string;
  /** Woher der Hinweis stammt. */
  source: string;
}

/** Hinweise in Mikas Profil. Lösungsrelevant: kruemel, einzug. Alle anderen sind Ablenker. */
export const CLUES: Record<string, ClueDef> = {
  kruemel: { id: 'kruemel', label: 'Hund: Krümel', token: 'Krümel', source: 'Post „Mein Krümel pennt schon wieder“' },
  einzug: {
    id: 'einzug',
    label: 'Krümel kam „vor 10 Jahren“ (Post vom 14.03.2024)',
    token: '2024',
    source: 'Post vom 14.03.2024',
  },
  verein: { id: 'verein', label: 'Verein: FC Neonstadt', token: 'FCNeonstadt', source: 'Profil-Bio' },
  schule: { id: 'schule', label: 'Schule: Lichtenberg-Schule', token: 'Lichtenberg', source: 'Profil-Bio' },
  pizza: { id: 'pizza', label: 'Mag Pizza', token: 'Pizza', source: 'Post „Pizza-Freitag“' },
  geburtstag: {
    id: 'geburtstag',
    label: '15. Geburtstag am 02.09.2024',
    token: '0209',
    source: 'Post vom 02.09.2024',
  },
};
