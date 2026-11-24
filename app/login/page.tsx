import type { Metadata } from 'next';
import { Cena } from '@/components/Cena';
import type { Papel } from '@/lib/sessao';
import { FormularioLogin } from './FormularioLogin';

export const metadata: Metadata = { title: 'Orlog · Entrar' };

const MENSAGENS: Record<string, string> = {
  permissao: 'Este usuário não tem acesso a esse painel. Entre com outro usuário.',
  config: 'O acesso ainda não foi configurado no servidor. Defina as variáveis do arquivo .env.example.',
};

export default async function PaginaLogin({ searchParams }: { searchParams: Promise<{ painel?: string; erro?: string }> }) {
  const { painel, erro } = await searchParams;
  const inicial: Papel = painel === 'ceo' ? 'ceo' : 'tv';
  return (
    <div className="gl">
      <Cena />
      <main className="lg">
        <FormularioLogin painelInicial={inicial} avisoInicial={erro ? MENSAGENS[erro] : undefined} />
      </main>
    </div>
  );
}
