'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE_SESSAO, criarToken, opcoesCookie, PODE_ACESSAR, type Papel } from '@/lib/sessao';
import { autenticar, usuariosConfigurados } from '@/lib/usuarios';

export type EstadoLogin = { erro?: string; painel: Papel };

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function entrar(_anterior: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const painel: Papel = form.get('painel') === 'ceo' ? 'ceo' : 'tv';
  const email = String(form.get('email') ?? '');
  const senha = String(form.get('senha') ?? '');

  if (!process.env.AUTH_SECRET || !usuariosConfigurados()) {
    return { painel, erro: 'O acesso ainda não foi configurado no servidor. Defina as variáveis do arquivo .env.example.' };
  }
  if (!email || !senha) return { painel, erro: 'Preencha o e-mail e a senha.' };

  const usuario = autenticar(email, senha);
  if (!usuario) {
    await espera(800); // dificulta tentativas em sequência
    return { painel, erro: 'E-mail ou senha incorretos.' };
  }
  if (!PODE_ACESSAR[usuario.papel].includes(painel)) {
    return { painel, erro: 'Este usuário não tem acesso ao painel do CEO. Entre com o usuário do CEO ou escolha o painel da TV.' };
  }

  const jar = await cookies();
  jar.set(COOKIE_SESSAO, await criarToken(usuario.email, usuario.papel), opcoesCookie(usuario.papel));
  redirect(`/${painel}`);
}

export async function sair() {
  const jar = await cookies();
  jar.delete(COOKIE_SESSAO);
  redirect('/login');
}
