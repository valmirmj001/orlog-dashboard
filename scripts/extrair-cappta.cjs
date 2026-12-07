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
};
const tot = out.mensal.find((m) => m.mes === mesRef).tpv;
const somaMk = marketplaces.reduce((x, m) => x + m.tpv, 0);
if (Math.abs(somaMk - tot) > 1) throw new Error(`soma dos marketplaces (${somaMk}) difere do TPV (${tot})`);
fs.writeFileSync(saida, JSON.stringify(out, null, 2) + '\n');
console.log('ok', mesRef, 'TPV', tot, 'mkts', marketplaces.length, 'aprov', r1((S.qt[ref] / (S.qt[ref] + S.rec_qt[ref])) * 100));
