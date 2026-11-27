// DADOS DE EXEMPLO (fictícios), exceto os 52 clientes da Verum Capital.
// Substitua o corpo da função pela leitura real (sistema de pagamentos, adquirente e
// ferramenta de atendimento/WhatsApp).
import type { SuporteResumo } from '@/lib/tipos';

export async function buscarSuporte(): Promise<SuporteResumo> {
  return SUPORTE;
}

const SUPORTE: SuporteResumo = {
  // Equipe real; números fictícios (somam com os painéis de produto abaixo).
  equipe: [
    { nome: 'Lorrany', situacao: 'Em atendimento', pagamentos: 15, aprovacoes: 22, resolvidos: 14, emAberto: 10, primeiraRespostaMin: 5 },
    { nome: 'Henrique', situacao: 'Em atendimento', pagamentos: 13, aprovacoes: 18, resolvidos: 22, emAberto: 13, primeiraRespostaMin: 7 },
    { nome: 'Bryan', situacao: 'Disponível', pagamentos: 9, aprovacoes: 12, resolvidos: 22, emAberto: 12, primeiraRespostaMin: 9 },
  ],
  pagamentos: [
    {
      produto: 'Verum Capital',
      clientes: 52,
      suporteLanca: { recebidas: 38, aguardandoLancamento: 4, aguardandoCliente: 6, pagas: 28 },
      clienteLanca: { lancadas: 44, aguardandoSuporte: 5, pagas: 39 },
      boletos: 47,
      pix: 35,
      valorPagoHoje: 1842300,
      tempoMedioMin: 38,
      maisAntigaMin: 112,
    },
    {
      produto: 'Repacta',
      clientes: null,
      suporteLanca: { recebidas: 12, aguardandoLancamento: 1, aguardandoCliente: 2, pagas: 9 },
      clienteLanca: { lancadas: 15, aguardandoSuporte: 2, pagas: 13 },
      boletos: 16,
      pix: 11,
      valorPagoHoje: 412800,
      tempoMedioMin: 31,
      maisAntigaMin: 54,
    },
  ],
  maquininhas: [
    {
      produto: 'Verum Pay',
      clientes: 1284,
      maquininhas: 1712,
      tpvHoje: 486200,
      tpvMes: 9840000,
      transacoesHoje: { credito: 6420, debito: 4180, pix: 2310 },
      atendimento: { emAtendimento: 14, aguardandoCliente: 6, resolvidosHoje: 37, primeiraRespostaMin: 6 },
      motivos: [
        { motivo: 'Maquininha sem conexão', qtd: 11 },
        { motivo: 'Recebíveis e antecipação', qtd: 9 },
        { motivo: 'Acesso à conta', qtd: 7 },
        { motivo: 'Troca de equipamento ou bobina', qtd: 5 },
      ],
    },
    {
      produto: 'Whitelabel',
      clientes: 3940,
      maquininhas: 5210,
      tpvHoje: 1210000,
      tpvMes: 24600000,
      transacoesHoje: { credito: 15880, debito: 10240, pix: 6020 },
      atendimento: { emAtendimento: 9, aguardandoCliente: 3, resolvidosHoje: 21, primeiraRespostaMin: 11 },
      motivos: [
        { motivo: 'Cadastro de estabelecimento', qtd: 6 },
        { motivo: 'Conciliação e repasse', qtd: 4 },
        { motivo: 'Logística de maquininhas', qtd: 2 },
      ],
      parceiros: 17,
      topParceiros: [
        { nome: 'Parceiro Alfa', tpvMes: 6200000, clientes: 980 },
        { nome: 'Parceiro Beta', tpvMes: 4800000, clientes: 760 },
        { nome: 'Parceiro Gama', tpvMes: 3100000, clientes: 520 },
      ],
    },
  ],
};
