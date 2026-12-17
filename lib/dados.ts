// Junta as fontes e calcula os indicadores de cada painel. Roda só no servidor.
import { buscarResumoCappta, buscarTpvPorDia } from '@/lib/fontes/cappta';
import { buscarFunil, buscarResumoCrm } from '@/lib/fontes/crm';
import { buscarAssinaturas, buscarCaixa, buscarFinanceiroMensal, buscarUnitEconomics } from '@/lib/fontes/financeiro';
import { buscarCapptaRede } from '@/lib/fontes/capptaRede';
import { buscarCapptaHoje } from '@/lib/fontes/capptaHoje';
import { buscarCampanhas, buscarLeadsPorDia } from '@/lib/fontes/marketing';
import { armazenamento, variaveisRedis } from '@/lib/fontes/assinaturas';
import { buscarProjetos } from '@/lib/fontes/projetos';
import { buscarSuporte } from '@/lib/fontes/suporte';
import * as ind from '@/lib/indicadores';

export async function carregarOperacao() {
  const [campanhas, leadsPorDia, funil, crm, tpvPorDia, cappta, proj, suporte, rede, capptaHoje] = await Promise.all([
    buscarCampanhas(),
    buscarLeadsPorDia(),
    buscarFunil(),
    buscarResumoCrm(),
    buscarTpvPorDia(),
    buscarResumoCappta(),
    buscarProjetos(),
    buscarSuporte(),
    buscarCapptaRede(),
    buscarCapptaHoje(),
  ]);
  const marketing = ind.kpiMarketing(campanhas);
  const kc = ind.kpiCappta(tpvPorDia, cappta);
  const kr = ind.kpiRede(rede);
  const projetos = proj.projetos;
  // Projetos usam a data real de hoje (fuso de São Paulo).
  const hojeReal = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  return {
    // Data de referência dos dados (último dia com TPV). Na integração real, use a data de hoje.
    hoje: tpvPorDia[tpvPorDia.length - 1]?.data ?? new Date().toISOString().slice(0, 10),
    campanhas: campanhas.map((c) => ({ ...c, cplQualificado: ind.cplPorCampanha(c) })),
    leadsPorDia,
    funil: [...funil].sort((a, b) => a.ordem - b.ordem),
    crm,
    tpvAcumulado: ind.tpvAcumulado(tpvPorDia),
    cappta,
    hojeReal,
    projetos,
    projetosAtualizadosEm: proj.atualizadoEm,
    marketing,
    kpiCappta: kc,
    kpiProjetos: ind.kpiProjetos(projetos, hojeReal),
    suporte,
    /** Rede Cappta: dados reais do painel do intermediador (visão Completa). */
    rede,
    kpiRede: kr,
    /** Cappta hoje: vendas do mês corrente (portal Cappta). */
    capptaHoje,
    kpiHoje: ind.kpiHoje(capptaHoje, rede),
    novosEcsMes: cappta.novosEcsMes,
    alertas: [...ind.alertasSuporte(suporte), ...ind.alertas(marketing, crm, cappta, projetos, hojeReal), ...ind.alertasRede(rede, kr)],
  };
}
export type DadosOperacao = Awaited<ReturnType<typeof carregarOperacao>>;

export async function carregarCeo() {
  const [operacao, financeiro, caixa, gravadas, unit] = await Promise.all([
    carregarOperacao(),
    buscarFinanceiroMensal(),
    buscarCaixa(),
    buscarAssinaturas(),
    buscarUnitEconomics(),
  ]);
  const resultado = ind.resultadoMensal(financeiro);
  // Cobranças com data já vencida passam para o próximo ciclo (data de hoje em São Paulo).
  const assinaturas = gravadas.map((a) => ind.proximaCobrancaAtual(a, operacao.hojeReal));
  const ultimo = financeiro[financeiro.length - 1];
  return {
    operacao,
    resultado,
    atual: ind.financeiroAtual(resultado, caixa),
    caixa,
    receitaPorLinha: ind.receitaPorLinha(ultimo),
    despesaPorCategoria: ind.despesaPorCategoria(ultimo),
    assinaturas: [...assinaturas].sort((a, b) => b.valorMensalBrl - a.valorMensalBrl),
    custos: ind.custosRecorrentes(assinaturas),
    unit: ind.unitEconomics(unit),
    /** Onde as assinaturas são gravadas (define se o CEO pode editar). */
    armazenamento: armazenamento(),
    /** Diagnóstico: nomes das variáveis de Redis encontradas no servidor (sem valores). */
    variaveisRedis: variaveisRedis(),
  };
}
export type DadosCeo = Awaited<ReturnType<typeof carregarCeo>>;
