'use client';

import { useId, useState, type ReactNode } from 'react';
import { atraso, caminho, eixo, linear } from '@/components/escalas';
import { useLargura } from '@/components/useLargura';
import { diaMes, mesCurto, mi, n, n1 } from '@/lib/formato';

type Dica = { x: number; conteudo: ReactNode } | null;

function Tooltip({ dica, largura }: { dica: Dica; largura: number }) {
  if (!dica) return null;
  const w = 170;
  const left = Math.max(0, Math.min(largura - w, dica.x - w / 2));
  return (
    <div className="gl-tip" style={{ left, top: 0, minWidth: 140 }}>
      {dica.conteudo}
    </div>
  );
}

/* ---------------- Minigráfico de tendência ---------------- */
export function Sparkline({ valores, cor }: { valores: number[]; cor: string }) {
  const id = useId().replace(/:/g, '');
  if (valores.length < 2) return <div className="gl-spark" />;
  const W = 120, H = 40;
  const min = Math.min(...valores), max = Math.max(...valores);
  const x = linear(0, valores.length - 1, 2, W - 2);
  const y = linear(min, max, H - 3, 3);
  const pts = valores.map((v, i) => [x(i), y(v)] as [number, number]);
  return (
    <div className="gl-spark" aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} height={H} preserveAspectRatio="none">
        <defs>
          <linearGradient id={`sp${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={cor} stopOpacity=".35" />
            <stop offset="1" stopColor={cor} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="gl-a-fade" d={`${caminho(pts)}L${W - 2},${H}L2,${H}Z`} fill={`url(#sp${id})`} />
        <path className="gl-a-line" pathLength={1} d={caminho(pts)} fill="none" stroke={cor} strokeWidth={2} vectorEffect="non-scaling-stroke" style={{ filter: `drop-shadow(0 0 4px ${cor})` }} />
      </svg>
    </div>
  );
}

/* ---------------- Leads por dia ---------------- */
export function BarrasLeads({ dados, preencher = false }: { dados: { data: string; leads: number; qualificados: number }[]; preencher?: boolean }) {
  const [ref, W, alturaDisponivel] = useLargura<HTMLDivElement>();
  const [dica, setDica] = useState<Dica>(null);
  // Com "preencher", o gráfico ocupa toda a altura livre do cartão (usado na TV).
  const H = preencher ? Math.max(180, Math.round(alturaDisponivel)) : 250, m = { t: 10, r: 6, b: 24, l: 34 };
  const { topo, ticks } = eixo(Math.max(1, ...dados.map((d) => d.leads)) * 1.05);
  const y = linear(0, topo, H - m.b, m.t);
  const banda = (W - m.l - m.r) / Math.max(1, dados.length);
  const bw = banda * 0.66;
  const x = (i: number) => m.l + i * banda + (banda - bw) / 2;
  const ultimo = dados.length - 1;
  const passo = Math.ceil(dados.length / Math.max(2, Math.floor(W / 60)));
  const rx = Math.min(10, bw / 2);
  return (
    <div className={preencher ? 'gl-chart-col' : undefined}>
    <div className={preencher ? 'gl-chart gl-chart-fill' : 'gl-chart'} ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} height={H} role="img" aria-label="Leads por dia no mês, com o dia mais recente em destaque">
        <defs>
          <linearGradient id="glBarBlue" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8fc0ff" /><stop offset="1" stopColor="#3d6fe6" /></linearGradient>
          <linearGradient id="glBarGlass" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".34" /><stop offset="1" stopColor="#fff" stopOpacity=".1" /></linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,.08)" />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end">{n(t)}</text>
          </g>
        ))}
        {dados.map((d, i) =>
          i % passo === 0 || i === ultimo ? (
            <text key={d.data} x={x(i) + bw / 2} y={H - 6} textAnchor="middle">{diaMes(d.data)}</text>
          ) : null,
        )}
        {dados.map((d, i) => (
          <rect key={`l${d.data}`} className="gl-a-bar" style={{ ...atraso(i), filter: i === ultimo ? 'drop-shadow(0 0 14px rgba(106,166,255,.85))' : undefined }}
            x={x(i)} width={bw} y={y(d.leads)} height={y(0) - y(d.leads)} rx={rx}
            fill={i === ultimo ? 'url(#glBarBlue)' : 'url(#glBarGlass)'} stroke={i === ultimo ? 'none' : 'rgba(255,255,255,.18)'} />
        ))}
        {dados.map((d, i) => (
          <rect key={`q${d.data}`} className="gl-a-bar" style={atraso(i + 4)} x={x(i) + bw * 0.25} width={bw * 0.5} y={y(d.qualificados)} height={y(0) - y(d.qualificados)}
            rx={Math.min(6, bw / 4)} fill={i === ultimo ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.45)'} />
        ))}
        {dados.map((d, i) => (
          <rect key={`h${d.data}`} x={m.l + i * banda} width={banda} y={m.t} height={H - m.b - m.t} fill="transparent"
            onPointerEnter={() => setDica({ x: m.l + i * banda + banda / 2, conteudo: (<><div style={{ fontWeight: 600 }}>{diaMes(d.data)}</div><div>Leads: {n(d.leads)}</div><div className="m">Qualificados: {n(d.qualificados)}</div></>) })}
            onPointerLeave={() => setDica(null)} />
        ))}
      </svg>
      <Tooltip dica={dica} largura={W} />
    </div>
      <div className="gl-legend">
        <span><i style={{ background: 'rgba(255,255,255,.3)' }} />Leads</span>
        <span><i style={{ background: 'rgba(255,255,255,.85)' }} />Qualificados</span>
        <span><i style={{ background: '#6aa6ff' }} />Hoje</span>
      </div>
    </div>
  );
}

/* ---------------- TPV acumulado vs meta ---------------- */
export function LinhaTpv({ dados, metaMes, diasMes }: { dados: { data: string; valor: number }[]; metaMes: number; diasMes: number }) {
  const [ref, W] = useLargura<HTMLDivElement>();
  const [dica, setDica] = useState<Dica>(null);
  if (!dados.length) return <div className="gl-chart" ref={ref} />;
  const H = 300, m = { t: 16, r: 110, b: 26, l: 52 };
  const dia = (iso: string) => Number(iso.slice(8, 10));
  const { topo, ticks } = eixo(metaMes * 1.05);
  const x = linear(1, diasMes, m.l, W - m.r);
  const y = linear(0, topo, H - m.b, m.t);
  const pts = dados.map((d) => [x(dia(d.data)), y(d.valor)] as [number, number]);
  const ult = dados[dados.length - 1];
  let yUlt = y(ult.valor);
  const yMeta = y(metaMes);
  if (Math.abs(yUlt - yMeta) < 18) yUlt = yMeta + 18;
  const marcasX = [1, 5, 10, 15, 20, 25, diasMes].filter((d, i, a) => a.indexOf(d) === i && (W > 500 || d % 10 === 0 || d === 1));
  const mesAno = ult.data.slice(5, 7);
  return (
    <div className="gl-chart" ref={ref} style={{ minHeight: 300 }}>
      <svg viewBox={`0 0 ${W} ${H}`} height={H} role="img" aria-label="TPV acumulado no mês comparado à linha da meta">
        <defs>
          <linearGradient id="glTpv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8fc0ff" stopOpacity=".45" /><stop offset="1" stopColor="#8fc0ff" stopOpacity="0" /></linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,.08)" />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end">{n(t / 1e6)} mi</text>
          </g>
        ))}
        {marcasX.map((d) => (
          <text key={d} x={x(d)} y={H - 6} textAnchor="middle">{String(d).padStart(2, '0')}/{mesAno}</text>
        ))}
        <line className="gl-a-fade" x1={x(1)} y1={y(0)} x2={x(diasMes)} y2={yMeta} stroke="rgba(255,255,255,.55)" strokeDasharray="6 6" strokeWidth={1.5} />
        <path className="gl-a-fade" d={`${caminho(pts)}L${pts[pts.length - 1][0]},${y(0)}L${pts[0][0]},${y(0)}Z`} fill="url(#glTpv)" />
        <path className="gl-a-line" pathLength={1} d={caminho(pts)} fill="none" stroke="#8fc0ff" strokeWidth={3} style={{ filter: 'drop-shadow(0 0 8px rgba(106,166,255,.9))' }} />
        <circle className="gl-a-pop" cx={x(dia(ult.data))} cy={y(ult.valor)} r={6} fill="#fff" style={{ filter: 'drop-shadow(0 0 8px #8fc0ff)' }} />
        <text x={x(dia(ult.data)) + 10} y={yUlt + 4} style={{ fill: '#fff', fontWeight: 600 }}>R$ {mi(ult.valor)}</text>
        <text x={x(diasMes) + 6} y={yMeta + 4}>Meta {n(metaMes / 1e6)} mi</text>
        {dados.map((d) => (
          <rect key={d.data} x={x(dia(d.data)) - (x(2) - x(1)) / 2} width={x(2) - x(1)} y={m.t} height={H - m.t - m.b} fill="transparent"
            onPointerEnter={() => setDica({ x: x(dia(d.data)), conteudo: (<><div style={{ fontWeight: 600 }}>{diaMes(d.data)}</div><div>Realizado: R$ {mi(d.valor)}</div><div className="m">Meta no dia: R$ {mi((metaMes * dia(d.data)) / diasMes)}</div></>) })}
            onPointerLeave={() => setDica(null)} />
        ))}
      </svg>
      <Tooltip dica={dica} largura={W} />
    </div>
  );
}

/* ---------------- Anel de meta ---------------- */
export function Anel({ valor, marca, titulo, cores, decimais = 0, indice = 0 }: { valor: number; marca: number; titulo: string; cores: [string, string]; decimais?: number; indice?: number }) {
  const id = useId().replace(/:/g, '');
  const R = 32, C = 2 * Math.PI * R;
  return (
    <div className="gl-ring" style={atraso(indice)}>
      <svg viewBox="0 0 80 80" role="img" aria-label={`${titulo}: ${decimais ? n1(valor) : n(valor)}%`}>
        <defs>
          <linearGradient id={`an${id}`}><stop offset="0" stopColor={cores[0]} /><stop offset="1" stopColor={cores[1]} /></linearGradient>
        </defs>
        <circle cx={40} cy={40} r={R} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth={8} />
        <circle className="gl-a-ring" cx={40} cy={40} r={R} fill="none" stroke={`url(#an${id})`} strokeWidth={8} strokeLinecap="round" pathLength={100}
          strokeDasharray={`${Math.min(100, valor)} 100`} transform="rotate(-90 40 40)" style={{ filter: `drop-shadow(0 0 6px ${cores[1]})` }} />
        <circle cx={40} cy={40} r={R} fill="none" stroke="rgba(255,255,255,.85)" strokeWidth={2} strokeDasharray={`1.5 ${C}`} strokeDashoffset={-C * (marca / 100)} transform="rotate(-90 40 40)" />
      </svg>
      <div>
        <div style={{ fontSize: 'clamp(18px,1.6cqw,30px)', fontWeight: 600 }}>{decimais ? n1(valor) : n(valor)}%</div>
        <div className="t">{titulo}</div>
        <div className="s">{n1(marca)}% do mês decorrido</div>
      </div>
    </div>
  );
}

/* ---------------- Barras horizontais ---------------- */
export function BarrasH({ itens, formato = n, mostrarPct = false, estilo = 'gl' }: {
  itens: { rotulo: string; valor: number; cor: string }[];
  formato?: (v: number) => string;
  mostrarPct?: boolean;
  estilo?: 'gl' | 'ceo';
}) {
  const max = Math.max(1, ...itens.map((i) => i.valor));
  const total = itens.reduce((s, i) => s + i.valor, 0) || 1;
  const c = estilo === 'gl' ? { lista: 'gl-bars', linha: 'gl-brow', trilha: 'gl-btrack', valor: 'gl-bval' } : { lista: 'ceo-bars', linha: 'ceo-brow', trilha: 'ceo-btrack', valor: 'ceo-bval' };
  return (
    <div className={c.lista}>
      {itens.map((it, i) => (
        <div className={c.linha} key={it.rotulo} style={atraso(i)}>
          <div>{it.rotulo}</div>
          <div className={c.trilha}>
            <span className="gl-a-w" style={{ ...atraso(i), width: `${(it.valor / max) * 100}%`, background: it.cor, boxShadow: `0 0 12px ${it.cor}` }} />
          </div>
          <div className={c.valor} style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
            <span>{formato(it.valor)}</span>
            {mostrarPct && <span className="ceo-label">· {n(Math.round((it.valor / total) * 100))}%</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Receita x despesa por mês ---------------- */
export function BarrasFinanceiro({ dados }: { dados: { mes: string; receita: number; despesa: number; resultado: number; margemPct: number }[] }) {
  const [ref, W] = useLargura<HTMLDivElement>();
  const [dica, setDica] = useState<Dica>(null);
  const H = 280, m = { t: 12, r: 8, b: 26, l: 60 };
  const { topo, ticks } = eixo(Math.max(1, ...dados.map((d) => Math.max(d.receita, d.despesa))) * 1.05, 5);
  const y = linear(0, topo, H - m.b, m.t);
  const banda = (W - m.l - m.r) / Math.max(1, dados.length);
  const grupo = banda * 0.72, bw = grupo / 2 - 2;
  const x0 = (i: number) => m.l + i * banda + (banda - grupo) / 2;
  const passo = Math.ceil(dados.length / Math.max(3, Math.floor(W / 64)));
  return (
    <div className="ceo-chart" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} height={H} role="img" aria-label="Receita e despesa por mês nos últimos 12 meses">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,.08)" />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" style={{ fill: 'var(--gl-muted)', fontSize: 12 }}>{n(t / 1000)} mil</text>
          </g>
        ))}
        {dados.map((d, i) => (
          <g key={d.mes}>
            {i % passo === 0 && <text x={x0(i) + grupo / 2} y={H - 6} textAnchor="middle" style={{ fill: 'var(--gl-muted)', fontSize: 12 }}>{mesCurto(d.mes)}</text>}
            <rect className="gl-a-bar" style={{ ...atraso(i), filter: 'drop-shadow(0 0 8px rgba(106,166,255,.7))' }} x={x0(i)} width={bw} y={y(d.receita)} height={y(0) - y(d.receita)} rx={Math.min(6, bw / 2)} fill="#6aa6ff" />
            <rect className="gl-a-bar" style={atraso(i + 2)} x={x0(i) + bw + 4} width={bw} y={y(d.despesa)} height={y(0) - y(d.despesa)} rx={Math.min(6, bw / 2)} fill="rgba(255,255,255,.28)" />
            <rect x={m.l + i * banda} width={banda} y={m.t} height={H - m.t - m.b} fill="transparent"
              onPointerEnter={() => setDica({ x: m.l + i * banda + banda / 2, conteudo: (<><div style={{ fontWeight: 600 }}>{mesCurto(d.mes)}</div><div>Receita: R$ {n(d.receita)}</div><div>Despesa: R$ {n(d.despesa)}</div><div className="m">Resultado: R$ {n(d.resultado)} ({n1(d.margemPct)}%)</div></>) })}
              onPointerLeave={() => setDica(null)} />
          </g>
        ))}
      </svg>
      <Tooltip dica={dica} largura={W} />
      <div className="ceo-legend">
        <span><i style={{ background: '#6aa6ff' }} />Receita</span>
        <span><i style={{ background: 'rgba(255,255,255,.28)' }} />Despesa</span>
      </div>
    </div>
  );
}

/* ---------------- CAC por mês ---------------- */
export function LinhaCac({ dados }: { dados: { mes: string; cac: number }[] }) {
  const [ref, W] = useLargura<HTMLDivElement>();
  const [dica, setDica] = useState<Dica>(null);
  if (!dados.length) return <div className="ceo-chart" ref={ref} />;
  const H = 240, m = { t: 18, r: 16, b: 26, l: 60 };
  const { topo, ticks } = eixo(Math.max(...dados.map((d) => d.cac)) * 1.15);
  const passoX = (W - m.l - m.r) / dados.length;
  const x = (i: number) => m.l + passoX * (i + 0.5);
  const y = linear(0, topo, H - m.b, m.t);
  const pts = dados.map((d, i) => [x(i), y(d.cac)] as [number, number]);
  const ult = dados[dados.length - 1];
  const passo = Math.ceil(dados.length / Math.max(3, Math.floor(W / 64)));
  return (
    <div className="ceo-chart" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} height={H} role="img" aria-label="CAC por mês nos últimos 12 meses">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,.08)" />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" style={{ fill: 'var(--gl-muted)', fontSize: 12 }}>R$ {n(t)}</text>
          </g>
        ))}
        {dados.map((d, i) => i % passo === 0 && <text key={d.mes} x={x(i)} y={H - 6} textAnchor="middle" style={{ fill: 'var(--gl-muted)', fontSize: 12 }}>{mesCurto(d.mes)}</text>)}
        <path className="gl-a-line" pathLength={1} d={caminho(pts)} fill="none" stroke="#8fc0ff" strokeWidth={3} style={{ filter: 'drop-shadow(0 0 8px rgba(106,166,255,.9))' }} />
        {pts.map(([px, py], i) => <circle key={i} className="gl-a-pop" cx={px} cy={py} r={4} fill="#fff" />)}
        <text x={x(dados.length - 1)} y={y(ult.cac) - 10} textAnchor="end" style={{ fill: '#fff', fontSize: 12 }}>R$ {n(ult.cac)}</text>
        {dados.map((d, i) => (
          <rect key={`h${d.mes}`} x={m.l + i * passoX} width={passoX} y={m.t} height={H - m.t - m.b} fill="transparent"
            onPointerEnter={() => setDica({ x: x(i), conteudo: (<><div style={{ fontWeight: 600 }}>{mesCurto(d.mes)}</div><div>CAC: R$ {n(d.cac)}</div></>) })}
            onPointerLeave={() => setDica(null)} />
        ))}
      </svg>
      <Tooltip dica={dica} largura={W} />
    </div>
  );
}
