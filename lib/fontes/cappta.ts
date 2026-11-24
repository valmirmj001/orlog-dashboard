// DADOS DE EXEMPLO (fictícios). Substitua o corpo das funções pela chamada à API real.
import type { CapptaResumo, TpvDia } from '@/lib/tipos';

/**
 * Subadquirência Cappta: estabelecimentos, whitelabels, TPV e chamados.
 *
 * Para integrar de verdade, confirme com a Cappta o acesso à API ou ao relatório do
 * portal de parceiros (CAPPTA_API_URL e CAPPTA_API_TOKEN). Os chamados vêm da sua
 * ferramenta de suporte (Movidesk, Zendesk…). Se a Cappta só oferecer exportação,
 * importe o arquivo diário com o n8n para o banco e leia daqui.
 */
export async function buscarTpvPorDia(): Promise<TpvDia[]> {
  return TPV_POR_DIA;
}

export async function buscarResumoCappta(): Promise<CapptaResumo> {
  return RESUMO;
}

const TPV_POR_DIA: TpvDia[] = [
  {
    "data": "2026-11-01",
    "tpv": 393490.77
  },
  {
    "data": "2026-11-02",
    "tpv": 571696.98
  },
  {
    "data": "2026-11-03",
    "tpv": 566616.11
  },
  {
    "data": "2026-11-04",
    "tpv": 603228.51
  },
  {
    "data": "2026-11-05",
    "tpv": 700696.26
  },
  {
    "data": "2026-11-06",
    "tpv": 578699.46
  },
  {
    "data": "2026-11-07",
    "tpv": 430281.62
  },
  {
    "data": "2026-11-08",
    "tpv": 437503.1
  },
  {
    "data": "2026-11-09",
    "tpv": 615500.33
  },
  {
    "data": "2026-11-10",
    "tpv": 649166.94
  },
  {
    "data": "2026-11-11",
    "tpv": 556055.48
  },
  {
    "data": "2026-11-12",
    "tpv": 555443.42
  },
  {
    "data": "2026-11-13",
    "tpv": 583544.07
  },
  {
    "data": "2026-11-14",
    "tpv": 442730.4
  },
  {
    "data": "2026-11-15",
    "tpv": 410876.63
  },
  {
    "data": "2026-11-16",
    "tpv": 604316.26
  },
  {
    "data": "2026-11-17",
    "tpv": 656427.88
  },
  {
    "data": "2026-11-18",
    "tpv": 631011.4
  },
  {
    "data": "2026-11-19",
    "tpv": 601555.26
  },
  {
    "data": "2026-11-20",
    "tpv": 696520.86
  },
  {
    "data": "2026-11-21",
    "tpv": 445073.3
  },
  {
    "data": "2026-11-22",
    "tpv": 387756.16
  },
  {
    "data": "2026-11-23",
    "tpv": 654289.35
  }
];

const RESUMO: CapptaResumo = {
  "ecsAtivos": 1384,
  "ecsMesAnterior": 1342,
  "novosEcsMes": 58,
  "whitelabels": 17,
  "whitelabelsMesAnterior": 15,
  "chamadosAbertos": 23,
  "chamadosSlaRisco": 4,
  "tpvMesmoPeriodoMesAnterior": 13120000
};
