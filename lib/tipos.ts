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
  /** Sugestão à diretoria do relatório executivo (aparece no detalhe do projeto). */
  sugestaoDiretoria?: string;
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
  /** Identificador estável (usado para editar e excluir). */
  id: string;
  ferramenta: string;
  categoria: string;
  ciclo: string;
  valorOriginal: number;
  moeda: string;
  valorMensalBrl: number;
  proximaCobranca: string;
  area: string;
  /** Composição do valor, ex.: '22 usuários × R$ 138,00'. */
  detalhe?: string;
  /** Período coberto pela próxima cobrança, ex.: '27/12/2026 a 27/01/2027'. */
  periodo?: string;
  /** Cartão usado (só bandeira e 4 últimos dígitos). */
  cartao?: { bandeira: string; final: string; padrao: boolean; validade: string };
  /** Valor projetado (varia com o dólar). */
  projetado?: boolean;
  /** Gasto de cada mês fechado (serviços cobrados por uso). economia = descontos já abatidos. calculado = obtido pela variação informada no mês seguinte. */
  historico?: { mes: string; valor: number; economia?: number; calculado?: boolean }[];
  /** Previsão do mês corrente informada pelo fornecedor. */
  previsao?: { mes: string; valor: number };
};

export type UnitMes = {
  mes: string;
  investimentoMarketing: number;
  novosEcs: number;
  receitaMediaPorEc: number;
  churnMensalPct: number;
};

/* ---------- Suporte (atendimento por produto) ---------- */

/**
 * Produtos de pagamento assistido (Verum Capital, Repacta). Contagens do dia.
 * Fluxo "suporte lança": cliente manda no grupo de WhatsApp → suporte lança no sistema →
 * envia o print → cliente confirma → suporte paga e envia o comprovante.
 * Fluxo "cliente lança": cliente lança no sistema e avisa no grupo → suporte só aprova.
 */
export type SuportePagamentos = {
  produto: string;
  /** Contratos/clientes ativos. null = ainda não informado. */
  clientes: number | null;
  suporteLanca: { recebidas: number; aguardandoLancamento: number; aguardandoCliente: number; pagas: number };
  clienteLanca: { lancadas: number; aguardandoSuporte: number; pagas: number };
  boletos: number;
  pix: number;
  /** Valor pago hoje (R$). */
  valorPagoHoje: number;
  /** Tempo médio do pedido no grupo até o comprovante (min). */
  tempoMedioMin: number;
  /** Há quanto tempo está parada a solicitação pendente mais antiga (min). */
  maisAntigaMin: number;
};

/** Produtos de maquininha (Verum Pay e Whitelabel). */
export type SuporteMaquininha = {
  produto: string;
  /** Estabelecimentos com conta ativa. */
  clientes: number;
  maquininhas: number;
  tpvHoje: number;
  tpvMes: number;
  transacoesHoje: { credito: number; debito: number; pix: number };
  atendimento: { emAtendimento: number; aguardandoCliente: number; resolvidosHoje: number; primeiraRespostaMin: number };
  motivos: { motivo: string; qtd: number }[];
  /** Só Whitelabel: empresas parceiras e as maiores por TPV do mês. */
  parceiros?: number;
  topParceiros?: { nome: string; tpvMes: number; clientes: number }[];
};

/** Uma pessoa da equipe de suporte. Contagens do dia. */
export type AtendenteSuporte = {
  nome: string;
  situacao: 'Em atendimento' | 'Disponível' | 'Em pausa' | 'Ausente';
  /** Pagamentos lançados e pagos por ela (fluxo "suporte lança"). */
  pagamentos: number;
  /** Lançamentos de clientes aprovados (fluxo "cliente lança"). */
  aprovacoes: number;
  /** Atendimentos de maquininha (Verum Pay e Whitelabel) resolvidos. */
  resolvidos: number;
  /** Solicitações e atendimentos ainda abertos com ela. */
  emAberto: number;
  /** Tempo médio da 1ª resposta no grupo/chat (min). */
  primeiraRespostaMin: number;
};

export type SuporteResumo = { equipe: AtendenteSuporte[]; pagamentos: SuportePagamentos[]; maquininhas: SuporteMaquininha[] };

/** Rede Cappta: números reais do painel do intermediador (visão Completa), lidos de dados/cappta-rede.json. */
export type CapptaRedeMes = {
  mes: string; // AAAA-MM
  tpv: number;
  transacoes: number;
  ecsAtivos: number; // venderam mais de R$ 10 no mês
  novos: number;
  reativados: number;
  churn: number; // vendiam no mês anterior e pararam
  credenciados: number;
  split: number; // ECs que usaram split 2 ou mais vezes
  acumulo: number;
  recusadas: number;
  maquininhasComVenda: number;
  tpvPerdidoChurn: number;
};
export type CapptaRede = {
  fonte: string;
  parceiro: string;
  periodo: { inicio: string; fim: string };
  geradoEm: string;
  mesReferencia: string;
  mensal: CapptaRedeMes[];
  marketplaces: { nome: string; proprio: boolean; tpv: number; tpvAnt: number; transacoes: number; ecsAtivos: number }[];
  maioresEcs: { nome: string; marketplace: string; tpv: number; tpvAnt: number }[];
  modalidades: { rotulo: string; tpv: number }[];
  bandeiras: { rotulo: string; tpv: number }[];
  segmentos: { rotulo: string; tpv: number }[];
  terminais: { total: number; associados: number; parados: number; nuncaVenderam: number };
  /** Mapa: números por cidade × marketplace no mês de referência (e o TPV/ativos do mês anterior). */
  mapa: {
    marketplaces: string[];
    cidades: { nome: string; uf: string | null; x: number | null; y: number | null }[];
    linhas: { c: number; k: number; tpv: number; tpvAnt: number; qt: number; ativos: number; ativosAnt: number; churn: number }[];
  };
};

/** Vendas do mês corrente na Cappta (portal · Meus Indicadores). Valores em reais. */
export interface CapptaHoje {
  fonte: string;
  /** Data (AAAA-MM-DD) em que os números foram lidos. */
  capturadoEm: string;
  /** Mês corrente (AAAA-MM). */
  mes: string;
  vendasDia: number;
  vendasMes: number;
  transacoesAprovadas: number;
  /** Participação de cada produto nas vendas do mês, em %. */
  produtos: { rotulo: string; pct: number }[];
  ajustesCobrados: number;
  ajustesPendentes: number;
  chargeback: number;
}
