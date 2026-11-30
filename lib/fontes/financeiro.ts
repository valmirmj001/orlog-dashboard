// DADOS DE EXEMPLO (fictícios). Substitua o corpo das funções pela chamada à API real.
import type { Assinatura, Caixa, FinanceiroMes, UnitMes } from '@/lib/tipos';

/**
 * Financeiro (somente para o painel do CEO).
 *
 * Para integrar de verdade:
 *  - Receitas, despesas e caixa: API do ERP (Omie, Conta Azul, Bling) ou Open Finance (Pluggy, Belvo).
 *  - Assinaturas: Vercel (API de billing), Anthropic (Admin API: relatórios de uso e custo),
 *    AWS (Cost Explorer) e as transações recorrentes do cartão corporativo via Open Finance.
 */
export async function buscarFinanceiroMensal(): Promise<FinanceiroMes[]> {
  return FINANCEIRO;
}

export async function buscarCaixa(): Promise<Caixa> {
  return CAIXA;
}

export async function buscarAssinaturas(): Promise<Assinatura[]> {
  return ASSINATURAS;
}

export async function buscarUnitEconomics(): Promise<UnitMes[]> {
  return UNIT;
}

const FINANCEIRO: FinanceiroMes[] = [
  {
    "mes": "2025-11",
    "receitaSubadquirencia": 122495,
    "receitaProjetos": 97878,
    "receitaWhitelabel": 32860,
    "despesaPessoal": 128000,
    "despesaFerramentas": 12154,
    "despesaMarketing": 45000,
    "despesaOperacional": 27070
  },
  {
    "mes": "2025-12",
    "receitaSubadquirencia": 129135,
    "receitaProjetos": 94001,
    "receitaWhitelabel": 33189,
    "despesaPessoal": 128000,
    "despesaFerramentas": 12642,
    "despesaMarketing": 45000,
    "despesaOperacional": 27381
  },
  {
    "mes": "2026-01",
    "receitaSubadquirencia": 135813,
    "receitaProjetos": 88836,
    "receitaWhitelabel": 33520,
    "despesaPessoal": 128000,
    "despesaFerramentas": 12834,
    "despesaMarketing": 36000,
    "despesaOperacional": 27571
  },
  {
    "mes": "2026-02",
    "receitaSubadquirencia": 143367,
    "receitaProjetos": 91636,
    "receitaWhitelabel": 35532,
    "despesaPessoal": 138240,
    "despesaFerramentas": 13216,
    "despesaMarketing": 45000,
    "despesaOperacional": 28350
  },
  {
    "mes": "2026-03",
    "receitaSubadquirencia": 149984,
    "receitaProjetos": 94246,
    "receitaWhitelabel": 35887,
    "despesaPessoal": 138240,
    "despesaFerramentas": 13320,
    "despesaMarketing": 36000,
    "despesaOperacional": 28961
  },
  {
    "mes": "2026-04",
    "receitaSubadquirencia": 153363,
    "receitaProjetos": 88187,
    "receitaWhitelabel": 36246,
    "despesaPessoal": 138240,
    "despesaFerramentas": 13906,
    "despesaMarketing": 48000,
    "despesaOperacional": 28426
  },
  {
    "mes": "2026-05",
    "receitaSubadquirencia": 159276,
    "receitaProjetos": 88229,
    "receitaWhitelabel": 38421,
    "despesaPessoal": 138240,
    "despesaFerramentas": 14491,
    "despesaMarketing": 48000,
    "despesaOperacional": 28189
  },
  {
    "mes": "2026-06",
    "receitaSubadquirencia": 164336,
    "receitaProjetos": 82118,
    "receitaWhitelabel": 38805,
    "despesaPessoal": 138240,
    "despesaFerramentas": 14553,
    "despesaMarketing": 52000,
    "despesaOperacional": 28018
  },
  {
    "mes": "2026-07",
    "receitaSubadquirencia": 174180,
    "receitaProjetos": 89452,
    "receitaWhitelabel": 39193,
    "despesaPessoal": 149299,
    "despesaFerramentas": 15164,
    "despesaMarketing": 52000,
    "despesaOperacional": 27813
  },
  {
    "mes": "2026-08",
    "receitaSubadquirencia": 182945,
    "receitaProjetos": 90531,
    "receitaWhitelabel": 41544,
    "despesaPessoal": 149299,
    "despesaFerramentas": 15187,
    "despesaMarketing": 48000,
    "despesaOperacional": 28322
  },
  {
    "mes": "2026-09",
    "receitaSubadquirencia": 189534,
    "receitaProjetos": 96457,
    "receitaWhitelabel": 41960,
    "despesaPessoal": 149299,
    "despesaFerramentas": 15481,
    "despesaMarketing": 36000,
    "despesaOperacional": 28956
  },
  {
    "mes": "2026-10",
    "receitaSubadquirencia": 193329,
    "receitaProjetos": 92941,
    "receitaWhitelabel": 42380,
    "despesaPessoal": 149299,
    "despesaFerramentas": 16185,
    "despesaMarketing": 44500,
    "despesaOperacional": 28920
  }
];

const CAIXA: Caixa = {
  "data": "2026-11-23",
  "saldoCaixa": 612000,
  "contasReceber30d": 214000,
  "contasPagar30d": 236000
};

const ASSINATURAS: Assinatura[] = [
  {
    "ferramenta": "Vercel Pro",
    "categoria": "Infraestrutura",
    "ciclo": "Mensal",
    "valorOriginal": 100,
    "moeda": "USD",
    "valorMensalBrl": 540,
    "proximaCobranca": "2026-12-01",
    "area": "Desenvolvimento"
  },
  {
    "ferramenta": "Anthropic API (uso)",
    "categoria": "IA",
    "ciclo": "Variável",
    "valorOriginal": 540,
    "moeda": "USD",
    "valorMensalBrl": 2916,
    "proximaCobranca": "2026-12-01",
    "area": "Desenvolvimento"
  },
  {
    // Valor real (fatura da Anthropic): 22 × Team plan Standard a R$ 138,00 por mês.
    "ferramenta": "Claude Team",
    "categoria": "IA",
    "ciclo": "Mensal",
    "valorOriginal": 3036,
    "moeda": "BRL",
    "valorMensalBrl": 3036,
    "proximaCobranca": "2026-12-27",
    "area": "Toda a empresa",
    "detalhe": "22 usuários × R$ 138,00 (plano Team Standard)",
    "periodo": "27/12/2026 a 27/01/2027",
    "cartao": { "bandeira": "Mastercard", "final": "0886", "padrao": true, "validade": "10/2034" },
    "projetado": true
  },
  {
    "ferramenta": "Supabase Pro",
    "categoria": "Infraestrutura",
    "ciclo": "Mensal",
    "valorOriginal": 25,
    "moeda": "USD",
    "valorMensalBrl": 135,
    "proximaCobranca": "2026-12-03",
    "area": "Desenvolvimento"
  },
  {
    "ferramenta": "AWS",
    "categoria": "Infraestrutura",
    "ciclo": "Variável",
    "valorOriginal": 620,
    "moeda": "USD",
    "valorMensalBrl": 3348,
    "proximaCobranca": "2026-12-02",
    "area": "Desenvolvimento"
  },
  {
    "ferramenta": "GitHub Team",
    "categoria": "Desenvolvimento",
    "ciclo": "Mensal",
    "valorOriginal": 48,
    "moeda": "USD",
    "valorMensalBrl": 259,
    "proximaCobranca": "2026-12-10",
    "area": "Desenvolvimento"
  },
  {
    "ferramenta": "Google Workspace",
    "categoria": "Produtividade",
    "ciclo": "Mensal",
    "valorOriginal": 1260,
    "moeda": "BRL",
    "valorMensalBrl": 1260,
    "proximaCobranca": "2026-12-01",
    "area": "Toda a empresa"
  },
  {
    "ferramenta": "Figma Professional",
    "categoria": "Design",
    "ciclo": "Mensal",
    "valorOriginal": 45,
    "moeda": "USD",
    "valorMensalBrl": 243,
    "proximaCobranca": "2026-12-12",
    "area": "Desenvolvimento"
  },
  {
    "ferramenta": "ClickUp Business",
    "categoria": "Gestão",
    "ciclo": "Mensal",
    "valorOriginal": 72,
    "moeda": "USD",
    "valorMensalBrl": 389,
    "proximaCobranca": "2026-12-08",
    "area": "Toda a empresa"
  },
  {
    "ferramenta": "CRM (Kommo)",
    "categoria": "Comercial",
    "ciclo": "Mensal",
    "valorOriginal": 1490,
    "moeda": "BRL",
    "valorMensalBrl": 1490,
    "proximaCobranca": "2026-12-15",
    "area": "Comercial"
  },
  {
    "ferramenta": "WhatsApp Business API",
    "categoria": "Comercial",
    "ciclo": "Variável",
    "valorOriginal": 980,
    "moeda": "BRL",
    "valorMensalBrl": 980,
    "proximaCobranca": "2026-12-01",
    "area": "Comercial"
  },
  {
    // Valor real (painel da Cloudfy): plano Cloud Advanced, ativo desde 24/09/2026.
    "ferramenta": "Cloudfy (n8n)",
    "categoria": "Automação",
    "ciclo": "Mensal",
    "valorOriginal": 83.19,
    "moeda": "BRL",
    "valorMensalBrl": 83.19,
    "proximaCobranca": "2026-12-24",
    "area": "Desenvolvimento",
    "detalhe": "Cloud Advanced · ativa desde 24/09/2026 · ciclo atual 24/11 a 24/12",
    "cartao": { "bandeira": "Mastercard", "final": "1771", "padrao": false, "validade": "11/2033" }
  },
  {
    "ferramenta": "Movidesk",
    "categoria": "Suporte",
    "ciclo": "Mensal",
    "valorOriginal": 890,
    "moeda": "BRL",
    "valorMensalBrl": 890,
    "proximaCobranca": "2026-12-10",
    "area": "Suporte"
  },
  {
    "ferramenta": "Canva Teams",
    "categoria": "Marketing",
    "ciclo": "Anual rateado",
    "valorOriginal": 95,
    "moeda": "BRL",
    "valorMensalBrl": 95,
    "proximaCobranca": "2027-03-01",
    "area": "Marketing"
  },
  {
    "ferramenta": "Domínios e certificados",
    "categoria": "Infraestrutura",
    "ciclo": "Anual rateado",
    "valorOriginal": 120,
    "moeda": "BRL",
    "valorMensalBrl": 120,
    "proximaCobranca": "2027-02-14",
    "area": "Desenvolvimento"
  },
  {
    "ferramenta": "Contabilidade",
    "categoria": "Serviços",
    "ciclo": "Mensal",
    "valorOriginal": 2400,
    "moeda": "BRL",
    "valorMensalBrl": 2400,
    "proximaCobranca": "2026-12-05",
    "area": "Administrativo"
  }
];

const UNIT: UnitMes[] = [
  {
    "mes": "2025-11",
    "investimentoMarketing": 45000,
    "novosEcs": 60,
    "receitaMediaPorEc": 218.91,
    "churnMensalPct": 1.7
  },
  {
    "mes": "2025-12",
    "investimentoMarketing": 45000,
    "novosEcs": 58,
    "receitaMediaPorEc": 211.95,
    "churnMensalPct": 2.1
  },
  {
    "mes": "2026-01",
    "investimentoMarketing": 36000,
    "novosEcs": 48,
    "receitaMediaPorEc": 208.05,
    "churnMensalPct": 1.9
  },
  {
    "mes": "2026-02",
    "investimentoMarketing": 45000,
    "novosEcs": 51,
    "receitaMediaPorEc": 231.53,
    "churnMensalPct": 1.7
  },
  {
    "mes": "2026-03",
    "investimentoMarketing": 36000,
    "novosEcs": 45,
    "receitaMediaPorEc": 229.75,
    "churnMensalPct": 1.6
  },
  {
    "mes": "2026-04",
    "investimentoMarketing": 48000,
    "novosEcs": 52,
    "receitaMediaPorEc": 232.9,
    "churnMensalPct": 1.7
  },
  {
    "mes": "2026-05",
    "investimentoMarketing": 48000,
    "novosEcs": 55,
    "receitaMediaPorEc": 211.59,
    "churnMensalPct": 2
  },
  {
    "mes": "2026-06",
    "investimentoMarketing": 52000,
    "novosEcs": 61,
    "receitaMediaPorEc": 231.93,
    "churnMensalPct": 1.9
  },
  {
    "mes": "2026-07",
    "investimentoMarketing": 52000,
    "novosEcs": 50,
    "receitaMediaPorEc": 209.08,
    "churnMensalPct": 1.9
  },
  {
    "mes": "2026-08",
    "investimentoMarketing": 48000,
    "novosEcs": 44,
    "receitaMediaPorEc": 205.02,
    "churnMensalPct": 2.3
  },
  {
    "mes": "2026-09",
    "investimentoMarketing": 36000,
    "novosEcs": 56,
    "receitaMediaPorEc": 215.65,
    "churnMensalPct": 2.3
  },
  {
    "mes": "2026-10",
    "investimentoMarketing": 44500,
    "novosEcs": 58,
    "receitaMediaPorEc": 212.37,
    "churnMensalPct": 1.9
  }
];
