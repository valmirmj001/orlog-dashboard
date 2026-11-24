import { redirect } from 'next/navigation';
import { sessaoAtual } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function Inicio() {
  let sessao = null;
  try {
    sessao = await sessaoAtual();
  } catch {
    // AUTH_SECRET não configurado: a tela de login explica o que falta.
  }
  if (!sessao) redirect('/login');
  redirect(sessao.papel === 'ceo' ? '/ceo' : '/tv');
}
