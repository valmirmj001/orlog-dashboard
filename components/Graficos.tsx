'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import { atraso, caminho, eixo, linear } from '@/components/escalas';
import { useLargura } from '@/components/useLargura';
import { diaMes, mesCurto, mi, n, n1, n2 } from '@/lib/formato';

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
export function Anel({ valor, marca, titulo, cores, decimais = 0, indice = 0, sub }: { valor: number; marca: number; titulo: string; cores: [string, string]; decimais?: number; indice?: number; sub?: string }) {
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
        <div className="s">{sub ?? `${n1(marca)}% do mês decorrido`}</div>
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

/* ---------------- Consumo mensal de um serviço cobrado por uso ---------------- */
export function BarrasConsumo({ historico, previsao, cor = '#5ee0f2' }: {
  historico: { mes: string; valor: number; calculado?: boolean }[];
  previsao?: { mes: string; valor: number };
  cor?: string;
}) {
  const [ref, W] = useLargura<HTMLDivElement>();
  const [dica, setDica] = useState<Dica>(null);
  const barras = [...historico.map((h) => ({ ...h, prev: false })), ...(previsao ? [{ ...previsao, calculado: false, prev: true }] : [])];
  const H = 280, m = { t: 44, r: 8, b: 30, l: 56 };
  const { topo, ticks } = eixo(Math.max(1, ...barras.map((b) => b.valor)) * 1.08, 4);
  const y = linear(0, topo, H - m.b, m.t);
  const banda = (W - m.l - m.r) / Math.max(1, barras.length);
  const bw = Math.min(64, banda * 0.56);
  const xc = (i: number) => m.l + i * banda + banda / 2;
  const media = historico.reduce((t, h) => t + h.valor, 0) / Math.max(1, historico.length);
  const brl = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <div className="ceo-chart" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} height={H} role="img" aria-label="Gasto mensal e previsão do mês corrente">
        <defs>
          <pattern id="gl-hachura" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" fill={cor} fillOpacity=".12" /><line x1="0" y1="0" x2="0" y2="7" stroke={cor} strokeOpacity=".55" strokeWidth="2" />
          </pattern>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,.08)" />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" style={{ fill: 'var(--gl-muted)', fontSize: 12 }}>{t >= 1000 ? `${n1(t / 1000)} mil` : n(t)}</text>
          </g>
        ))}
        <line x1={m.l} x2={W - m.r} y1={y(media)} y2={y(media)} stroke="rgba(255,255,255,.45)" strokeDasharray="4 5" />
        
        {barras.map((b, i) => {
          const ant = barras[i - 1];
          const varPct = ant ? ((b.valor - ant.valor) / ant.valor) * 100 : null;
          return (
            <g key={b.mes}>
              <rect className="gl-a-bar" style={atraso(i)} x={xc(i) - bw / 2} width={bw} y={y(b.valor)} height={y(0) - y(b.valor)} rx={6}
                fill={b.prev ? 'url(#gl-hachura)' : cor} fillOpacity={b.prev ? 1 : b.calculado ? 0.45 : 0.85} stroke={b.prev ? cor : 'none'} strokeDasharray={b.prev ? '5 4' : undefined} />
              <text x={xc(i)} y={y(b.valor) - 22} textAnchor="middle" style={{ fill: '#fff', fontSize: 12, fontWeight: 600 }}>{b.prev ? '≈ ' : ''}{n1(b.valor / 1000)} mil</text>
              {varPct !== null && (
                <text x={xc(i)} y={y(b.valor) - 8} textAnchor="middle" style={{ fill: varPct > 0 ? '#ff9db0' : '#4ade9a', fontSize: 11, fontWeight: 600 }}>
                  {varPct > 0 ? '▲' : '▼'} {n1(Math.abs(varPct))}%
                </text>
              )}
              <text x={xc(i)} y={H - 10} textAnchor="middle" style={{ fill: b.prev ? cor : 'var(--gl-muted)', fontSize: 12 }}>{mesCurto(b.mes)}{b.prev ? ' · prev.' : ''}</text>
              <rect x={m.l + i * banda} width={banda} y={m.t} height={H - m.t - m.b} fill="transparent"
                onPointerEnter={() => setDica({ x: xc(i), conteudo: (<><div style={{ fontWeight: 600 }}>{mesCurto(b.mes)}{b.prev ? ' (previsão)' : ''}</div><div>R$ {brl(b.valor)}</div>{varPct !== null && <div className="m">{varPct > 0 ? '+' : ''}{n1(varPct)}% sobre o mês anterior</div>}{b.calculado && <div className="m">calculado pela variação de jul</div>}</>) })}
                onPointerLeave={() => setDica(null)} />
            </g>
          );
        })}
      </svg>
      <Tooltip dica={dica} largura={W} />
      <div className="ceo-legend">
        <span><i style={{ background: cor }} />Mês fechado</span>
        {previsao && <span><i style={{ background: 'transparent', border: `1px dashed ${cor}` }} />Previsão do mês corrente</span>}
        <span><i style={{ background: 'transparent', borderTop: '1px dashed rgba(255,255,255,.6)', height: 0, width: 14 }} />Média dos meses fechados: R$ {brl(media)}</span>
      </div>
    </div>
  );
}

/* ---------------- Gasto mensal de todas as contas (barras empilhadas) ---------------- */
export function BarrasEmpilhadas({ meses, series }: {
  meses: { mes: string; previsto?: boolean }[];
  series: { nome: string; cor: string; valores: Record<string, number | undefined> }[];
}) {
  const [ref, W] = useLargura<HTMLDivElement>();
  const [dica, setDica] = useState<Dica>(null);
  const H = 300, m = { t: 30, r: 8, b: 30, l: 56 };
  const total = (mes: string) => series.reduce((t, s) => t + (s.valores[mes] ?? 0), 0);
  const { topo, ticks } = eixo(Math.max(1, ...meses.map((x) => total(x.mes))) * 1.1, 4);
  const y = linear(0, topo, H - m.b, m.t);
  const banda = (W - m.l - m.r) / Math.max(1, meses.length);
  const bw = Math.min(70, banda * 0.58);
  const xc = (i: number) => m.l + i * banda + banda / 2;
  const brl = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <div className="ceo-chart" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} height={H} role="img" aria-label="Gasto mensal somado de todas as contas, por serviço">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,.08)" />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end" style={{ fill: 'var(--gl-muted)', fontSize: 12 }}>{t >= 1000 ? `${n1(t / 1000)} mil` : n(t)}</text>
          </g>
        ))}
        {meses.map((mm, i) => {
          let base = 0;
          const tot = total(mm.mes);
          const ant = i > 0 ? total(meses[i - 1].mes) : null;
          const varPct = ant ? ((tot - ant) / ant) * 100 : null;
          return (
            <g key={mm.mes} opacity={mm.previsto ? 0.75 : 1}>
              {series.map((s, k) => {
                const v = s.valores[mm.mes] ?? 0;
                if (!v) return null;
                const y0 = y(base), y1 = y(base + v);
                base += v;
                return <rect key={s.nome} className="gl-a-bar" style={atraso(i + k)} x={xc(i) - bw / 2} width={bw} y={y1} height={Math.max(0, y0 - y1 - 1.5)} rx={3} fill={s.cor} />;
              })}
              <text x={xc(i)} y={y(tot) - (varPct === null ? 8 : 20)} textAnchor="middle" style={{ fill: '#fff', fontSize: 12, fontWeight: 600 }}>{mm.previsto ? '≈ ' : ''}{n1(tot / 1000)} mil</text>
              {varPct !== null && <text x={xc(i)} y={y(tot) - 7} textAnchor="middle" style={{ fill: varPct > 0 ? '#ff9db0' : '#4ade9a', fontSize: 11, fontWeight: 600 }}>{varPct > 0 ? '▲' : '▼'} {n1(Math.abs(varPct))}%</text>}
              <text x={xc(i)} y={H - 10} textAnchor="middle" style={{ fill: 'var(--gl-muted)', fontSize: 12 }}>{mesCurto(mm.mes)}{mm.previsto ? ' · prev.' : ''}</text>
              <rect x={m.l + i * banda} width={banda} y={m.t} height={H - m.t - m.b} fill="transparent"
                onPointerEnter={() => setDica({ x: xc(i), conteudo: (
                  <>
                    <div style={{ fontWeight: 600 }}>{mesCurto(mm.mes)}{mm.previsto ? ' (com previsão)' : ''}</div>
                    {series.filter((s) => s.valores[mm.mes]).map((s) => <div key={s.nome}><span style={{ color: s.cor }}>●</span> {s.nome}: R$ {brl(s.valores[mm.mes]!)}</div>)}
                    <div style={{ fontWeight: 600, marginTop: 4 }}>Total: R$ {brl(tot)}</div>
                  </>
                ) })}
                onPointerLeave={() => setDica(null)} />
            </g>
          );
        })}
      </svg>
      <Tooltip dica={dica} largura={W} />
      <div className="ceo-legend">{series.map((s) => <span key={s.nome}><i style={{ background: s.cor }} />{s.nome}</span>)}</div>
    </div>
  );
}

/* ---------------- TPV por mês (barras animadas com meta) ---------------- */

/** Progresso 0→1 de uma animação de entrada (fica em 1 quando o usuário pede menos movimento). */
function useProgresso(duracaoMs: number, atrasoMs = 0) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setT(1); return; }
    let raf = 0;
    const ini = performance.now() + atrasoMs;
    const passo = (agora: number) => {
      const p = Math.min(1, Math.max(0, (agora - ini) / duracaoMs));
      setT(p);
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [duracaoMs, atrasoMs]);
  return t;
}
const suave = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

export function BarrasMes({ dados, cor = '#4ade9a', meta }: {
  /** parcial: mês em andamento (ex.: "até 17/12"): fica fora da linha de tendência e mostra a meta por trás. */
  dados: { mes: string; valor: number; destaque?: boolean; parcial?: string }[];
  cor?: string;
  /** Meta de um mês: se o mês ainda não tem dado, aparece como barra "fantasma" à direita. */
  meta?: { mes: string; valor: number } | null;
}) {
  const [ref, W] = useLargura<HTMLDivElement>();
  const id = useId().replace(/:/g, '');
  const t = useProgresso(1500, 250);
  const fantasma = meta && !dados.some((d) => d.mes === meta.mes) ? meta : null;
  const cols = [...dados.map((d) => ({ ...d, ehMeta: false })), ...(fantasma ? [{ mes: fantasma.mes, valor: fantasma.valor, destaque: false, ehMeta: true }] : [])];
  const H = 330, m = { t: 72, r: 10, b: 34, l: 10 };
  const max = Math.max(1, ...cols.map((c) => c.valor), meta?.valor ?? 0) * 1.04;
  const y = linear(0, max, H - m.b, m.t);
  const banda = (W - m.l - m.r) / Math.max(1, cols.length);
  const bw = Math.min(84, banda * 0.56);
  const fs = Math.max(10, Math.min(16, banda / 4.6));
  const xc = (i: number) => m.l + i * banda + banda / 2;
  const pts = dados.map((d, i) => ({ d, i })).filter((p) => !p.d.parcial);
  const topos: [number, number][] = pts.map((p) => [xc(p.i), y(p.d.valor)]);
  const area = topos.length > 1 ? `${caminho(topos)}L${topos[topos.length - 1][0]},${y(0)}L${topos[0][0]},${y(0)}Z` : '';
  const ultimo = dados[dados.length - 1];
  const iMeta = fantasma ? cols.length - 1 : meta ? dados.findIndex((d) => d.mes === meta.mes) : -1;
  const faltaPct = meta && ultimo ? ((meta.valor - ultimo.valor) / ultimo.valor) * 100 : 0;
  return (
    <div className="gl-chart gl-mes" ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} height={H} role="img" aria-label={`TPV por mês${meta ? ` e meta de ${mesCurto(meta.mes)}` : ''}`}>
        <defs>
          <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={cor} stopOpacity=".95" /><stop offset="1" stopColor={cor} stopOpacity=".18" />
          </linearGradient>
          <linearGradient id={`bd${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b8ffd9" /><stop offset=".35" stopColor={cor} /><stop offset="1" stopColor={cor} stopOpacity=".35" />
          </linearGradient>
          <linearGradient id={`a${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={cor} stopOpacity=".28" /><stop offset="1" stopColor={cor} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`brilho${id}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <pattern id={`h${id}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#ffd88a" strokeOpacity=".35" strokeWidth="3" />
          </pattern>
          <clipPath id={`c${id}`}>
            {dados.map((d, i) => d.destaque && <rect key={d.mes} x={xc(i) - bw / 2} width={bw} y={y(d.valor)} height={y(0) - y(d.valor)} rx={10} />)}
          </clipPath>
        </defs>

        <line x1={m.l} x2={W - m.r} y1={y(0)} y2={y(0)} stroke="rgba(255,255,255,.18)" />

        {/* linha da meta atravessando o gráfico */}
        {meta && (
          <g className="gl-tm-metalinha">
            <line x1={m.l} x2={W - m.r} y1={y(meta.valor)} y2={y(meta.valor)} stroke="#ffd88a" strokeOpacity=".55" strokeDasharray="6 7" />
            <text x={m.l + 2} y={y(meta.valor) - 8} style={{ fill: '#ffd88a', fontSize: fs * 0.82, fontWeight: 600 }}>Meta {mesCurto(meta.mes)} · R$ {n2(meta.valor / 1e6)} mi</text>
          </g>
        )}

        {area && <path className="gl-tm-area" d={area} fill={`url(#a${id})`} />}

        {cols.map((c, i) => {
          if (c.ehMeta) {
            return (
              <g key={c.mes} className="gl-tm-fantasma" style={atraso(i)}>
                <rect x={xc(i) - bw / 2} width={bw} y={y(c.valor)} height={y(0) - y(c.valor)} rx={10} fill={`url(#h${id})`} stroke="#ffd88a" strokeWidth={2} strokeDasharray="7 6" />
                <text x={xc(i)} y={y(c.valor) - fs * 1.85} textAnchor="middle" style={{ fill: '#ffd88a', fontSize: fs, fontWeight: 700 }}>META</text>
                <text x={xc(i)} y={y(c.valor) - fs * 0.6} textAnchor="middle" style={{ fill: '#fff', fontSize: fs, fontWeight: 600 }}>{n2(c.valor / 1e6)} mi</text>
                <text x={xc(i)} y={H - 10} textAnchor="middle" style={{ fill: '#ffd88a', fontSize: fs * 0.93, fontWeight: 600 }}>{mesCurto(c.mes)}</text>
              </g>
            );
          }
          const ant = dados[i - 1];
          const v = !c.parcial && ant && ant.valor ? ((c.valor - ant.valor) / ant.valor) * 100 : null;
          const metaAtras = c.parcial && meta && meta.mes === c.mes ? meta : null;
          // contagem: cada barra começa um pouco depois da anterior
          const p = suave((t - i * 0.07) / 0.55);
          return (
            <g key={c.mes}>
              {metaAtras && (
                <g className="gl-tm-fantasma" style={atraso(i)}>
                  <rect x={xc(i) - bw / 2} width={bw} y={y(metaAtras.valor)} height={y(0) - y(metaAtras.valor)} rx={10} fill={`url(#h${id})`} stroke="#ffd88a" strokeWidth={2} strokeDasharray="7 6" />
                  <text x={xc(i)} y={y(metaAtras.valor) - fs * 0.6} textAnchor="middle" style={{ fill: '#ffd88a', fontSize: fs * 0.9, fontWeight: 700 }}>META {n2(metaAtras.valor / 1e6)} mi</text>
                </g>
              )}
              {c.parcial && (
                <text x={xc(i)} y={y(c.valor * p) - fs * 2.3} textAnchor="middle" style={{ fill: '#ffd88a', fontSize: fs * 0.8, fontWeight: 600, opacity: p > 0 ? 1 : 0 }}>{c.parcial}</text>
              )}
              <rect className={c.destaque ? 'gl-tm-dest' : undefined} x={xc(i) - bw / 2} width={bw} y={y(c.valor * p)} height={Math.max(0, y(0) - y(c.valor * p))} rx={10}
                fill={c.destaque ? `url(#bd${id})` : `url(#b${id})`} />
              <text x={xc(i)} y={y(c.valor * p) - (v === null ? fs * 1.1 : fs * 2.3)} textAnchor="middle" style={{ fill: '#fff', fontSize: fs, fontWeight: 600, opacity: p > 0 ? 1 : 0 }}>{n2((c.valor * p) / 1e6)} mi</text>
              {v !== null && (
                <text className="gl-tm-var" style={{ ...atraso(i), fill: v >= 0 ? '#4ade9a' : '#ff8aa0', fontSize: fs * 0.85, fontWeight: 700 }} x={xc(i)} y={y(c.valor) - fs * 1.05} textAnchor="middle">
                  {v >= 0 ? '▲' : '▼'} {n1(Math.abs(v))}%
                </text>
              )}
              <text x={xc(i)} y={H - 10} textAnchor="middle" style={{ fill: c.destaque ? '#fff' : 'var(--gl-muted)', fontSize: fs * 0.93, fontWeight: c.destaque ? 700 : 400 }}>{mesCurto(c.mes)}</text>
            </g>
          );
        })}

        {/* brilho subindo na barra do mês de referência */}
        <rect className="gl-tm-brilho" clipPath={`url(#c${id})`} x={0} width={W} y={y(0) - 90} height={90} fill={`url(#brilho${id})`} />

        {/* linha de tendência desenhando sobre os topos, com pontos */}
        {topos.length > 1 && <path className="gl-tm-linha" d={caminho(topos)} pathLength={1} fill="none" stroke="#eafff4" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />}
        {pts.map(({ d, i }) => (
          <circle key={i} className="gl-tm-ponto" style={atraso(i)} cx={xc(i)} cy={y(d.valor)} r={d.destaque ? 6 : 4.5} fill={d.destaque ? '#fff' : cor} stroke="#0b1f17" strokeWidth={2} />
        ))}

        {/* do último mês até a meta: seta tracejada animada */}
        {meta && ultimo && iMeta > dados.length - 1 && (
          <g className="gl-tm-rumo">
            <path d={`M${xc(dados.length - 1) + bw / 2 + 4},${y(ultimo.valor)} C${xc(dados.length - 1) + banda * 0.55},${y(ultimo.valor)} ${xc(iMeta) - banda * 0.55},${y(meta.valor)} ${xc(iMeta) - bw / 2 - 6},${y(meta.valor)}`}
              fill="none" stroke="#ffd88a" strokeWidth={2} strokeDasharray="5 6" markerEnd={`url(#seta${id})`} />
            <marker id={`seta${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#ffd88a" /></marker>
            {banda >= 150 && <text x={(xc(dados.length - 1) + xc(iMeta)) / 2} y={(y(ultimo.valor) + y(meta.valor)) / 2 - 12} textAnchor="middle" style={{ fill: '#ffd88a', fontSize: fs * 0.85, fontWeight: 700 }}>
              +{n1(faltaPct)}%
            </text>}
          </g>
        )}
      </svg>
    </div>
  );
}
