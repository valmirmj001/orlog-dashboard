// Usuários e verificação de senha (só no servidor, runtime Node).
import { scryptSync, timingSafeEqual } from 'node:crypto';
import type { Papel } from '@/lib/sessao';

type Usuario = { email: string; hash: string; papel: Papel };

function usuarios(): Usuario[] {
  const lista: Usuario[] = [];
  const add = (email: string | undefined, hash: string | undefined, papel: Papel) => {
    if (email && hash) lista.push({ email: email.trim().toLowerCase(), hash: hash.trim(), papel });
  };
  add(process.env.CEO_EMAIL, process.env.CEO_SENHA_HASH, 'ceo');
  add(process.env.TV_EMAIL, process.env.TV_SENHA_HASH, 'tv');
  return lista;
}

export function usuariosConfigurados() {
  return usuarios().length > 0;
}

function confere(senha: string, hash: string) {
  const [alg, salHex, hashHex] = hash.split(':');
  if (alg !== 'scrypt' || !salHex || !hashHex) return false;
  const esperado = Buffer.from(hashHex, 'hex');
  const obtido = scryptSync(senha, Buffer.from(salHex, 'hex'), esperado.length);
  return esperado.length === obtido.length && timingSafeEqual(esperado, obtido);
}

// Hash de referência para gastar o mesmo tempo quando o e-mail não existe.
const HASH_FALSO = 'scrypt:00000000000000000000000000000000:' + '00'.repeat(64);

export function autenticar(email: string, senha: string): Usuario | null {
  const alvo = email.trim().toLowerCase();
  const u = usuarios().find((x) => x.email === alvo);
  const ok = confere(senha, u?.hash ?? HASH_FALSO);
  return u && ok ? u : null;
}
