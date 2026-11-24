import type { CSSProperties } from 'react';
// Escalas simples para os gráficos (sem dependências externas).
export const linear = (d0: number, d1: number, r0: number, r1: number) => (v: number) =>
  d1 === d0 ? r0 : r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);

/** Topo "redondo" do eixo e as marcas, com cerca de `marcas` divisões. */
export function eixo(max: number, marcas = 4) {
  if (max <= 0) return { topo: 1, ticks: [0, 1] };
  const bruto = max / marcas;
  const mag = Math.pow(10, Math.floor(Math.log10(bruto)));
  const passo = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((p) => p >= bruto) ?? 10 * mag;
  const topo = Math.ceil(max / passo) * passo;
  const ticks: number[] = [];
  for (let v = 0; v <= topo + passo / 2; v += passo) ticks.push(Math.round(v * 1e6) / 1e6);
  return { topo, ticks };
}

export const caminho = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');

/** Estilo com variável CSS de atraso da animação. */
export const atraso = (i: number) => ({ ['--i' as string]: i }) as CSSProperties;
