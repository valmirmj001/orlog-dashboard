// Projetos acompanhados pela equipe de desenvolvimento.
//
// Os dados ficam em dados/projetos.json, atualizado toda semana a partir das páginas de
// acompanhamento da equipe (links do Claude). Ao mudar o arquivo e publicar, a Vercel
// refaz o deploy e o painel passa a mostrar a nova situação.
import arquivo from '@/dados/projetos.json';
import type { Projeto } from '@/lib/tipos';

export async function buscarProjetos(): Promise<{ atualizadoEm: string; projetos: Projeto[] }> {
  return arquivo as { atualizadoEm: string; projetos: Projeto[] };
}
