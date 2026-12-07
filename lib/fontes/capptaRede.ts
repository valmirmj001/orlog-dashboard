// Rede Cappta: números REAIS do painel do intermediador (visão Completa), sem margem.
// Para atualizar: gere o JSON a partir do novo painel_inter_*.html (script extrair-cappta)
// e substitua dados/cappta-rede.json.
import rede from '@/dados/cappta-rede.json';
import type { CapptaRede } from '@/lib/tipos';

export async function buscarCapptaRede(): Promise<CapptaRede> {
  return rede as CapptaRede;
}
