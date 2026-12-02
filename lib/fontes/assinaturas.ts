// Assinaturas (custos recorrentes) editáveis pelo CEO. Roda só no servidor.
//
// Onde ficam gravadas:
// - Produção (Vercel): num Redis da Upstash, ativado em Vercel > Storage > Upstash for Redis.
//   A integração cria as variáveis KV_REST_API_URL e KV_REST_API_TOKEN (ou UPSTASH_REDIS_REST_*).
// - Desenvolvimento (seu computador, sem Redis): no arquivo dados/assinaturas.json.
// - Vercel sem Redis: somente leitura (o arquivo dados/assinaturas.json do repositório).
// Na primeira leitura do Redis vazio, o conteúdo de dados/assinaturas.json é usado como ponto de partida.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import inicial from '@/dados/assinaturas.json';
import type { Assinatura } from '@/lib/tipos';

const CHAVE = 'orlog:assinaturas';
const ARQUIVO = path.join(process.cwd(), 'dados', 'assinaturas.json');

export type Armazenamento = 'redis' | 'arquivo' | 'somente-leitura';

// A integração da Vercel pode criar as variáveis com prefixo (ex.: STORAGE_KV_REST_API_URL),
// então procura qualquer nome que termine com o sufixo esperado.
const acha = (...sufixos: string[]) => {
  for (const suf of sufixos) {
    const nome = Object.keys(process.env).find((k) => (k === suf || k.endsWith('_' + suf)) && !k.includes('READ_ONLY') && process.env[k]);
    if (nome) return { nome, valor: process.env[nome]! };
  }
  return null;
};

function redis() {
  const url = acha('KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL', 'REDIS_REST_URL');
  const token = acha('KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN', 'REDIS_REST_TOKEN');
  return url && token ? { url: url.valor, token: token.valor } : null;
}

/** Só os nomes das variáveis relacionadas a Redis/KV que o servidor enxerga (nunca os valores). */
export function variaveisRedis() {
  return Object.keys(process.env).filter((k) => /KV_|REDIS|UPSTASH/.test(k) && process.env[k]).sort();
}

export function armazenamento(): Armazenamento {
  if (redis()) return 'redis';
  return process.env.VERCEL ? 'somente-leitura' : 'arquivo';
}

async function comando(args: string[]) {
  const r = redis()!;
  const resp = await fetch(r.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${r.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
    cache: 'no-store',
  });
  if (!resp.ok) throw new Error(`Redis respondeu ${resp.status}`);
  return (await resp.json()) as { result: string | null };
}

export async function lerAssinaturas(): Promise<Assinatura[]> {
  const modo = armazenamento();
  if (modo === 'redis') {
    const { result } = await comando(['GET', CHAVE]);
    return result ? (JSON.parse(result) as Assinatura[]) : (inicial as Assinatura[]);
  }
  if (modo === 'arquivo') {
    try {
      return JSON.parse(await fs.readFile(ARQUIVO, 'utf8')) as Assinatura[];
    } catch {
      return inicial as Assinatura[];
    }
  }
  return inicial as Assinatura[];
}

export async function gravarAssinaturas(lista: Assinatura[]) {
  const modo = armazenamento();
  if (modo === 'redis') {
    await comando(['SET', CHAVE, JSON.stringify(lista)]);
    return;
  }
  if (modo === 'arquivo') {
    await fs.writeFile(ARQUIVO, JSON.stringify(lista, null, 2) + '\n', 'utf8');
    return;
  }
  throw new Error('SOMENTE_LEITURA');
}
