/**
 * Export-Code, zwei Formate:
 * - Format 1 (alt): `Base64url(JSON).CRC32` (hex), synchron: `encodeSave` / `decodeSave`.
 * - Format 2: `2.Base64url(deflate-raw(JSON)).CRC32` (hex, über das unkomprimierte JSON), asynchron:
 *   `encodeCode` / `decodeCode`. Kürzer um etwa zwei Drittel.
 * Die Prüfsumme erkennt Tippfehler und Veränderungen; sie ist KEIN Sicherheitsmerkmal.
 */

/** Obergrenze für das entpackte JSON (Schutz vor Zip-Bomben); ein voller Spielstand hat deutlich unter 100 KB. */
export const MAX_INFLATED_BYTES = 262_144;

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

export class InvalidCodeError extends Error {
  /** `userFacing`: Die Meldung ist verständlich und darf Spielenden gezeigt werden (sonst nur eine allgemeine Meldung). */
  constructor(message: string, readonly userFacing = false) {
    super(message);
  }
}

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

// ---- Format 2 (komprimiert) ------------------------------------------------

const hex = (n: number) => n.toString(16).padStart(8, '0');

export function compressionAvailable(): boolean {
  return typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
}

async function pump(bytes: Uint8Array, stream: { writable: WritableStream; readable: ReadableStream<Uint8Array> }, limit: number): Promise<Uint8Array> {
  const writer = stream.writable.getWriter();
  const reader = stream.readable.getReader();
  // Eingabe in kleinen Stücken schreiben und parallel lesen: Ein einzelner großer Chunk würde sonst
  // vollständig entpackt, bevor das Limit überhaupt geprüft wird.
  const feed = (async () => {
    for (let at = 0; at < bytes.length; at += 1024) {
      await writer.ready;
      await writer.write(bytes.subarray(at, at + 1024) as BufferSource);
    }
    await writer.close();
  })();
  feed.catch(() => {}); // Fehler tauchen beim Lesen wieder auf; hier nur Unhandled Rejections verhindern.
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > limit) throw new InvalidCodeError('Der Code ist zu groß.', true);
      chunks.push(value);
    }
  } catch (e) {
    await reader.cancel().catch(() => {});
    writer.abort().catch(() => {});
    throw e;
  }
  await feed;
  const out = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/** Erzeugt einen Export-Code. Ohne `CompressionStream` im Browser fällt er auf Format 1 zurück. */
export async function encodeCode(data: unknown): Promise<string> {
  if (!compressionAvailable()) return encodeSave(data);
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let packed: Uint8Array;
  try {
    packed = await pump(bytes, new CompressionStream('deflate-raw'), Number.POSITIVE_INFINITY);
  } catch {
    return encodeSave(data); // Komprimieren schlägt fehl: lieber der längere Code als kein Code.
  }
  return `2.${toBase64Url(packed)}.${hex(crc32(bytes))}`;
}

/** Liest Format 1 und 2. Wirft `InvalidCodeError`, wenn der Code nicht gelesen werden kann. */
export async function decodeCode(code: string): Promise<unknown> {
  const trimmed = code.replace(/\s+/g, '');
  if (!trimmed.startsWith('2.')) return decodeSave(trimmed);
  const rest = trimmed.slice(2);
  const dot = rest.lastIndexOf('.');
  if (dot <= 0) throw new InvalidCodeError('Kein Trennzeichen');
  const body = rest.slice(0, dot);
  const sum = rest.slice(dot + 1);
  if (!/^[A-Za-z0-9_-]+$/.test(body) || !/^[0-9a-f]{8}$/.test(sum)) throw new InvalidCodeError('Ungültige Zeichen');
  if (!compressionAvailable()) {
    throw new InvalidCodeError('Dieser Code braucht einen neueren Browser (Browser zu alt).', true);
  }
  let packed: Uint8Array;
  try {
    packed = fromBase64Url(body);
  } catch {
    throw new InvalidCodeError('Kein Base64');
  }
  let bytes: Uint8Array;
  try {
    bytes = await pump(packed, new DecompressionStream('deflate-raw'), MAX_INFLATED_BYTES);
  } catch (e) {
    if (e instanceof InvalidCodeError) throw e;
    throw new InvalidCodeError('Entpacken fehlgeschlagen');
  }
  if (hex(crc32(bytes)) !== sum) throw new InvalidCodeError('Prüfsumme stimmt nicht');
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new InvalidCodeError('Kein JSON');
  }
}
