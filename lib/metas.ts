// Metas e premissas definidas pela gestão. Ajuste aqui e todos os painéis passam a usar os novos valores.
export const METAS = {
  /** Orçamento mensal de mídia paga (R$). */
  investimentoMensal: 60000,
  /** Custo máximo aceitável por lead qualificado (R$). */
  cplQualificado: 180,
  /** Meta de TPV (volume transacionado) do mês na Cappta (R$). */
  tpvMensal: 18000000,
  /** Dias considerados no mês para calcular a meta proporcional. */
  diasMes: 30,
  /** Margem de contribuição usada no cálculo do LTV (0,40 = 40%). */
  margemContribuicao: 0.4,
  /** LTV/CAC mínimo considerado saudável. */
  ltvCacMinimo: 3,
} as const;

/** Meta de TPV da rede Cappta por mês (AAAA-MM → R$). Inclua aqui as metas dos próximos meses. */
export const METAS_TPV: Record<string, number> = {
  '2026-12': 13000000,
};

/** Tempo que cada tela fica no ar na TV (ms). */
export const TEMPO_POR_TELA_MS = 30000;

/** Intervalo para a TV buscar dados novos (ms). */
export const ATUALIZAR_DADOS_MS = 5 * 60 * 1000;
