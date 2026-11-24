const n0 = new Intl.NumberFormat('pt-BR');
const n1f = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n2f = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const n = (v: number) => n0.format(v);
export const n1 = (v: number) => n1f.format(v);
export const n2 = (v: number) => n2f.format(v);
export const sinal = (v: number, f: (x: number) => string = n) => (v > 0 ? '+' : v < 0 ? '-' : '') + f(Math.abs(v));
export const mi = (v: number) => n1(v / 1e6) + ' mi';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
/** "2026-10" → "out/26" */
export const mesCurto = (aaaamm: string) => {
  const [a, m] = aaaamm.split('-');
  return `${MESES[Number(m) - 1]}/${a.slice(2)}`;
};
/** "2026-11-23" → "23/11" (sem passar por fuso horário) */
export const diaMes = (iso: string) => {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
};
/** "2026-11-23" → "23/11/2026" */
export const dataBR = (iso: string) => {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
};
/** Diferença em dias entre duas datas AAAA-MM-DD. */
export const diasEntre = (deIso: string, ateIso: string) =>
  Math.round((Date.UTC(...partes(ateIso)) - Date.UTC(...partes(deIso))) / 864e5);
const partes = (iso: string): [number, number, number] => {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  return [a, m - 1, d];
};
