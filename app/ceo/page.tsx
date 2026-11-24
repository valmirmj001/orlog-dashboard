import type { Metadata } from 'next';
import { exigirAcesso } from '@/lib/auth';
import { carregarCeo } from '@/lib/dados';
import { PainelCeo } from './PainelCeo';

export const metadata: Metadata = { title: 'Orlog · Painel do CEO' };
export const dynamic = 'force-dynamic';

export default async function PaginaCeo() {
  const sessao = await exigirAcesso('ceo');
  const dados = await carregarCeo();
  return <PainelCeo dados={dados} email={sessao.email} />;
}
