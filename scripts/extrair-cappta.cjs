// Uso: node scripts/extrair-cappta.cjs <painel_inter_*.html> dados/cappta-rede.json
// Extrai do painel do intermediador (Cappta) os números da visão Completa, sem margem,
// sem CPF/CNPJ. Gera o arquivo lido pelo painel da TV (dados/cappta-rede.json).
const fs = require('fs');
const [entrada, saida] = process.argv.slice(2);
const s = fs.readFileSync(entrada, 'utf8');
const j = JSON.parse(s.match(/<script id="dados" type="application\/json">([\s\S]*?)<\/script>/)[1]);
const S = j.meta.qualidade.mensal.ind.serie;
const meses = j.meta.mensal.meses;
const ref = j.meta.mensal.ref;
const r2 = (v) => Math.round(v * 100) / 100;
const r1 = (v) => Math.round(v * 10) / 10;

// Série mensal (visão completa)
const mensal = meses.map((mes, i) => ({
  mes,
  tpv: r2(S.tpv[i]),
  transacoes: S.qt[i],
  ecsAtivos: S.ativos[i],
  novos: S.novos[i],
  reativados: S.reat[i],
  churn: S.churn[i],
  credenciados: S.cad[i],
  split: S.split[i],
  acumulo: S.acum[i],
  recusadas: S.rec_qt[i],
  maquininhasComVenda: S.com_venda[i],
  tpvPerdidoChurn: r2(S.perdido[i]),
}));

// Cubo de transações: d = dias desde base_d (um valor por mês)
const c = j.c;
const base = Date.UTC(...j.meta.base_d.split('-').map((x, k) => (k === 1 ? +x - 1 : +x)));
const mesDe = (d) => { const x = new Date(base + d * 864e5); return `${x.getUTCFullYear()}-${String(x.getUTCMonth() + 1).padStart(2, '0')}`; };
const mesRef = meses[ref], mesAnt = meses[ref - 1];
const ecMkt = j.dim.ec.map((e) => e[4]);
const ecMcc = j.dim.ec.map((e) => e[2]);
const segDeMcc = j.dim.mcc.map((m) => m[2]);

const porEcMes = new Map(); // `${ec}|${mes}` -> {tpv, qt}
const modal = {}, band = {}, seg = {};
for (let i = 0; i < c.d.length; i++) {
  const mes = mesDe(c.d[i]);
  const k = `${c.ec[i]}|${mes}`;
  const o = porEcMes.get(k) ?? { tpv: 0, qt: 0 };
  o.tpv += c.tpv[i]; o.qt += c.qt[i];
  porEcMes.set(k, o);
  if (mes !== mesRef) continue;
  const tipo = j.dim.tipo[c.tp[i]];
  const m = tipo === 'debit' ? 'Débito' : tipo === 'pix' ? 'Pix' : tipo === 'boleto' ? 'Boleto' : c.pc[i] <= 1 ? 'Crédito à vista' : 'Crédito parcelado';
  modal[m] = (modal[m] ?? 0) + c.tpv[i];
  const b = j.dim.band[c.bd[i]];
  band[b] = (band[b] ?? 0) + c.tpv[i];
  const sg = j.dim.seg[segDeMcc[c.mcc[i]]] ?? 'Outros';
  seg[sg] = (seg[sg] ?? 0) + c.tpv[i];
}
const lista = (o) => Object.entries(o).map(([rotulo, v]) => ({ rotulo, tpv: r2(v) })).sort((a, b) => b.tpv - a.tpv);

// Marketplaces: TPV, transações e ECs ativos (> R$ 10) no mês de referência e no anterior
const mk = j.dim.mkt.map((m) => ({ nome: m[0].replace(' · seu marketplace', ''), proprio: !!m[4], tpv: 0, tpvAnt: 0, transacoes: 0, ecsAtivos: 0 }));
for (const [k, o] of porEcMes) {
  const [ec, mes] = k.split('|');
  const m = mk[ecMkt[+ec]];
  if (mes === mesRef) { m.tpv += o.tpv; m.transacoes += o.qt; if (o.tpv > 10) m.ecsAtivos++; }
  if (mes === mesAnt) m.tpvAnt += o.tpv;
}
const marketplaces = mk.map((m) => ({ ...m, tpv: r2(m.tpv), tpvAnt: r2(m.tpvAnt) })).filter((m) => m.tpv > 0 || m.tpvAnt > 0).sort((a, b) => b.tpv - a.tpv);

// Maiores ECs do mês de referência (nome fantasia/razão social, sem documento)
const ecs = j.dim.ec.map((e, i) => {
  const a = porEcMes.get(`${i}|${mesRef}`), b = porEcMes.get(`${i}|${mesAnt}`);
  return { nome: e[0], marketplace: mk[e[4]].nome, tpv: r2(a?.tpv ?? 0), tpvAnt: r2(b?.tpv ?? 0) };
}).filter((e) => e.tpv > 0).sort((a, b) => b.tpv - a.tpv).slice(0, 8);

// ---------- Mapa: números por cidade × marketplace (mês de referência e anterior) ----------
const ecCid = j.dim.ec_cid;
const GEO = (() => {
  const i = s.indexOf('var GEO = ') + 10; let d = 0, k = i;
  for (; k < s.length; k++) { if (s[k] === '{') d++; else if (s[k] === '}') { d--; if (!d) break; } }
  return JSON.parse(s.slice(i, k + 1));
})();
const cel = new Map(); // `${cid}|${mkt}` -> agregados
const pega = (c, k) => { const key = c + '|' + k; let o = cel.get(key); if (!o) { o = { c, k, tpv: 0, tpvAnt: 0, qt: 0, ativos: 0, ativosAnt: 0, churn: 0 }; cel.set(key, o); } return o; };
j.dim.ec.forEach((e, i) => {
  const a = porEcMes.get(`${i}|${mesRef}`), b = porEcMes.get(`${i}|${mesAnt}`);
  if (!a && !b) return;
  const o = pega(ecCid[i], e[4]);
  const ta = a?.tpv ?? 0, tb = b?.tpv ?? 0;
  o.tpv += ta; o.tpvAnt += tb; o.qt += a?.qt ?? 0;
  if (ta > 10) o.ativos++;
  if (tb > 10) o.ativosAnt++;
  if (tb > 10 && ta <= 10) o.churn++;
});
const usadas = [...new Set([...cel.values()].map((o) => o.c))].sort((x, y) => x - y);
const idxCid = new Map(usadas.map((c, i) => [c, i]));
const mapa = {
  marketplaces: mk.map((m) => (m.proprio ? 'Orlog (próprio)' : m.nome)),
  cidades: usadas.map((c) => { const x = j.dim.cid[c]; return { nome: x[0], uf: x[1] >= 0 ? GEO.ufs[x[1]][0] : null, x: x[2], y: x[3] }; }),
  linhas: [...cel.values()].map((o) => ({ c: idxCid.get(o.c), k: o.k, tpv: r2(o.tpv), tpvAnt: r2(o.tpvAnt), qt: o.qt, ativos: o.ativos, ativosAnt: o.ativosAnt, churn: o.churn })),
};
// Malha dos estados (contorno SVG, centro para o rótulo e caixa para o zoom)
const malha = { vb: GEO.vb, regioes: GEO.reg, ufs: GEO.ufs.map(([uf, nome, reg, d]) => {
  const nums = d.match(/-?\d+(\.\d+)?/g).map(Number);
  const xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2 === 1);
  const caixa = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map((v) => Math.round(v));
  return { uf, nome, regiao: GEO.reg[reg], d, centro: [Math.round((caixa[0] + caixa[2]) / 2), Math.round((caixa[1] + caixa[3]) / 2)], caixa };
}) };
const t = j.meta.qualidade.mensal.ind.terminais;
const out = {
  fonte: 'Painel do intermediador Cappta · visão Completa (rede + marketplace próprio)',
  parceiro: j.meta.parceiro,
  periodo: { inicio: j.meta.inicio, fim: j.meta.fim },
  geradoEm: j.meta.gerado_em,
  mesReferencia: mesRef,
  mensal: mensal.filter((m) => m.mes >= j.meta.inicio.slice(0, 7)),
  marketplaces,
  maioresEcs: ecs,
  modalidades: lista(modal),
  bandeiras: lista(band),
  segmentos: lista(seg).slice(0, 6),
  terminais: { total: t.total, associados: t.assoc, parados: t.parados, nuncaVenderam: t.nunca },
  mapa,
};
const tot = out.mensal.find((m) => m.mes === mesRef).tpv;
const somaMk = marketplaces.reduce((x, m) => x + m.tpv, 0);
if (Math.abs(somaMk - tot) > 1) throw new Error(`soma dos marketplaces (${somaMk}) difere do TPV (${tot})`);
const somaMapa = mapa.linhas.reduce((x, l) => x + l.tpv, 0);
if (Math.abs(somaMapa - tot) > 1) throw new Error(`soma do mapa (${somaMapa}) difere do TPV (${tot})`);
fs.writeFileSync(saida, JSON.stringify(out, null, 1) + '\n');
// A malha dos estados não muda: grava ao lado, só se ainda não existir.
const arqMalha = require('path').join(require('path').dirname(saida), 'brasil-ufs.json');
if (!fs.existsSync(arqMalha)) fs.writeFileSync(arqMalha, JSON.stringify(malha) + '\n');
console.log('ok', mesRef, 'TPV', tot, 'mkts', marketplaces.length, 'aprov', r1((S.qt[ref] / (S.qt[ref] + S.rec_qt[ref])) * 100));
