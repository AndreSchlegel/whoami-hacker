/** Farbabstände für Tests (chat-presentation D19, add-neon-optik D4): CIE76 normal und unter simulierter Farbfehlsichtigkeit. */
/** Farbfehlsichtigkeit (Machado et al. 2009, Schweregrad 1) in linearem sRGB. */
const CVD = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
const lin = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
export const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255)];
};
const sim = (l: number[], m: number[][]) => m.map((row) => Math.min(1, Math.max(0, row[0] * l[0] + row[1] * l[1] + row[2] * l[2])));
function lab([r, g, b]: number[]) {
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export const dE = (a: number[], b: number[]) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
/** Kleinster Abstand (CIE76) normal und unter den drei Simulationen. */
export const minDE = (a: string, b: string) => Math.min(dE(rgb(a), rgb(b)), ...Object.values(CVD).map((m) => dE(sim(rgb(a), m), sim(rgb(b), m))));
/** Abstand zweier Hex-Farben bei normalem Sehen. */
export const dEHex = (a: string, b: string) => dE(rgb(a), rgb(b));
