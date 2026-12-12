/**
 * Export-Code = Base64url(JSON) + "." + CRC32 (hex).
 * Die Prüfsumme erkennt Tippfehler und Veränderungen; sie ist KEIN Sicherheitsmerkmal.
 */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const b of bytes) crc = CRC_TABLE[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function encodeSave(data: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  return `${toBase64Url(bytes)}.${crc32(bytes).toString(16).padStart(8, '0')}`;
}

export class InvalidCodeError extends Error {}

/** Wirft `InvalidCodeError`, wenn der Code nicht gelesen werden kann. */
export function decodeSave(code: string): unknown {
  const trimmed = code.replace(/\s+/g, '');
  const dot = trimmed.lastIndexOf('.');
  if (dot <= 0) throw new InvalidCodeError('Kein Trennzeichen');
  const body = trimmed.slice(0, dot);
  const sum = trimmed.slice(dot + 1);
  if (!/^[A-Za-z0-9_-]+$/.test(body) || !/^[0-9a-f]{8}$/.test(sum)) {
    throw new InvalidCodeError('Ungültige Zeichen');
  }
  let bytes: Uint8Array;
  try {
    bytes = fromBase64Url(body);
  } catch {
    throw new InvalidCodeError('Kein Base64');
  }
  if (crc32(bytes).toString(16).padStart(8, '0') !== sum) {
    throw new InvalidCodeError('Prüfsumme stimmt nicht');
  }
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new InvalidCodeError('Kein JSON');
  }
}
