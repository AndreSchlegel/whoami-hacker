import { describe, expect, it } from 'vitest';
import { ALLOWED_HOSTS, isAllowedLink, linkHost } from './links';

describe('Lexikon: Link-Whitelist', () => {
  it('erlaubt https auf allen Whitelist-Hosts', () => {
    for (const host of ALLOWED_HOSTS) expect(isAllowedLink(`https://${host}/wiki/Test`), host).toBe(true);
  });

  it('lehnt http ab', () => {
    expect(isAllowedLink('http://de.wikipedia.org/wiki/Passwort')).toBe(false);
  });

  it('lehnt fremde Hosts und Subdomain-Tricks ab', () => {
    expect(isAllowedLink('https://example.com/')).toBe(false);
    expect(isAllowedLink('https://de.wikipedia.org.example.com/wiki/Passwort')).toBe(false);
    expect(isAllowedLink('https://evil-de.wikipedia.org/')).toBe(false);
    expect(isAllowedLink('https://wikipedia.org/')).toBe(false);
  });

  it('lehnt Query-Parameter, Benutzerinfo und Ports ab', () => {
    expect(isAllowedLink('https://de.wikipedia.org/wiki/Passwort?utm_source=x')).toBe(false);
    expect(isAllowedLink('https://de.wikipedia.org/wiki/Passwort?')).toBe(false);
    expect(isAllowedLink('https://user:pw@de.wikipedia.org/wiki/Passwort')).toBe(false);
    expect(isAllowedLink('https://user@de.wikipedia.org/wiki/Passwort')).toBe(false);
    expect(isAllowedLink('https://de.wikipedia.org:8443/wiki/Passwort')).toBe(false);
  });

  it('lehnt ungültige und andere Schemata ab', () => {
    expect(isAllowedLink('kein link')).toBe(false);
    expect(isAllowedLink('javascript:alert(1)')).toBe(false);
    expect(isAllowedLink('//de.wikipedia.org/wiki/Passwort')).toBe(false);
  });

  it('zeigt die Domain an', () => {
    expect(linkHost('https://www.internet-abc.de/kinder/lexikon/p/passwort/')).toBe('www.internet-abc.de');
  });
});
