# fake-desktop

## ADDED Requirements

### Requirement: App Prüfstand
Der Desktop SHALL die App „Prüfstand“ anbieten, sobald Mission 6 sie freischaltet, und nicht vorher. Sie MUST bis zum ersten Öffnen „Neu“ tragen und auf dem eigenen Laptop laufen. Verhalten und Bedienung legt `app-pruefstand` fest.

#### Scenario: Freischalten
- **WHEN** in Mission 6 der Schritt „Profil“ beginnt
- **THEN** erscheint das Symbol „Prüfstand“ mit „Neu“, und ein Tipp nennt genau dieses Ziel

#### Scenario: Voller Desktop
- **WHEN** alle Apps freigeschaltet sind und das Fenster 1280 × 800 groß ist
- **THEN** ist das Symbol „Prüfstand“ ohne Überlappung sichtbar und per Tastatur erreichbar
