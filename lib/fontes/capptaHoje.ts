// Cappta hoje: vendas do mês corrente (portal Cappta · Meus Indicadores).
// Por enquanto vem de dados/cappta-hoje.json, preenchido à mão a partir do portal.
// Próximo passo: buscar na API da Cappta (/payment/count e /payment2) a cada 5 minutos.
import hoje from '@/dados/cappta-hoje.json';
import type { CapptaHoje } from '@/lib/tipos';

export async function buscarCapptaHoje(): Promise<CapptaHoje> {
  return hoje as CapptaHoje;
}
