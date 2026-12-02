// DADOS DE EXEMPLO (fictícios). Substitua o corpo das funções pela chamada à API real.
import { lerAssinaturas } from '@/lib/fontes/assinaturas';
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
  return lerAssinaturas();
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
