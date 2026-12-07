'use client';

// Mapa de calor da rede Cappta por estado, com filtros de indicador e marketplace.
// Clique num estado para aproximar e ver as cidades; "← Brasil" volta.
import { useMemo } from 'react';
import malha from '@/dados/brasil-ufs.json';
import type { CapptaRede } from '@/lib/tipos';
import { atraso } from '@/components/escalas';
import { mesCurto, n, n1, n2 } from '@/lib/formato';

export type IndicadorMapa = 'tpv' | 'ativos' | 'var' | 'churn' | 'ticket';
export type FiltroMapa = { ind: IndicadorMapa; mkt: number | null; uf: string | null };
export const FILTRO_MAPA_INICIAL: FiltroMapa = { ind: 'tpv', mkt: null, uf: null };

type Malha = { vb: number[]; ufs: { uf: string; nome: string; regiao: string; d: string; centro: number[]; caixa: number[] }[] };
const M = malha as Malha;

type Soma = { tpv: number; tpvAnt: number; qt: number; ativos: number; ativosAnt: number; churn: number };
const vazio = (): Soma => ({ tpv: 0, tpvAnt: 0, qt: 0, ativos: 0, ativosAnt: 0, churn: 0 });
const somar = (a: Soma, b: Soma) => { a.tpv += b.tpv; a.tpvAnt += b.tpvAnt; a.qt += b.qt; a.ativos += b.ativos; a.ativosAnt += b.ativosAnt; a.churn += b.churn; };

const reais = (v: number) => (v >= 1e6 ? `R$ ${n2(v / 1e6)} mi` : v >= 1e3 ? `R$ ${n(Math.round(v / 1e3))} mil` : `R$ ${n(Math.round(v))}`);

const INDICADORES: { id: IndicadorMapa; rotulo: string; dica: string; valor: (s: Soma) => number | null; fmt: (v: number) => string; tipo: 'seq' | 'div' | 'ruim' }[] = [
  { id: 'tpv', rotulo: 'TPV', dica: 'quanto os ECs venderam no mês', valor: (s) => (s.tpv > 0 ? s.tpv : null), fmt: reais, tipo: 'seq' },
  { id: 'ativos', rotulo: 'ECs ativos', dica: 'venderam mais de R$ 10 no mês', valor: (s) => (s.ativos > 0 ? s.ativos : null), fmt: (v) => n(v), tipo: 'seq' },
  { id: 'var', rotulo: 'Variação do TPV', dica: 'contra o mês anterior', valor: (s) => (s.tpvAnt > 0 ? (s.tpv / s.tpvAnt - 1) * 100 : null), fmt: (v) => `${v > 0 ? '+' : ''}${n1(v)}%`, tipo: 'div' },
  { id: 'churn', rotulo: 'Churn', dica: 'ECs que pararam ÷ ativos do mês anterior', valor: (s) => (s.ativosAnt > 0 ? (s.churn / s.ativosAnt) * 100 : null), fmt: (v) => `${n1(v)}%`, tipo: 'ruim' },
  { id: 'ticket', rotulo: 'Ticket médio', dica: 'TPV ÷ número de vendas', valor: (s) => (s.qt > 0 ? s.tpv / s.qt : null), fmt: (v) => `R$ ${n2(v)}`, tipo: 'seq' },
];

function cor(tipo: 'seq' | 'div' | 'ruim', v: number | null, max: number) {
  if (v === null) return 'rgba(255,255,255,.05)';
  if (tipo === 'div') {
    const t = Math.min(1, Math.abs(v) / Math.max(1, max));
    return v >= 0 ? `rgba(74,222,154,${0.18 + 0.72 * t})` : `rgba(255,107,129,${0.18 + 0.72 * t})`;
  }
  const t = Math.sqrt(Math.max(0, v) / Math.max(1e-9, max));
  return tipo === 'ruim' ? `rgba(255,107,129,${0.12 + 0.78 * t})` : `rgba(74,222,154,${0.14 + 0.8 * t})`;
}

export function MapaRede({ rede, filtro, mudar }: { rede: CapptaRede; filtro: FiltroMapa; mudar: (f: FiltroMapa) => void }) {
  const ind = INDICADORES.find((i) => i.id === filtro.ind) ?? INDICADORES[0];
  const mp = rede.mapa;

  // Soma por estado e por cidade, respeitando o filtro de marketplace.
  const { porUf, porCid, total } = useMemo(() => {
    const porUf = new Map<string, Soma>(), porCid = new Map<number, Soma>(), total = vazio();
    for (const l of mp.linhas) {
      if (filtro.mkt !== null && l.k !== filtro.mkt) continue;
      const uf = mp.cidades[l.c].uf ?? '?';
      if (!porUf.has(uf)) porUf.set(uf, vazio());
      if (!porCid.has(l.c)) porCid.set(l.c, vazio());
      somar(porUf.get(uf)!, l); somar(porCid.get(l.c)!, l); somar(total, l);
    }
    return { porUf, porCid, total };
  }, [mp, filtro.mkt]);

  const valUf = (uf: string) => { const s = porUf.get(uf); return s ? ind.valor(s) : null; };
  const valores = M.ufs.map((u) => valUf(u.uf)).filter((v): v is number => v !== null);
  const max = ind.tipo === 'div' ? Math.max(1, ...valores.map(Math.abs)) : Math.max(1e-9, ...valores);

  // Zoom no estado escolhido (transform com transição suave).
  const [vx, vy, vw, vh] = M.vb;
  const ufSel = filtro.uf ? M.ufs.find((u) => u.uf === filtro.uf) : null;
  let escala = 1, tx = 0, ty = 0;
  if (ufSel) {
    const [x0, y0, x1, y1] = ufSel.caixa;
    const pad = 0.12;
    const w = (x1 - x0) * (1 + pad * 2), h = (y1 - y0) * (1 + pad * 2);
    escala = Math.min(vw / w, vh / h, 9);
    tx = vx + vw / 2 - ((x0 + x1) / 2) * escala;
    ty = vy + vh / 2 - ((y0 + y1) / 2) * escala;
  }

  // Cidades: todas (pequenas) no Brasil; só as do estado quando aproximado.
  const cidades = mp.cidades.map((c, i) => ({ ...c, i, s: porCid.get(i) })).filter((c) => c.x !== null && c.s && c.s.tpv > 0 && (!ufSel || c.uf === ufSel.uf));
  const maxCid = Math.max(1, ...cidades.map((c) => c.s!.tpv));
  // Nomes das cidades (estado aberto): das maiores para as menores, pulando as que encostam numa já escrita.
  const comNome = new Set<number>();
  if (ufSel) {
    const postos: [number, number][] = [];
    for (const c of [...cidades].sort((x, y) => y.s!.tpv - x.s!.tpv)) {
      if (comNome.size >= 7) break;
      if (postos.every(([x, y]) => Math.abs(x - c.x!) * escala > 190 || Math.abs(y - c.y!) * escala > 40)) { comNome.add(c.i); postos.push([c.x!, c.y!]); }
    }
  }

  // Ranking: estados (Brasil) ou cidades (estado aberto).
  const ranking = (ufSel
    ? mp.cidades.map((c, i) => ({ chave: String(i), nome: c.nome, uf: c.uf, s: porCid.get(i) })).filter((c) => c.uf === ufSel.uf && c.s)
    : [...porUf].map(([uf, s]) => ({ chave: uf, nome: M.ufs.find((u) => u.uf === uf)?.nome ?? uf, uf, s }))
  ).map((x) => ({ ...x, v: ind.valor(x.s!) })).filter((x) => x.v !== null).sort((a, b) => (b.v as number) - (a.v as number));
  const maxRank = Math.max(1e-9, ...ranking.map((x) => Math.abs(x.v as number)));
  const totalSel = ufSel ? porUf.get(ufSel.uf) ?? vazio() : total;
  const vTotal = ind.valor(totalSel);
  const nomeMes = mesCurto(rede.mesReferencia);
  const mksComVenda = mp.marketplaces.map((nome, k) => ({ nome, k, tpv: mp.linhas.filter((l) => l.k === k).reduce((t, l) => t + l.tpv, 0) })).filter((m) => m.tpv > 0).sort((a, b) => b.tpv - a.tpv);

  const clicarUf = (uf: string) => { if (porUf.has(uf)) mudar({ ...filtro, uf: filtro.uf === uf ? null : uf }); };

  return (
    <div className="gl-mp">
      <div className="gl-card gl-glass gl-mp-mapa">
        <div className="gl-ch">
          <div>
            <h3>{ufSel ? ufSel.nome : 'Onde está a rede'} · {ind.rotulo}</h3>
            <p>{ufSel ? 'Cidades do estado · clique no estado de novo ou em "← Brasil" para voltar' : `Mapa de calor por estado · ${nomeMes} · clique num estado para ver as cidades`}</p>
          </div>
          {ufSel && <button type="button" className="gl-mp-volta" onClick={() => mudar({ ...filtro, uf: null })}>← Brasil</button>}
        </div>
        <svg className="gl-mp-svg" viewBox={M.vb.join(' ')} role="img" aria-label={`Mapa do Brasil: ${ind.rotulo} por estado`}>
          <g className="gl-mp-zoom" style={{ transform: `translate(${tx}px, ${ty}px) scale(${escala})` }}>
            {M.ufs.map((u, i) => {
              const v = valUf(u.uf);
              const sel = ufSel?.uf === u.uf;
              return (
                <path key={u.uf} d={u.d} className={`gl-mp-uf${v !== null ? ' tem' : ''}${sel ? ' sel' : ''}${ufSel && !sel ? ' apagado' : ''}`}
                  style={{ ...atraso(i), fill: cor(ind.tipo, v, max), strokeWidth: 1.2 / escala }}
                  onClick={() => clicarUf(u.uf)}>
                  <title>{`${u.nome}: ${v === null ? 'sem vendas' : ind.fmt(v)}`}</title>
                </path>
              );
            })}
            {!ufSel && M.ufs.filter((u) => valUf(u.uf) !== null).map((u) => (
              <text key={u.uf} x={u.centro[0]} y={u.centro[1]} className="gl-mp-sigla" textAnchor="middle" dominantBaseline="middle">{u.uf}</text>
            ))}
            {cidades.map((c, i) => {
              const r = (ufSel ? 26 : 9) * Math.sqrt(c.s!.tpv / maxCid) + (ufSel ? 4 : 1.5);
              return (
                <g key={c.i} className="gl-mp-cid" style={atraso(i)}>
                  <circle cx={c.x!} cy={c.y!} r={r / escala} strokeWidth={1.2 / escala}><title>{`${c.nome} (${c.uf}): ${reais(c.s!.tpv)} · ${n(c.s!.ativos)} ECs ativos`}</title></circle>
                  {comNome.has(c.i) && <text x={c.x!} y={c.y! - (r + 6) / escala} textAnchor="middle" style={{ fontSize: 22 / escala }}>{c.nome}</text>}
                </g>
              );
            })}
          </g>
        </svg>
        <div className="gl-mp-leg">
          {ind.tipo === 'div' ? (
            <><span>queda</span><i style={{ background: 'linear-gradient(90deg, rgba(255,107,129,.9), rgba(255,255,255,.08), rgba(74,222,154,.9))' }} /><span>alta</span></>
          ) : (
            <><span>menos</span><i style={{ background: `linear-gradient(90deg, ${cor(ind.tipo, 0.0001, 1)}, ${cor(ind.tipo, 1, 1)})` }} /><span>mais</span></>
          )}
          <span className="gl-mp-leg-c"><b /> cidades (tamanho = TPV)</span>
        </div>
      </div>

      <div className="gl-mp-lado">
        <div className="gl-card gl-glass">
          <div className="gl-mp-grupo">
            <span>Indicador</span>
            <div className="gl-mp-chips">
              {INDICADORES.map((i) => (
                <button key={i.id} type="button" className={i.id === ind.id ? 'on' : ''} aria-pressed={i.id === ind.id} title={i.dica} onClick={() => mudar({ ...filtro, ind: i.id })}>{i.rotulo}</button>
              ))}
            </div>
          </div>
          <div className="gl-mp-grupo">
            <span>Marketplace</span>
            <div className="gl-mp-chips">
              <button type="button" className={filtro.mkt === null ? 'on' : ''} aria-pressed={filtro.mkt === null} onClick={() => mudar({ ...filtro, mkt: null, uf: null })}>Todos</button>
              {mksComVenda.map((m) => (
                <button key={m.k} type="button" className={filtro.mkt === m.k ? 'on' : ''} aria-pressed={filtro.mkt === m.k} onClick={() => mudar({ ...filtro, mkt: m.k, uf: null })}>{m.nome}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="gl-card gl-glass gl-mp-rank">
          <div className="gl-ch">
            <div>
              <h3>{ufSel ? 'Cidades' : 'Estados'} · {ind.rotulo}</h3>
              <p>{filtro.mkt !== null ? mp.marketplaces[filtro.mkt] : 'Todos os marketplaces'} · {ind.dica}</p>
            </div>
          </div>
          <div className="gl-mp-total">
            <b>{vTotal === null ? '—' : ind.fmt(vTotal)}</b>
            <span>{ufSel ? ufSel.nome : 'Brasil'} · {reais(totalSel.tpv)} · {n(totalSel.ativos)} ECs ativos · {n(ufSel ? ranking.length : porUf.size)} {ufSel ? 'cidades' : 'estados'}</span>
          </div>
          <div className="gl-mp-lista">
            {ranking.slice(0, 8).map((x, i) => (
              <button type="button" key={x.chave} style={atraso(i)} className="gl-mp-lin" onClick={() => !ufSel && x.uf && clicarUf(x.uf)} disabled={!!ufSel}>
                <span className="gl-mp-nome">{ufSel ? x.nome : `${x.uf} · ${x.nome}`}</span>
                <span className="gl-btrack"><span className="gl-a-w" style={{ ...atraso(i), width: `${(Math.abs(x.v as number) / maxRank) * 100}%`, background: ind.tipo === 'ruim' || (x.v as number) < 0 ? '#ff6b81' : '#4ade9a' }} /></span>
                <b>{ind.fmt(x.v as number)}</b>
              </button>
            ))}
            {ranking.length === 0 && <p className="gl-mp-vazio">Sem dados para este filtro.</p>}
            {ranking.length > 8 && <p className="gl-mp-vazio">+ {ranking.length - 8} {ufSel ? 'cidades' : 'estados'}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
