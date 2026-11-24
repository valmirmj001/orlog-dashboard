// Verificação de acesso dentro das páginas (segunda barreira além do middleware).
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE_SESSAO, lerToken, PODE_ACESSAR, type Papel } from '@/lib/sessao';

export async function sessaoAtual() {
  const jar = await cookies();
  return lerToken(jar.get(COOKIE_SESSAO)?.value);
}

export async function exigirAcesso(painel: Papel) {
  const s = await sessaoAtual();
  if (!s) redirect(`/login?painel=${painel}`);
  if (!PODE_ACESSAR[s.papel].includes(painel)) redirect(`/login?painel=${painel}&erro=permissao`);
  return s;
}
