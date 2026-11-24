// DADOS DE EXEMPLO (fictícios). Substitua o corpo das funções pela chamada à API real.
import type { Projeto } from '@/lib/tipos';

/**
 * Projetos da equipe de desenvolvimento.
 *
 * Para integrar de verdade, use a API do Jira, ClickUp, Linear ou Notion. Crie campos
 * padronizados para "Pendente com cliente", "Pendência" e "Impacto" em cada projeto,
 * senão o painel não consegue mostrar essas informações de forma consistente.
 * Credenciais: PROJETOS_API_TOKEN nas variáveis de ambiente.
 */
export async function buscarProjetos(): Promise<Projeto[]> {
  return PROJETOS;
}

const PROJETOS: Projeto[] = [
  {
    "projeto": "Portal do Lojista 2.0",
    "status": "No prazo",
    "progresso": 68,
    "inicio": "2026-09-01",
    "prazo": "2026-12-15",
    "horasRealizadas": 312,
    "horasPrevistas": 420,
    "pendenteCliente": false,
    "pendencia": "",
    "impacto": "Alto",
    "proximaEntrega": "Módulo de antecipação"
  },
  {
    "projeto": "App Whitelabel v3",
    "status": "Aguardando cliente",
    "progresso": 45,
    "inicio": "2026-10-01",
    "prazo": "2026-12-20",
    "horasRealizadas": 180,
    "horasPrevistas": 400,
    "pendenteCliente": true,
    "pendencia": "Aprovação do layout final",
    "impacto": "Alto",
    "proximaEntrega": "Telas de onboarding"
  },
  {
    "projeto": "Split de Pagamentos",
    "status": "Em risco",
    "progresso": 52,
    "inicio": "2026-09-15",
    "prazo": "2026-11-30",
    "horasRealizadas": 260,
    "horasPrevistas": 300,
    "pendenteCliente": false,
    "pendencia": "",
    "impacto": "Alto",
    "proximaEntrega": "Homologação com a Cappta"
  },
  {
    "projeto": "Conciliação Automática",
    "status": "No prazo",
    "progresso": 80,
    "inicio": "2026-10-05",
    "prazo": "2026-12-05",
    "horasRealizadas": 140,
    "horasPrevistas": 170,
    "pendenteCliente": false,
    "pendencia": "",
    "impacto": "Médio",
    "proximaEntrega": "Relatório de divergências"
  },
  {
    "projeto": "Migração de Servidores",
    "status": "Aguardando cliente",
    "progresso": 30,
    "inicio": "2026-11-01",
    "prazo": "2026-12-01",
    "horasRealizadas": 36,
    "horasPrevistas": 120,
    "pendenteCliente": true,
    "pendencia": "Envio das credenciais de acesso",
    "impacto": "Médio",
    "proximaEntrega": "Ambiente de staging"
  },
  {
    "projeto": "Dashboard de Operação",
    "status": "No prazo",
    "progresso": 15,
    "inicio": "2026-11-16",
    "prazo": "2027-01-10",
    "horasRealizadas": 24,
    "horasPrevistas": 160,
    "pendenteCliente": false,
    "pendencia": "",
    "impacto": "Médio",
    "proximaEntrega": "Integração com CRM"
  }
];
