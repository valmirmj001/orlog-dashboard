// DADOS DE EXEMPLO (fictícios). Substitua o corpo das funções pela chamada à API real.
import type { Campanha, LeadDia } from '@/lib/tipos';

/**
 * Tráfego pago: campanhas ativas e leads por dia.
 *
 * Para integrar de verdade:
 *  - Meta Ads: Graph API /act_{AD_ACCOUNT_ID}/insights (campos spend, actions) com META_ACCESS_TOKEN.
 *  - Google Ads: Google Ads API (GAQL em campaign + metrics.cost_micros) com as credenciais OAuth.
 *  - Leads e qualificados vêm do CRM, cruzando pela UTM de campanha.
 * Use fetch(url, { next: { revalidate: 900 } }) para consultar no máximo a cada 15 minutos.
 */
export async function buscarCampanhas(): Promise<Campanha[]> {
  return CAMPANHAS;
}

export async function buscarLeadsPorDia(): Promise<LeadDia[]> {
  return LEADS_POR_DIA;
}

const CAMPANHAS: Campanha[] = [
  {
    "campanha": "Captação ECs – Pesquisa",
    "plataforma": "Google Ads",
    "status": "Ativa",
    "investimento": 12400,
    "leads": 148,
    "qualificados": 66
  },
  {
    "campanha": "Maquininha Sem Aluguel – Feed",
    "plataforma": "Meta Ads",
    "status": "Ativa",
    "investimento": 9800,
    "leads": 162,
    "qualificados": 44
  },
  {
    "campanha": "Whitelabel B2B – LinkedIn",
    "plataforma": "LinkedIn Ads",
    "status": "Ativa",
    "investimento": 7300,
    "leads": 41,
    "qualificados": 23
  },
  {
    "campanha": "Remarketing Lojistas",
    "plataforma": "Meta Ads",
    "status": "Ativa",
    "investimento": 4200,
    "leads": 96,
    "qualificados": 31
  },
  {
    "campanha": "Taxa Zero Pix – Performance Max",
    "plataforma": "Google Ads",
    "status": "Ativa",
    "investimento": 5600,
    "leads": 104,
    "qualificados": 32
  },
  {
    "campanha": "Vídeo Institucional",
    "plataforma": "YouTube Ads",
    "status": "Ativa",
    "investimento": 2500,
    "leads": 46,
    "qualificados": 16
  }
];

const LEADS_POR_DIA: LeadDia[] = [
  {
    "data": "2026-11-01",
    "leads": 17,
    "qualificados": 6
  },
  {
    "data": "2026-11-02",
    "leads": 26,
    "qualificados": 9
  },
  {
    "data": "2026-11-03",
    "leads": 33,
    "qualificados": 12
  },
  {
    "data": "2026-11-04",
    "leads": 26,
    "qualificados": 9
  },
  {
    "data": "2026-11-05",
    "leads": 31,
    "qualificados": 11
  },
  {
    "data": "2026-11-06",
    "leads": 29,
    "qualificados": 10
  },
  {
    "data": "2026-11-07",
    "leads": 15,
    "qualificados": 5
  },
  {
    "data": "2026-11-08",
    "leads": 19,
    "qualificados": 7
  },
  {
    "data": "2026-11-09",
    "leads": 25,
    "qualificados": 9
  },
  {
    "data": "2026-11-10",
    "leads": 30,
    "qualificados": 11
  },
  {
    "data": "2026-11-11",
    "leads": 25,
    "qualificados": 9
  },
  {
    "data": "2026-11-12",
    "leads": 26,
    "qualificados": 9
  },
  {
    "data": "2026-11-13",
    "leads": 30,
    "qualificados": 11
  },
  {
    "data": "2026-11-14",
    "leads": 21,
    "qualificados": 7
  },
  {
    "data": "2026-11-15",
    "leads": 16,
    "qualificados": 6
  },
  {
    "data": "2026-11-16",
    "leads": 27,
    "qualificados": 10
  },
  {
    "data": "2026-11-17",
    "leads": 32,
    "qualificados": 11
  },
  {
    "data": "2026-11-18",
    "leads": 36,
    "qualificados": 13
  },
  {
    "data": "2026-11-19",
    "leads": 32,
    "qualificados": 11
  },
  {
    "data": "2026-11-20",
    "leads": 29,
    "qualificados": 10
  },
  {
    "data": "2026-11-21",
    "leads": 22,
    "qualificados": 8
  },
  {
    "data": "2026-11-22",
    "leads": 15,
    "qualificados": 5
  },
  {
    "data": "2026-11-23",
    "leads": 35,
    "qualificados": 13
  }
];
