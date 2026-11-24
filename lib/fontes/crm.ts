// DADOS DE EXEMPLO (fictícios). Substitua o corpo das funções pela chamada à API real.
import type { CrmResumo, EtapaFunil } from '@/lib/tipos';

/**
 * CRM: leads do tráfego pago por etapa e situação do atendimento.
 *
 * Para integrar de verdade, use a API do seu CRM (Kommo, RD Station, HubSpot…) filtrando
 * os leads com origem em tráfego pago. O ideal é receber webhooks de mudança de etapa
 * e gravar no banco (Supabase), em vez de consultar a API a cada acesso.
 * Credenciais: CRM_API_URL e CRM_API_TOKEN nas variáveis de ambiente.
 */
export async function buscarFunil(): Promise<EtapaFunil[]> {
  return FUNIL;
}

export async function buscarResumoCrm(): Promise<CrmResumo> {
  return RESUMO;
}

const FUNIL: EtapaFunil[] = [
  {
    "ordem": 1,
    "etapa": "Em espera",
    "quantidade": 48
  },
  {
    "ordem": 2,
    "etapa": "Em conversação",
    "quantidade": 126
  },
  {
    "ordem": 3,
    "etapa": "Qualificados",
    "quantidade": 212
  },
  {
    "ordem": 4,
    "etapa": "Não qualificados",
    "quantidade": 174
  },
  {
    "ordem": 5,
    "etapa": "Recuperados",
    "quantidade": 37
  }
];

const RESUMO: CrmResumo = {
  "leadsHoje": 35,
  "leadsOntem": 15,
  "esperaAcima2h": 11,
  "tempoRespostaMin": 23
};
