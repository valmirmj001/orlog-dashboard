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

function redis() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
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
