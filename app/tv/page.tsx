import type { Metadata } from 'next';
import { exigirAcesso } from '@/lib/auth';
import { carregarOperacao } from '@/lib/dados';
import { PainelTv } from './PainelTv';

export const metadata: Metadata = { title: 'Orlog · Painel da Operação' };
export const dynamic = 'force-dynamic';

export default async function PaginaTv() {
  await exigirAcesso('tv');
  const dados = await carregarOperacao();
  return <PainelTv dados={dados} />;
}
