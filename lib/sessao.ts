// Sessão assinada (JWT em cookie httpOnly). Funciona tanto no middleware quanto no servidor.
import { jwtVerify, SignJWT } from 'jose';

export type Papel = 'ceo' | 'tv';
export type Sessao = { email: string; papel: Papel; emitidoEm: number };

export const COOKIE_SESSAO = 'orlog_sessao';

/** A TV fica logada por 30 dias (renovados automaticamente); o CEO, por 12 horas. */
export const DURACAO_SEGUNDOS: Record<Papel, number> = { tv: 30 * 24 * 3600, ceo: 12 * 3600 };

/** Quem pode abrir cada painel. O CEO também pode ver o painel da TV. */
export const PODE_ACESSAR: Record<Papel, Papel[]> = { tv: ['tv'], ceo: ['ceo', 'tv'] };

function chave() {
  const segredo = process.env.AUTH_SECRET;
  if (!segredo || segredo.length < 32) {
    throw new Error('AUTH_SECRET ausente ou curto demais (mínimo 32 caracteres). Veja o README.');
  }
  return new TextEncoder().encode(segredo);
}

export async function criarToken(email: string, papel: Papel) {
  return new SignJWT({ papel })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(`${DURACAO_SEGUNDOS[papel]}s`)
    .sign(chave());
}

export async function lerToken(token: string | undefined): Promise<Sessao | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, chave(), { algorithms: ['HS256'] });
    const papel = payload.papel;
    if ((papel !== 'ceo' && papel !== 'tv') || !payload.sub || !payload.iat) return null;
    return { email: payload.sub, papel, emitidoEm: payload.iat };
  } catch {
    return null;
  }
}

export const opcoesCookie = (papel: Papel) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: DURACAO_SEGUNDOS[papel],
});
