// Cálculo dos indicadores a partir dos dados brutos. Mesmas fórmulas do protótipo.
import { METAS, METAS_TPV } from '@/lib/metas';
import type { Assinatura, Caixa, Campanha, CapptaHoje, CapptaRede, CapptaResumo, CrmResumo, FinanceiroMes, Projeto, SuporteResumo, TpvDia, UnitMes } from '@/lib/tipos';

const soma = <T,>(lista: T[], f: (x: T) => number) => lista.reduce((s, x) => s + f(x), 0);
const r1 = (v: number) => Math.round(v * 10) / 10;

export function kpiMarketing(campanhas: Campanha[]) {
  const investimento = soma(campanhas, (c) => c.investimento);
  const leads = soma(campanhas, (c) => c.leads);
  const qualificados = soma(campanhas, (c) => c.qualificados);
  return {
    investimento,
    leads,
    qualificados,
    cplQualificado: qualificados ? Math.round(investimento / qualificados) : 0,
    custoPorLead: leads ? Math.round(investimento / leads) : 0,
    taxaQualificacao: leads ? r1((qualificados / leads) * 100) : 0,
    pctOrcamento: Math.round((investimento / METAS.investimentoMensal) * 100),
  };
}
export type KpiMarketing = ReturnType<typeof kpiMarketing>;

export const cplPorCampanha = (c: Campanha) => (c.qualificados ? Math.round(c.investimento / c.qualificados) : 0);

export function tpvAcumulado(dias: TpvDia[]) {
  let s = 0;
  return dias.map((d) => ({ data: d.data, valor: Math.round((s += d.tpv)) }));
}

export function kpiCappta(dias: TpvDia[], r: CapptaResumo) {
  const total = soma(dias, (d) => d.tpv);
  const metaProporcional = (METAS.tpvMensal * dias.length) / METAS.diasMes;
  return {
    tpvTotal: total,
    tpvMi: Math.round(total / 1e4) / 100,
    pctMetaProporcional: r1((total / metaProporcional) * 100),
    pctMetaMes: r1((total / METAS.tpvMensal) * 100),
    pctMesDecorrido: r1((dias.length / METAS.diasMes) * 100),
    varTpvPct: r1((total / r.tpvMesmoPeriodoMesAnterior - 1) * 100),
    varEcs: r.ecsAtivos - r.ecsMesAnterior,
    varWhitelabels: r.whitelabels - r.whitelabelsMesAnterior,
  };
}
export type KpiCappta = ReturnType<typeof kpiCappta>;

/** Indicadores do mês de referência da rede Cappta, contra o mês anterior. */
export function kpiRede(r: CapptaRede) {
  const m = r.mensal;
  const i = Math.max(0, m.findIndex((x) => x.mes === r.mesReferencia));
  const a = m[i], b = m[i - 1], c = m[i - 2];
  const aprov = (x: typeof a) => r1((x.transacoes / Math.max(1, x.transacoes + x.recusadas)) * 100);
  // Meta: a do mês seguinte ao de referência (se houver), senão a do próprio mês.
  const [ano, mm] = r.mesReferencia.split('-').map(Number);
  const prox = `${mm === 12 ? ano + 1 : ano}-${String(mm === 12 ? 1 : mm + 1).padStart(2, '0')}`;
  const mesMeta = METAS_TPV[prox] ? prox : METAS_TPV[r.mesReferencia] ? r.mesReferencia : null;
  const meta = mesMeta ? { mes: mesMeta, valor: METAS_TPV[mesMeta], crescimentoPct: r1((METAS_TPV[mesMeta] / a.tpv - 1) * 100) } : null;
  return {
    meta,
    mes: a,
    ant: b,
    varTpvPct: b ? r1((a.tpv / b.tpv - 1) * 100) : 0,
    varEcs: b ? a.ecsAtivos - b.ecsAtivos : 0,
    aprovacaoPct: aprov(a),
    aprovacaoAntPct: b ? aprov(b) : null,
    churnPct: b ? r1((a.churn / Math.max(1, b.ecsAtivos)) * 100) : 0,
    churnAntPct: b && c ? r1((b.churn / Math.max(1, c.ecsAtivos)) * 100) : null,
    ticketMedio: a.tpv / Math.max(1, a.transacoes),
    tpvPorEc: a.tpv / Math.max(1, a.ecsAtivos),
    splitPct: r1((a.split / Math.max(1, a.ecsAtivos)) * 100),
    acumuloPct: r1((a.acumulo / Math.max(1, a.ecsAtivos)) * 100),
  };
}
export type KpiRede = ReturnType<typeof kpiRede>;

/**
 * Ritmo do mês corrente (Cappta hoje) contra a meta.
 * O dia da captura ainda está em andamento: a média diária usa só os dias já fechados.
 */
export function kpiHoje(h: CapptaHoje, r: CapptaRede) {
  const [ano, mm, dd] = h.capturadoEm.split('-').map(Number);
  const diasMes = new Date(Date.UTC(ano, mm, 0)).getUTCDate();
  const fechados = Math.max(1, dd - 1);
  const ateOntem = h.vendasMes - h.vendasDia;
  const mediaDia = ateOntem / fechados;
  const restantes = diasMes - fechados; // inclui hoje
  const projecao = ateOntem + mediaDia * restantes;
  const metaValor = METAS_TPV[h.mes] ?? null;
  const ant = [...r.mensal].reverse().find((x) => x.mes < h.mes) ?? null;
  const diasAnt = ant ? new Date(Date.UTC(+ant.mes.slice(0, 4), +ant.mes.slice(5, 7), 0)).getUTCDate() : 0;
  const mediaAnt = ant ? ant.tpv / diasAnt : null;
  return {
    dia: dd,
    diasMes,
    restantes,
    mediaDia,
    projecao,
    ticket: h.vendasMes / Math.max(1, h.transacoesAprovadas),
    ant,
    mediaAnt,
    ritmoVsAntPct: mediaAnt ? r1((mediaDia / mediaAnt - 1) * 100) : null,
    meta: metaValor
      ? {
          valor: metaValor,
          atingidoPct: r1((h.vendasMes / metaValor) * 100),
          falta: Math.max(0, metaValor - h.vendasMes),
          necessariaDia: Math.max(0, metaValor - ateOntem) / Math.max(1, restantes),
          projecaoPct: r1((projecao / metaValor) * 100),
        }
      : null,
  };
}
export type KpiHoje = ReturnType<typeof kpiHoje>;

/** Alertas da rede Cappta (dados reais): marketplaces com queda forte e churn subindo. */
export function alertasRede(r: CapptaRede, k: KpiRede): Alerta[] {
  const lista: Alerta[] = [];
  const mes = r.mesReferencia.slice(5, 7) + '/' + r.mesReferencia.slice(2, 4);
  for (const x of r.marketplaces) {
    if (x.tpvAnt >= 100000 && x.tpv < x.tpvAnt * 0.7)
      lista.push({ nivel: 'medio', texto: `${x.nome}: TPV caiu ${Math.round((1 - x.tpv / x.tpvAnt) * 100)}% em ${mes} na rede Cappta` });
  }
  if (k.churnAntPct !== null && k.churnPct > k.churnAntPct)
    lista.push({ nivel: 'medio', texto: `Churn da rede Cappta subiu para ${k.churnPct.toLocaleString('pt-BR')}% em ${mes} (${k.mes.churn} ECs pararam)` });
  return lista;
}

export function kpiProjetos(projetos: Projeto[], hoje: string) {
  const proximos = [...projetos].sort((x, y) => x.proximoMarco.data.localeCompare(y.proximoMarco.data));
  return {
    total: projetos.length,
    emAtencao: projetos.filter((p) => p.status === 'Atenção' || p.status === 'Atrasado').length,
    pendenciasAltas: projetos.filter((p) => p.pendencia.impacto === 'Alto').length,
    pendenciasVencidas: projetos.filter((p) => p.pendencia.prazo && p.pendencia.prazo < hoje).length,
    proximo: proximos.find((p) => p.proximoMarco.data >= hoje) ?? proximos[0],
  };
}
export type KpiProjetos = ReturnType<typeof kpiProjetos>;

export type Alerta = { nivel: 'alto' | 'medio'; texto: string };

export function alertas(m: KpiMarketing, crm: CrmResumo, cappta: CapptaResumo, projetos: Projeto[], hoje: string): Alerta[] {
  const lista: Alerta[] = [];
  const fmt = new Intl.NumberFormat('pt-BR');
  if (m.cplQualificado > METAS.cplQualificado)
    lista.push({ nivel: 'alto', texto: `Custo por lead qualificado em R$ ${fmt.format(m.cplQualificado)}, acima da meta de R$ ${fmt.format(METAS.cplQualificado)}` });
  if (crm.esperaAcima2h > 0) lista.push({ nivel: 'alto', texto: `${crm.esperaAcima2h} leads esperando atendimento há mais de 2 horas` });
  if (cappta.chamadosSlaRisco > 0) lista.push({ nivel: 'medio', texto: `${cappta.chamadosSlaRisco} chamados perto de estourar o SLA` });
  for (const p of projetos) {
    if (p.status === 'Atenção' || p.status === 'Atrasado') lista.push({ nivel: 'alto', texto: `${p.projeto}: ${p.statusDetalhe}` });
    if (p.pendencia.impacto === 'Alto') {
      const prazo = !p.pendencia.prazo ? 'sem data' : p.pendencia.prazo < hoje ? 'vencido' : `até ${p.pendencia.prazo.slice(8, 10)}/${p.pendencia.prazo.slice(5, 7)}`;
      lista.push({ nivel: p.pendencia.prazo && p.pendencia.prazo >= hoje ? 'medio' : 'alto', texto: `${p.projeto} aguarda ${p.pendencia.comQuem}: ${p.pendencia.texto} (${prazo})` });
    }
  }
  return lista;
}

/** Pagamentos parados há mais de 1 hora e estabelecimentos aguardando o suporte. */
export function alertasSuporte(s: SuporteResumo): Alerta[] {
  const lista: Alerta[] = [];
  for (const p of s.pagamentos) {
    const aguardando = p.suporteLanca.aguardandoLancamento + p.clienteLanca.aguardandoSuporte;
    if (aguardando > 0) lista.push({ nivel: 'medio', texto: `${p.produto}: ${aguardando} pagamentos aguardando o suporte (lançar ou aprovar)` });
    if (p.maisAntigaMin >= 60) lista.push({ nivel: 'alto', texto: `${p.produto}: solicitação de pagamento parada há ${Math.floor(p.maisAntigaMin / 60)}h${String(p.maisAntigaMin % 60).padStart(2, '0')}` });
  }
  for (const m of s.maquininhas) {
    if (m.atendimento.emAtendimento > 10) lista.push({ nivel: 'medio', texto: `${m.produto}: ${m.atendimento.emAtendimento} estabelecimentos em atendimento agora` });
  }
  return lista;
}

// ---------- Financeiro ----------

export function resultadoMensal(meses: FinanceiroMes[]) {
  return meses.map((m) => {
    const receita = m.receitaSubadquirencia + m.receitaProjetos + m.receitaWhitelabel;
    const despesa = m.despesaPessoal + m.despesaFerramentas + m.despesaMarketing + m.despesaOperacional;
    return { mes: m.mes, receita, despesa, resultado: receita - despesa, margemPct: r1(((receita - despesa) / receita) * 100) };
  });
}
export type ResultadoMes = ReturnType<typeof resultadoMensal>[number];

export function financeiroAtual(res: ResultadoMes[], caixa: Caixa) {
  const a = res[res.length - 1];
  const b = res[res.length - 2] ?? a;
  return {
    mes: a.mes,
    mesAnterior: b.mes,
    receita: a.receita,
    receitaVarPct: r1((a.receita / b.receita - 1) * 100),
    resultado: a.resultado,
    margemPct: a.margemPct,
    margemAnteriorPct: b.margemPct,
    saldoCaixa: caixa.saldoCaixa,
    coberturaMeses: r1(caixa.saldoCaixa / a.despesa),
    caixaProjetado: caixa.saldoCaixa + caixa.contasReceber30d - caixa.contasPagar30d,
  };
}

export function receitaPorLinha(m: FinanceiroMes) {
  return [
    { rotulo: 'Subadquirência', valor: m.receitaSubadquirencia },
    { rotulo: 'Projetos', valor: m.receitaProjetos },
    { rotulo: 'Whitelabel', valor: m.receitaWhitelabel },
  ];
}

export function despesaPorCategoria(m: FinanceiroMes) {
  return [
    { rotulo: 'Pessoal', valor: m.despesaPessoal },
    { rotulo: 'Marketing', valor: m.despesaMarketing },
    { rotulo: 'Operacional', valor: m.despesaOperacional },
    { rotulo: 'Ferramentas', valor: m.despesaFerramentas },
  ];
}

/**
 * Se a data da próxima cobrança já passou, avança para o próximo ciclo
 * (12 meses nos planos anuais, 1 mês nos demais), mantendo o dia do mês.
 */
export function proximaCobrancaAtual(a: Assinatura, hoje: string): Assinatura {
  if (a.proximaCobranca >= hoje) return a;
  const passo = /anual/i.test(a.ciclo) && !/rateado/i.test(a.ciclo) ? 12 : 1;
  const [ano, mes, dia] = a.proximaCobranca.split('-').map(Number);
  let data = a.proximaCobranca;
  for (let k = passo; data < hoje && k <= 240; k += passo) {
    const alvo = new Date(Date.UTC(ano, mes - 1 + k, 1));
    const ultimoDia = new Date(Date.UTC(alvo.getUTCFullYear(), alvo.getUTCMonth() + 1, 0)).getUTCDate();
    alvo.setUTCDate(Math.min(dia, ultimoDia));
    data = alvo.toISOString().slice(0, 10);
  }
  return { ...a, proximaCobranca: data };
}

export function custosRecorrentes(lista: Assinatura[]) {
  const total = soma(lista, (a) => a.valorMensalBrl);
  const agrupar = (chave: (a: Assinatura) => string) => {
    const mapa = new Map<string, number>();
    for (const a of lista) mapa.set(chave(a), (mapa.get(chave(a)) ?? 0) + a.valorMensalBrl);
    return [...mapa].map(([rotulo, valor]) => ({ rotulo, valor: valor >= 1000 ? Math.round(valor) : valor })).sort((x, y) => y.valor - x.valor);
  };
  return {
    totalMensal: Math.round(total),
    totalAnual: Math.round(total * 12),
    quantidade: lista.length,
    ia: soma(lista.filter((a) => a.categoria === 'IA'), (a) => a.valorMensalBrl),
    infraestrutura: soma(lista.filter((a) => a.categoria === 'Infraestrutura'), (a) => a.valorMensalBrl),
    variavel: soma(lista.filter((a) => a.ciclo === 'Variável'), (a) => a.valorMensalBrl),
    /** Próxima cobrança (a mais cedo) e quanto sai nela. */
    proxima: [...lista].sort((x, y) => x.proximaCobranca.localeCompare(y.proximaCobranca))[0],
    /** Cartões em uso, com o total mensal de cada um. */
    cartoes: [...lista.reduce((m, a) => { if (a.cartao) { const k = a.cartao.bandeira + ' ' + a.cartao.final; const c = m.get(k) ?? { ...a.cartao, servicos: [] as string[], total: 0 }; c.servicos.push(a.ferramenta); c.total += a.valorMensalBrl; m.set(k, c); } return m; }, new Map<string, NonNullable<Assinatura['cartao']> & { servicos: string[]; total: number }>()).values()],
    porCategoria: agrupar((a) => a.categoria),
    porArea: agrupar((a) => a.area),
  };
}

export function unitEconomics(meses: UnitMes[]) {
  const serie = meses.map((m) => ({ mes: m.mes, cac: Math.round(m.investimentoMarketing / m.novosEcs) }));
  const u = meses[meses.length - 1];
  const cac = u.investimentoMarketing / u.novosEcs;
  const margemMes = u.receitaMediaPorEc * METAS.margemContribuicao;
  const ltv = margemMes / (u.churnMensalPct / 100);
  return {
    serie,
    mes: u.mes,
    cac: Math.round(cac),
    ltv: Math.round(ltv),
    ltvCac: r1(ltv / cac),
    paybackMeses: r1(cac / margemMes),
    churnPct: u.churnMensalPct,
    receitaMediaPorEc: u.receitaMediaPorEc,
  };
}
