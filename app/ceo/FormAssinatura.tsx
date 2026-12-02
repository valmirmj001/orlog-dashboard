'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import type { Assinatura } from '@/lib/tipos';
import { salvarAssinatura } from './actions';

const CATEGORIAS = ['IA', 'Infraestrutura', 'Produtividade', 'Automação', 'Comercial', 'Suporte', 'Serviços', 'Marketing', 'Design', 'Gestão', 'Desenvolvimento'];
const CICLOS = ['Mensal', 'Mensal (plano flexível)', 'Variável (por uso)', 'Anual', 'Anual rateado'];
const AREAS = ['Toda a empresa', 'Desenvolvimento', 'Comercial', 'Administrativo', 'Suporte', 'Marketing'];
const BANDEIRAS = ['Mastercard', 'Visa', 'Elo', 'American Express', 'Hipercard', 'Outro'];

type Linha = { mes: string; valor: string; economia: string };

const num = (v: number | undefined) => (v === undefined ? '' : String(v).replace('.', ','));

/** Formulário para incluir ou editar uma conta (assinatura) dos custos recorrentes. */
export function FormAssinatura({ conta, categorias, aoFechar }: { conta: Assinatura | null; categorias: string[]; aoFechar: () => void }) {
  const nova = !conta;
  const [f, setF] = useState({
    ferramenta: conta?.ferramenta ?? '',
    categoria: conta?.categoria ?? '',
    ciclo: conta?.ciclo ?? 'Mensal',
    moeda: conta?.moeda ?? 'BRL',
    valorOriginal: num(conta?.valorOriginal),
    valorMensalBrl: num(conta?.valorMensalBrl),
    proximaCobranca: conta?.proximaCobranca ?? '',
    area: conta?.area ?? 'Toda a empresa',
    detalhe: conta?.detalhe ?? '',
    periodo: conta?.periodo ?? '',
    projetado: !!conta?.projetado,
    bandeira: conta?.cartao?.bandeira ?? '',
    final: conta?.cartao?.final ?? '',
    validade: conta?.cartao?.validade ?? '',
    padrao: !!conta?.cartao?.padrao,
    prevMes: conta?.previsao?.mes ?? '',
    prevValor: num(conta?.previsao?.valor),
  });
  const [hist, setHist] = useState<Linha[]>((conta?.historico ?? []).map((h) => ({ mes: h.mes, valor: num(h.valor), economia: num(h.economia) })));
  const calculados = new Set((conta?.historico ?? []).filter((h) => h.calculado).map((h) => h.mes));
  const [erro, setErro] = useState('');
  const [enviando, iniciar] = useTransition();
  const primeiro = useRef<HTMLInputElement>(null);

  useEffect(() => {
    primeiro.current?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') aoFechar(); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [aoFechar]);

  const muda = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const v = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setF((x) => {
      const novo = { ...x, [k]: v };
      // Em reais, o valor mensal acompanha o valor original enquanto não for editado à parte.
      if (k === 'valorOriginal' && x.moeda === 'BRL' && (x.valorMensalBrl === '' || x.valorMensalBrl === x.valorOriginal)) novo.valorMensalBrl = String(v);
      return novo;
    });
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');
    iniciar(async () => {
      const r = await salvarAssinatura({
        id: conta?.id,
        ferramenta: f.ferramenta,
        categoria: f.categoria,
        ciclo: f.ciclo,
        moeda: f.moeda,
        valorOriginal: f.valorOriginal as unknown as number,
        valorMensalBrl: f.valorMensalBrl as unknown as number,
        proximaCobranca: f.proximaCobranca,
        area: f.area,
        detalhe: f.detalhe,
        periodo: f.periodo,
        projetado: f.projetado,
        cartao: f.bandeira ? { bandeira: f.bandeira, final: f.final, validade: f.validade, padrao: f.padrao } : undefined,
        historico: hist.filter((h) => h.mes && h.valor !== '').map((h) => ({ mes: h.mes, valor: h.valor as unknown as number, economia: (h.economia || undefined) as unknown as number, calculado: calculados.has(h.mes) || undefined })),
        previsao: f.prevMes && f.prevValor !== '' ? { mes: f.prevMes, valor: f.prevValor as unknown as number } : undefined,
      });
      if (r.ok) aoFechar();
      else setErro(r.erro);
    });
  };

  return (
    <div className="ceo-modal-fundo" onMouseDown={(e) => { if (e.target === e.currentTarget) aoFechar(); }}>
      <form className="ceo-modal" role="dialog" aria-modal="true" aria-labelledby="titulo-conta" onSubmit={enviar}>
        <div className="ceo-modal-top">
          <h2 id="titulo-conta">{nova ? 'Incluir conta' : `Editar ${conta.ferramenta}`}</h2>
          <button type="button" className="ceo-x" onClick={aoFechar} aria-label="Fechar">×</button>
        </div>

        <fieldset>
          <legend>Serviço</legend>
          <div className="ceo-campos">
            <label className="c2">Nome do serviço<input ref={primeiro} required maxLength={60} value={f.ferramenta} onChange={muda('ferramenta')} placeholder="Ex.: Google Cloud" /></label>
            <label>Categoria<input list="ceo-categorias" maxLength={40} value={f.categoria} onChange={muda('categoria')} placeholder="Ex.: Infraestrutura" /></label>
            <label>Área responsável<input list="ceo-areas" maxLength={40} value={f.area} onChange={muda('area')} /></label>
            <label className="c2">Detalhe <small>(plano, usuários…)</small><input maxLength={160} value={f.detalhe} onChange={muda('detalhe')} placeholder="Ex.: 22 usuários × R$ 138,00 (plano Team Standard)" /></label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Cobrança</legend>
          <div className="ceo-campos">
            <label>Tipo de cobrança<input list="ceo-ciclos" maxLength={40} value={f.ciclo} onChange={muda('ciclo')} /></label>
            <label>Moeda<select value={f.moeda} onChange={muda('moeda')}><option>BRL</option><option>USD</option><option>EUR</option></select></label>
            <label>Valor original<input required inputMode="decimal" value={f.valorOriginal} onChange={muda('valorOriginal')} placeholder="Ex.: 490 ou 83,19" /></label>
            <label>Valor mensal em R$<input required inputMode="decimal" value={f.valorMensalBrl} onChange={muda('valorMensalBrl')} /></label>
            <label>Próxima cobrança<input required type="date" value={f.proximaCobranca} onChange={muda('proximaCobranca')} /></label>
            <label>Período da cobrança <small>(opcional)</small><input maxLength={60} value={f.periodo} onChange={muda('periodo')} placeholder="Ex.: 27/12/2026 a 27/01/2027" /></label>
            <label className="ceo-check c2"><input type="checkbox" checked={f.projetado} onChange={muda('projetado')} />Valor projetado (varia com o dólar)</label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Cartão <small>(só os 4 últimos dígitos)</small></legend>
          <div className="ceo-campos">
            <label>Bandeira<select value={f.bandeira} onChange={muda('bandeira')}><option value="">Sem cartão</option>{BANDEIRAS.map((b) => <option key={b}>{b}</option>)}</select></label>
            <label>4 últimos dígitos<input inputMode="numeric" pattern="\d{4}" maxLength={4} disabled={!f.bandeira} value={f.final} onChange={(e) => setF((x) => ({ ...x, final: e.target.value.replace(/\D/g, '').slice(0, 4) }))} placeholder="0000" /></label>
            <label>Validade <small>(MM/AAAA)</small><input maxLength={7} disabled={!f.bandeira} value={f.validade} onChange={muda('validade')} placeholder="11/2033" /></label>
            <label className="ceo-check"><input type="checkbox" disabled={!f.bandeira} checked={f.padrao} onChange={muda('padrao')} />Cartão padrão</label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Histórico mensal <small>(para o gráfico; opcional)</small></legend>
          {hist.length > 0 && (
            <div className="ceo-hist">
              <span>Mês</span><span>Valor (R$)</span><span>Economia (R$)</span><span />
              {hist.map((h, i) => (
                <div className="ceo-hist-l" key={i}>
                  <input type="month" aria-label="Mês" value={h.mes} onChange={(e) => setHist((x) => x.map((y, j) => (j === i ? { ...y, mes: e.target.value } : y)))} />
                  <input inputMode="decimal" aria-label="Valor" value={h.valor} onChange={(e) => setHist((x) => x.map((y, j) => (j === i ? { ...y, valor: e.target.value } : y)))} />
                  <input inputMode="decimal" aria-label="Economia" value={h.economia} onChange={(e) => setHist((x) => x.map((y, j) => (j === i ? { ...y, economia: e.target.value } : y)))} />
                  <button type="button" className="ceo-btn-link" onClick={() => setHist((x) => x.filter((_, j) => j !== i))} aria-label={`Remover ${h.mes || 'linha'}`}>remover</button>
                </div>
              ))}
            </div>
          )}
          <button type="button" className="ceo-btn ceo-btn-sec" onClick={() => setHist((x) => [...x, { mes: '', valor: '', economia: '' }])}>+ Adicionar mês</button>
          <div className="ceo-campos" style={{ marginTop: 12 }}>
            <label>Previsão do mês corrente · mês<input type="month" value={f.prevMes} onChange={muda('prevMes')} /></label>
            <label>Previsão · valor (R$)<input inputMode="decimal" value={f.prevValor} onChange={muda('prevValor')} /></label>
          </div>
        </fieldset>

        <datalist id="ceo-categorias">{[...new Set([...categorias, ...CATEGORIAS])].map((c) => <option key={c} value={c} />)}</datalist>
        <datalist id="ceo-ciclos">{CICLOS.map((c) => <option key={c} value={c} />)}</datalist>
        <datalist id="ceo-areas">{AREAS.map((c) => <option key={c} value={c} />)}</datalist>

        {erro && <p className="ceo-erro" role="alert">{erro}</p>}
        <div className="ceo-modal-acoes">
          <button type="button" className="ceo-btn ceo-btn-sec" onClick={aoFechar}>Cancelar</button>
          <button type="submit" className="ceo-btn" disabled={enviando}>{enviando ? 'Salvando…' : nova ? 'Incluir conta' : 'Salvar alterações'}</button>
        </div>
      </form>
    </div>
  );
}
