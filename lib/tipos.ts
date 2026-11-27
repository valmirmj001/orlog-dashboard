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

export type StatusProjeto = 'No prazo' | 'Em andamento' | 'Atenção' | 'Atrasado';
export type Impacto = 'Alto' | 'Médio' | 'Baixo';

/** Projeto acompanhado pela equipe (lido de dados/projetos.json). Datas em AAAA-MM-DD. */
export type Projeto = {
  projeto: string;
  cliente: string;
  descricao: string;
  status: StatusProjeto;
  /** Frase curta que explica o status, ex.: 'Marco 2 · 10 dias além do prazo de 15/11'. */
  statusDetalhe: string;
  etapasConcluidas: number;
  etapasTotal: number;
  /** Como o projeto chama as etapas: 'etapas', 'marcos'... */
  rotuloEtapas: string;
  etapaAtual: string;
  proximoMarco: { nome: string; data: string };
  entregaFinal: { rotulo: string; data: string; texto: string };
  riscoPrincipal: string;
  destaque?: string;
  /** Principal pendência que trava o prazo. prazo null = sem data. */
  pendencia: { texto: string; comQuem: string; prazo: string | null; impacto: Impacto };
  /** Data dos registros mais recentes da equipe usados na atualização. */
  registrosAte: string;
  fonte: string;
  /** Etapas ou marcos do projeto, na ordem do plano (aparecem no detalhe do projeto). */
  etapas?: { nome: string; status: StatusEscopo; quando: string }[];
  /** Resumo do escopo vigente, ex.: 'Login do cliente com saldo e extrato'. */
  escopoVigente?: string;
  /** Itens do escopo atual, na ordem da página da equipe (aparecem no detalhe do projeto). */
  escopo?: ItemEscopo[];
  /** O que ficou fora do escopo por ora. */
  foraEscopo?: { item: string; quando: string }[];
};

export type StatusEscopo = 'Entregue' | 'Em andamento' | 'Em aberto' | 'A fazer';

export type ItemEscopo = {
  item: string;
  status: StatusEscopo;
  /** Uma ou duas frases curtas. */
  descricao: string;
  /** Data da entrega ('23/10', '18 e 19/11') ou a dependência ('depende da Grafeno'). */
  quando: string;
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
