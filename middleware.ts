import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE_SESSAO, criarToken, lerToken, opcoesCookie, PODE_ACESSAR, type Papel } from '@/lib/sessao';

// Renova a sessão da TV quando ela tiver mais de 7 dias, para o aparelho nunca "deslogar".
const RENOVAR_TV_APOS_S = 7 * 24 * 3600;

export async function middleware(req: NextRequest) {
  const painel: Papel = req.nextUrl.pathname.startsWith('/ceo') ? 'ceo' : 'tv';
  const login = new URL('/login', req.url);
  login.searchParams.set('painel', painel);

  let sessao;
  try {
    sessao = await lerToken(req.cookies.get(COOKIE_SESSAO)?.value);
  } catch {
    login.searchParams.set('erro', 'config');
    return NextResponse.redirect(login);
  }

  if (!sessao) return NextResponse.redirect(login);
  if (!PODE_ACESSAR[sessao.papel].includes(painel)) {
    login.searchParams.set('erro', 'permissao');
    return NextResponse.redirect(login);
  }

  const res = NextResponse.next();
  res.headers.set('Cache-Control', 'private, no-store');
  const idade = Math.floor(Date.now() / 1000) - sessao.emitidoEm;
  if (sessao.papel === 'tv' && idade > RENOVAR_TV_APOS_S) {
    res.cookies.set(COOKIE_SESSAO, await criarToken(sessao.email, 'tv'), opcoesCookie('tv'));
  }
  return res;
}

export const config = { matcher: ['/tv/:path*', '/ceo/:path*'] };
