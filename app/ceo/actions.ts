'use server';

import { revalidatePath } from 'next/cache';
import { sessaoAtual } from '@/lib/auth';
import { gravarAssinaturas, lerAssinaturas } from '@/lib/fontes/assinaturas';
import type { Assinatura } from '@/lib/tipos';

export type Resultado = { ok: true } | { ok: false; erro: string };

const SEM_ARMAZENAMENTO =
  'O site publicado ainda não tem onde gravar. Ative o Upstash for Redis em Vercel > Storage e faça um novo deploy.';

async function soCeo() {
  const s = await sessaoAtual();
  return s?.papel === 'ceo';
}

const slug = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'conta';

const texto = (v: unknown, max = 160) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const numero = (v: unknown) => {
  const x = typeof v === 'number' ? v : Number(String(v ?? '').replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(x) ? Math.round(x * 100) / 100 : NaN;
};
const MES = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATA = /^\d{4}-\d{2}-\d{2}$/;

/** Confere e limpa o que veio do formulário. Retorna a conta pronta ou a mensagem de erro. */
function validar(e: Partial<Assinatura>): Assinatura | string {
  const ferramenta = texto(e.ferramenta, 60);
  if (!ferramenta) return 'Informe o nome do serviço.';
  const valorOriginal = numero(e.valorOriginal);
  const valorMensalBrl = numero(e.valorMensalBrl);
  if (!(valorOriginal >= 0) || !(valorMensalBrl >= 0)) return 'Informe valores válidos (use números, ex.: 490 ou 83,19).';
  const proximaCobranca = texto(e.proximaCobranca, 10);
  if (!DATA.test(proximaCobranca)) return 'Informe a data da próxima cobrança.';
  const moeda = ['BRL', 'USD', 'EUR'].includes(String(e.moeda)) ? String(e.moeda) : 'BRL';

  let cartao: Assinatura['cartao'];
  if (e.cartao && texto(e.cartao.bandeira)) {
    const final = texto(e.cartao.final, 4);
    // Só os 4 últimos dígitos: nunca o número completo do cartão.
    if (!/^\d{4}$/.test(final)) return 'No cartão, informe só os 4 últimos dígitos.';
    const validade = texto(e.cartao.validade, 7);
    if (validade && !/^(0[1-9]|1[0-2])\/\d{4}$/.test(validade)) return 'Validade do cartão no formato MM/AAAA (ex.: 11/2033).';
    cartao = { bandeira: texto(e.cartao.bandeira, 20), final, padrao: !!e.cartao.padrao, validade };
  }

  const historico = (e.historico ?? [])
    .map((h) => ({ mes: texto(h.mes, 7), valor: numero(h.valor), ...(numero(h.economia) > 0 ? { economia: numero(h.economia) } : {}), ...(h.calculado ? { calculado: true } : {}) }))
    .filter((h) => MES.test(h.mes) && h.valor >= 0);
  if (new Set(historico.map((h) => h.mes)).size !== historico.length) return 'O histórico tem o mesmo mês repetido.';
  historico.sort((a, b) => a.mes.localeCompare(b.mes));

  const prevMes = texto(e.previsao?.mes, 7), prevValor = numero(e.previsao?.valor);
  const previsao = MES.test(prevMes) && prevValor >= 0 ? { mes: prevMes, valor: prevValor } : undefined;

  const conta: Assinatura = {
    id: texto(e.id, 80) || slug(ferramenta),
    ferramenta,
    categoria: texto(e.categoria, 40) || 'Outros',
    ciclo: texto(e.ciclo, 40) || 'Mensal',
    valorOriginal,
    moeda,
    valorMensalBrl,
    proximaCobranca,
    area: texto(e.area, 40) || 'Toda a empresa',
  };
  const detalhe = texto(e.detalhe), periodo = texto(e.periodo, 60);
  if (detalhe) conta.detalhe = detalhe;
  if (periodo) conta.periodo = periodo;
  if (cartao) conta.cartao = cartao;
  if (e.projetado) conta.projetado = true;
  if (historico.length) conta.historico = historico;
  if (previsao) conta.previsao = previsao;
  return conta;
}

export async function salvarAssinatura(entrada: Partial<Assinatura>): Promise<Resultado> {
  if (!(await soCeo())) return { ok: false, erro: 'Sessão expirada. Entre de novo no painel do CEO.' };
  const conta = validar(entrada);
  if (typeof conta === 'string') return { ok: false, erro: conta };
  try {
    const lista = await lerAssinaturas();
    const i = lista.findIndex((a) => a.id === conta.id);
    if (i >= 0) lista[i] = conta;
    else {
      // Conta nova: garante id único.
      let id = conta.id, n = 2;
      while (lista.some((a) => a.id === id)) id = `${conta.id}-${n++}`;
      lista.push({ ...conta, id });
    }
    await gravarAssinaturas(lista);
  } catch (e) {
    return { ok: false, erro: e instanceof Error && e.message === 'SOMENTE_LEITURA' ? SEM_ARMAZENAMENTO : 'Não foi possível gravar agora. Tente de novo.' };
  }
  revalidatePath('/ceo');
  return { ok: true };
}

export async function excluirAssinatura(id: string): Promise<Resultado> {
  if (!(await soCeo())) return { ok: false, erro: 'Sessão expirada. Entre de novo no painel do CEO.' };
  try {
    const lista = await lerAssinaturas();
    const resto = lista.filter((a) => a.id !== id);
    if (resto.length === lista.length) return { ok: false, erro: 'Conta não encontrada.' };
    await gravarAssinaturas(resto);
  } catch (e) {
    return { ok: false, erro: e instanceof Error && e.message === 'SOMENTE_LEITURA' ? SEM_ARMAZENAMENTO : 'Não foi possível excluir agora. Tente de novo.' };
  }
  revalidatePath('/ceo');
  return { ok: true };
}
