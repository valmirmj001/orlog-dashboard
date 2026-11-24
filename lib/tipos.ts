// Formatos de dados usados pelos painéis. Cada fonte (lib/fontes) devolve estes formatos,
// seja com dados de exemplo, seja chamando a API real.

export type Campanha = {
  campanha: string;
  plataforma: string;
  status: string;
  investimento: number;
  leads: number;
  qualificados: number;
};

export type EtapaFunil = { ordem: number; etapa: string; quantidade: number };

export type CrmResumo = {
  leadsHoje: number;
  leadsOntem: number;
  esperaAcima2h: number;
  tempoRespostaMin: number;
};

export type LeadDia = { data: string; leads: number; qualificados: number };

export type TpvDia = { data: string; tpv: number };

export type CapptaResumo = {
  ecsAtivos: number;
  ecsMesAnterior: number;
  novosEcsMes: number;
  whitelabels: number;
  whitelabelsMesAnterior: number;
  chamadosAbertos: number;
  chamadosSlaRisco: number;
  tpvMesmoPeriodoMesAnterior: number;
};

export type StatusProjeto = 'No prazo' | 'Em risco' | 'Atrasado' | 'Aguardando cliente';

export type Projeto = {
  projeto: string;
  status: StatusProjeto;
  progresso: number;
  inicio: string;
  prazo: string;
  horasRealizadas: number;
  horasPrevistas: number;
  pendenteCliente: boolean;
  pendencia: string;
  impacto: 'Alto' | 'Médio' | 'Baixo';
  proximaEntrega: string;
};

export type FinanceiroMes = {
  mes: string; // AAAA-MM
  receitaSubadquirencia: number;
  receitaProjetos: number;
  receitaWhitelabel: number;
  despesaPessoal: number;
  despesaFerramentas: number;
  despesaMarketing: number;
  despesaOperacional: number;
};

export type Caixa = { data: string; saldoCaixa: number; contasReceber30d: number; contasPagar30d: number };

export type Assinatura = {
  ferramenta: string;
  categoria: string;
  ciclo: string;
  valorOriginal: number;
  moeda: string;
  valorMensalBrl: number;
  proximaCobranca: string;
  area: string;
};

export type UnitMes = {
  mes: string;
  investimentoMarketing: number;
  novosEcs: number;
  receitaMediaPorEc: number;
  churnMensalPct: number;
};
