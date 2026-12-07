'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import { sair } from '@/app/login/actions';
import { excluirAssinatura } from './actions';
import { FormAssinatura } from './FormAssinatura';
import { COR_ETAPA, COR_STATUS } from '@/app/tv/PainelTv';
import { Cena } from '@/components/Cena';
import { atraso } from '@/components/escalas';
import { BarrasConsumo, BarrasEmpilhadas, BarrasFinanceiro, BarrasH, BarrasMes, LinhaCac } from '@/components/Graficos';
import { Icone, type NomeIcone } from '@/components/Icone';
import type { DadosCeo } from '@/lib/dados';
import type { Assinatura } from '@/lib/tipos';
import { dataBR, diasEntre, mesCurto, n, n1, n2, sinal } from '@/lib/formato';
import { METAS } from '@/lib/metas';

const ABAS: { id: string; rotulo: string; icone: NomeIcone }[] = [
  { id: 'resumo', rotulo: 'Resumo executivo', icone: 'home' },
  { id: 'financeiro', rotulo: 'Financeiro', icone: 'wallet' },
  { id: 'custos', rotulo: 'Custos recorrentes', icone: 'receipt' },
  { id: 'unit', rotulo: 'Unit economics', icone: 'calc' },
  { id: 'operacao', rotulo: 'Operação', icone: 'chart' },
];
const PAL = ['#6aa6ff', '#4ade9a', '#fbbf4a', '#b69bff', '#ff8aa0', '#5ee0f2'];

function Cartao({ id, cor, icone, rotulo, children }: { id?: string; cor: string; icone: NomeIcone; rotulo: string; children: React.ReactNode }) {
  return (
    <div className="ceo-card" id={id}>
      <div className="gl-kpi-top">
        <span className={`gl-badge gl-b-${cor}`}><Icone nome={icone} /></span>
        <span className="gl-arrow"><Icone nome="arrow" /></span>
      </div>
      <div className="ceo-label">{rotulo}</div>
      {children}
    </div>
  );
}

const cls = (ok: boolean, alerta = false) => (ok ? 'ceo-ok' : alerta ? 'ceo-warn' : 'ceo-bad');

export function PainelCeo({ dados, email }: { dados: DadosCeo; email: string }) {
  const [aba, setAba] = useState('resumo');
  const [aberta, setAberta] = useState<string | null>(null);
  // Cadastro de contas: 'nova' = incluir; Assinatura = editar.
  const [editando, setEditando] = useState<Assinatura | 'nova' | null>(null);
  const [excluindo, setExcluindo] = useState<string | null>(null);
  const [avisoConta, setAvisoConta] = useState('');
  const [removendo, iniciarRemocao] = useTransition();
  const podeEditar = dados.armazenamento !== 'somente-leitura';
  const fecharForm = useCallback(() => setEditando(null), []);
  const confirmarExclusao = (a: Assinatura) =>
    iniciarRemocao(async () => {
      const res = await excluirAssinatura(a.id);
      if (res.ok) { setExcluindo(null); setAberta(null); setAvisoConta(`${a.ferramenta} foi excluída.`); }
      else setAvisoConta(res.erro);
    });
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (ABAS.some((a) => a.id === h)) setAba(h);
  }, []);
  const ir = (id: string) => {
    setAba(id);
    history.replaceState(null, '', `#${id}`);
  };

  const { atual: f, unit: u, custos: c, operacao: op } = dados;
  const kr = op.kpiRede; // rede Cappta: dados reais do painel do intermediador
  // Cobrança perto de vencer (hoje até 5 dias) aparece em destaque.
  const vence = (iso: string) => { const d = diasEntre(op.hojeReal, iso); return d >= 0 && d <= 5; };
  const quando = (iso: string) => { const d = diasEntre(op.hojeReal, iso); return d === 0 ? 'vence hoje' : d === 1 ? 'vence amanhã' : `vence em ${d} dias`; };
  // Serviços cobrados por uso com histórico mensal (ex.: Google Cloud).
  const consumo = dados.assinaturas.filter((a) => a.historico?.length);
  /** Inteiro quando não tem centavos (1.490), com centavos quando tem (83,19). */
  const valor = (v: number) => (Number.isInteger(v) ? n(v) : n2(v));
  const mesFechado = mesCurto(f.mes);

  return (
    <div className="gl" id="ceo-shell">
      <Cena />
      <div className="ceo">
        <div className="ceo-head">
          <div>
            <h1 className="ceo-title">Orlog Soluções · Painel do CEO</h1>
            <div className="ceo-sub">Financeiro até {mesFechado} (mês fechado) · operação do mês corrente até {dataBR(op.hoje)}</div>
          </div>
          <div className="gl-right">
            <span className="gl-live gl-glass" style={{ color: 'var(--gl-fg)' }} title={email}>🔒 Acesso restrito</span>
            <a className="gl-sair" href="/tv"><Icone nome="tv" />Painel da TV</a>
            <form action={sair}>
              <button className="gl-sair" type="submit"><Icone nome="sair" />Sair</button>
            </form>
          </div>
        </div>

        <nav className="ceo-tabs gl-glass" role="tablist" aria-label="Seções">
          {ABAS.map((a) => (
            <button key={a.id} role="tab" aria-selected={aba === a.id} className={`ceo-tab ${aba === a.id ? 'is-on' : ''}`} onClick={() => ir(a.id)}>
              <Icone nome={a.icone} />
              {a.rotulo}
            </button>
          ))}
        </nav>

        {aba === 'resumo' && (
          <section className="ceo-sec" key="resumo">
            <p className="ceo-lede">
              Em {mesFechado} a receita foi de R$ <b>{n1(f.receita / 1000)}</b> mil, {f.receitaVarPct >= 0 ? 'alta' : 'queda'} de <b>{n1(Math.abs(f.receitaVarPct))}</b>% sobre {mesCurto(f.mesAnterior)}, com margem operacional de <b>{n1(f.margemPct)}</b>%. O caixa cobre <b>{n1(f.coberturaMeses)}</b> meses de despesas e cada novo EC custa R$ <b>{n(u.cac)}</b> para ser conquistado.
            </p>
            <div className="ceo-grid">
              <Cartao cor="green" icone="dollar" rotulo={`Receita · ${mesFechado}`}>
                <div className="ceo-big"><span className="ceo-unit">R$</span>{n1(f.receita / 1000)}<span className="ceo-unit">mil</span></div>
                <div className="ceo-note"><b className={cls(f.receitaVarPct >= 0)}>{sinal(f.receitaVarPct, n1)}</b>% vs. mês anterior</div>
              </Cartao>
              <Cartao cor="blue" icone="trend" rotulo={`Resultado operacional · ${mesFechado}`}>
                <div className="ceo-big"><span className="ceo-unit">R$</span>{n1(f.resultado / 1000)}<span className="ceo-unit">mil</span></div>
                <div className="ceo-note">Margem de <b className={cls(f.margemPct >= f.margemAnteriorPct, true)}>{n1(f.margemPct)}</b>%</div>
              </Cartao>
              <Cartao cor="amber" icone="wallet" rotulo="Saldo de caixa">
                <div className="ceo-big"><span className="ceo-unit">R$</span>{n1(f.saldoCaixa / 1000)}<span className="ceo-unit">mil</span></div>
                <div className="ceo-note">Cobre <b className={cls(f.coberturaMeses >= 3, true)}>{n1(f.coberturaMeses)}</b> meses de despesas</div>
              </Cartao>
              <Cartao cor="violet" icone="layers" rotulo="Ferramentas e assinaturas">
                <div className="ceo-big"><span className="ceo-unit">R$</span>{n(c.totalMensal)}<span className="ceo-unit">/mês</span></div>
                <div className="ceo-note"><b>{n(c.quantidade)}</b> serviços recorrentes</div>
              </Cartao>
              <Cartao cor="rose" icone="target" rotulo={`CAC · ${mesCurto(u.mes)}`}>
                <div className="ceo-big"><span className="ceo-unit">R$</span>{n(u.cac)}</div>
                <div className="ceo-note">LTV/CAC de <b className={cls(u.ltvCac >= METAS.ltvCacMinimo)}>{n1(u.ltvCac)}</b>x</div>
              </Cartao>
            </div>

            <div className="ceo-card">
              <h2 className="ceo-h3">Do investimento à receita <small>mês corrente</small></h2>
              <div className="ceo-flow">
                <div className="ceo-step"><div className="ceo-label">Investido em mídia</div><div className="ceo-big"><span className="ceo-unit">R$</span>{n(op.marketing.investimento)}</div></div>
                <div className="ceo-step"><div className="ceo-label">Leads</div><div className="ceo-big">{n(op.marketing.leads)}</div><div className="ceo-conv">R$ {n(op.marketing.custoPorLead)} por lead</div></div>
                <div className="ceo-step"><div className="ceo-label">Qualificados</div><div className="ceo-big">{n(op.marketing.qualificados)}</div><div className="ceo-conv">{n1(op.marketing.taxaQualificacao)}% dos leads</div></div>
                <div className="ceo-step"><div className="ceo-label">Novos ECs</div><div className="ceo-big">{n(op.novosEcsMes)}</div><div className="ceo-conv">{n1(op.marketing.qualificados ? (op.novosEcsMes / op.marketing.qualificados) * 100 : 0)}% dos qualificados</div></div>
                <div className="ceo-step"><div className="ceo-label">Custo por novo EC</div><div className="ceo-big"><span className="ceo-unit">R$</span>{n(op.novosEcsMes ? Math.round(op.marketing.investimento / op.novosEcsMes) : 0)}</div><div className="ceo-conv">no mês corrente</div></div>
              </div>
            </div>

            <div className="ceo-grid">
              <Cartao cor="green" icone="dollar" rotulo={`TPV · rede Cappta · ${mesCurto(kr.mes.mes)}`}>
                <div className="ceo-big"><span className="ceo-unit">R$</span>{n2(kr.mes.tpv / 1e6)}<span className="ceo-unit">mi</span></div>
                <div className="ceo-note"><b className={cls(kr.varTpvPct >= 0)}>{sinal(kr.varTpvPct, n1)}%</b> sobre {kr.ant ? mesCurto(kr.ant.mes) : 'o mês anterior'}{kr.meta && <> · meta {mesCurto(kr.meta.mes)}: <b className="ceo-warn">R$ {n2(kr.meta.valor / 1e6)} mi</b></>}</div>
              </Cartao>
              <Cartao cor="violet" icone="store" rotulo={`ECs ativos · ${mesCurto(kr.mes.mes)}`}>
                <div className="ceo-big">{n(kr.mes.ecsAtivos)}</div>
                <div className="ceo-note"><b className={cls(kr.varEcs >= 0)}>{sinal(kr.varEcs)}</b> no mês · {n(kr.mes.novos)} novos · {n(kr.mes.churn)} pararam</div>
              </Cartao>
              <Cartao cor="amber" icone="target" rotulo="Custo por lead qualificado">
                <div className="ceo-big"><span className="ceo-unit">R$</span><span className={cls(op.marketing.cplQualificado <= METAS.cplQualificado)}>{n(op.marketing.cplQualificado)}</span></div>
                <div className="ceo-note">Meta: até R$ {n(METAS.cplQualificado)}</div>
              </Cartao>
              <Cartao cor="blue" icone="kanban" rotulo="Projetos">
                <div className="ceo-big"><span className={cls(op.kpiProjetos.emAtencao === 0)}>{n(op.kpiProjetos.emAtencao)}</span><span className="ceo-unit">pedem atenção</span></div>
                <div className="ceo-note"><b>{n(op.kpiProjetos.pendenciasVencidas)}</b> pendências vencidas · <b>{n(op.kpiProjetos.total)}</b> projetos ativos</div>
              </Cartao>
            </div>
          </section>
        )}

        {aba === 'financeiro' && (
          <section className="ceo-sec" key="financeiro">
            <div className="ceo-card">
              <h2 className="ceo-h3">Receita e despesa por mês <small>últimos 12 meses fechados</small></h2>
              <BarrasFinanceiro dados={dados.resultado} />
            </div>
            <div className="ceo-grid-2">
              <div className="ceo-card">
                <h2 className="ceo-h3">De onde vem a receita <small>{mesFechado}</small></h2>
                <BarrasH estilo="ceo" mostrarPct formato={(v) => `R$ ${n(v)}`} itens={dados.receitaPorLinha.map((x, i) => ({ ...x, cor: PAL[i % PAL.length] }))} />
              </div>
              <div className="ceo-card">
                <h2 className="ceo-h3">Para onde vai o dinheiro <small>{mesFechado}</small></h2>
                <BarrasH estilo="ceo" mostrarPct formato={(v) => `R$ ${n(v)}`} itens={dados.despesaPorCategoria.map((x, i) => ({ ...x, cor: PAL[(i + 2) % PAL.length] }))} />
              </div>
            </div>
            <div className="ceo-grid">
              <Cartao cor="green" icone="wallet" rotulo="Saldo de caixa hoje"><div className="ceo-big"><span className="ceo-unit">R$</span>{n(dados.caixa.saldoCaixa)}</div></Cartao>
              <Cartao cor="blue" icone="trend" rotulo="A receber em 30 dias"><div className="ceo-big ceo-ok"><span className="ceo-unit">R$</span>{n(dados.caixa.contasReceber30d)}</div></Cartao>
              <Cartao cor="rose" icone="receipt" rotulo="A pagar em 30 dias"><div className="ceo-big ceo-bad"><span className="ceo-unit">R$</span>{n(dados.caixa.contasPagar30d)}</div></Cartao>
              <Cartao cor="amber" icone="calc" rotulo="Caixa projetado em 30 dias"><div className="ceo-big"><span className="ceo-unit">R$</span>{n(f.caixaProjetado)}</div></Cartao>
            </div>
          </section>
        )}

        {aba === 'custos' && (
          <section className="ceo-sec" key="custos">
            <div className="ceo-grid">
              <Cartao cor="violet" icone="receipt" rotulo="Total mensal"><div className="ceo-big"><span className="ceo-unit">R$</span>{n(c.totalMensal)}</div><div className="ceo-note"><b>{n(c.quantidade)}</b> assinaturas · ≈ R$ <b>{n(c.totalAnual)}</b> por ano</div></Cartao>
              <Cartao cor="blue" icone="layers" rotulo="IA (Claude)"><div className="ceo-big"><span className="ceo-unit">R$</span>{n(c.ia)}</div><div className="ceo-note"><b>{n1(c.totalMensal ? (c.ia / c.totalMensal) * 100 : 0)}</b>% do total mensal</div></Cartao>
              {c.proxima && (
                <Cartao cor="amber" icone="calc" rotulo="Próxima cobrança">
                  <div className="ceo-big"><span className={vence(c.proxima.proximaCobranca) ? 'ceo-vence' : undefined} title={vence(c.proxima.proximaCobranca) ? quando(c.proxima.proximaCobranca) : undefined}>{dataBR(c.proxima.proximaCobranca).slice(0, 5)}</span></div>
                  <div className="ceo-note">{c.proxima.ferramenta} · R$ <b>{valor(c.proxima.valorMensalBrl)}</b></div>
                </Cartao>
              )}
              <Cartao cor="cyan" icone="card" rotulo="Cartões em uso">
                <div className="ceo-big">{n(c.cartoes.length)}</div>
                <div className="ceo-note">{c.cartoes.map((k) => <span key={k.final} className="ceo-tsub">{k.bandeira} •••• {k.final}: R$ <b>{valor(Math.round(k.total * 100) / 100)}</b>/mês · {k.servicos.join(', ')}</span>)}</div>
              </Cartao>
            </div>
            {consumo.length > 0 && <GastoTodasContas lista={consumo} semHistorico={dados.assinaturas.filter((a) => !a.historico?.length)} />}
            <div className="ceo-grid-2">
              <div className="ceo-card"><h2 className="ceo-h3">Por categoria <small>R$ por mês</small></h2><BarrasH estilo="ceo" mostrarPct formato={(v) => `R$ ${valor(v)}`} itens={c.porCategoria.map((x) => ({ ...x, cor: '#8fc0ff' }))} /></div>
              <div className="ceo-card"><h2 className="ceo-h3">Por área responsável <small>R$ por mês</small></h2><BarrasH estilo="ceo" mostrarPct formato={(v) => `R$ ${valor(v)}`} itens={c.porArea.map((x) => ({ ...x, cor: '#b69bff' }))} /></div>
            </div>
            <div className="ceo-card">
              <div className="ceo-ass-top">
                <h2 className="ceo-h3">Assinaturas <small>clique numa conta para ver os detalhes, editar ou excluir</small></h2>
                <button type="button" className="ceo-btn" disabled={!podeEditar} onClick={() => { setAvisoConta(''); setEditando('nova'); }}>+ Incluir conta</button>
              </div>
              {!podeEditar && <p className="ceo-aviso">Para incluir, editar ou excluir contas no site publicado, ative o <b>Upstash for Redis</b> em Vercel › Storage e faça um novo deploy. <small className="ceo-tsub">Variáveis de Redis encontradas no servidor: {dados.variaveisRedis.length ? dados.variaveisRedis.join(', ') : 'nenhuma'}.</small></p>}
              {avisoConta && <p className="ceo-aviso" role="status">{avisoConta}</p>}
              <div className="ceo-tablewrap">
                <table className="ceo-table">
                  <thead><tr><th aria-label="Abrir detalhes" /><th>Serviço</th><th>Categoria</th><th>Cobrança</th><th className="num">Valor original</th><th>Moeda</th><th className="num">R$ / mês</th><th>Próxima cobrança</th><th>Cartão</th><th>Área</th></tr></thead>
                  <tbody>
                    {dados.assinaturas.map((a, i) => [
                      <tr key={a.ferramenta} style={atraso(i)} className={`ceo-row-btn${aberta === a.ferramenta ? ' is-open' : ''}`} tabIndex={0} role="button" aria-expanded={aberta === a.ferramenta}
                        onClick={() => setAberta((x) => (x === a.ferramenta ? null : a.ferramenta))}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAberta((x) => (x === a.ferramenta ? null : a.ferramenta)); } }}>
                        <td className="ceo-chev" aria-hidden="true"><span>›</span></td>
                        <td>{a.ferramenta}{a.detalhe && <small className="ceo-tsub">{a.detalhe}</small>}</td><td>{a.categoria}</td><td>{a.ciclo}</td><td className="num">{valor(a.valorOriginal)}</td><td>{a.moeda}</td><td className="num">{valor(a.valorMensalBrl)}{a.projetado && <small className="ceo-tsub">projetado</small>}</td><td><span className={vence(a.proximaCobranca) ? 'ceo-vence' : undefined} title={vence(a.proximaCobranca) ? quando(a.proximaCobranca) : undefined}>{dataBR(a.proximaCobranca)}</span></td><td>{a.cartao ? `${a.cartao.bandeira} •••• ${a.cartao.final}` : '—'}</td><td>{a.area}</td>
                      </tr>,
                      aberta === a.ferramenta && (
                        <tr key={`${a.ferramenta}-det`} className="ceo-det"><td colSpan={10}>
                          {a.historico?.length ? <ConsumoServico a={a} /> : <DetalheAssinatura a={a} total={c.totalMensal} />}
                          <div className="ceo-det-acoes">
                            {excluindo === a.id ? (
                              <>
                                <span>Excluir <b>{a.ferramenta}</b> dos custos recorrentes? Isso não pode ser desfeito.</span>
                                <button type="button" className="ceo-btn ceo-btn-sec" onClick={() => setExcluindo(null)}>Cancelar</button>
                                <button type="button" className="ceo-btn ceo-btn-perigo" disabled={removendo} onClick={() => confirmarExclusao(a)}>{removendo ? 'Excluindo…' : 'Sim, excluir'}</button>
                              </>
                            ) : (
                              <>
                                <button type="button" className="ceo-btn ceo-btn-sec" disabled={!podeEditar} onClick={() => { setAvisoConta(''); setEditando(a); }}>Editar</button>
                                <button type="button" className="ceo-btn ceo-btn-sec ceo-btn-perigo-txt" disabled={!podeEditar} onClick={() => setExcluindo(a.id)}>Excluir</button>
                              </>
                            )}
                          </div>
                        </td></tr>
                      ),
                    ])}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {aba === 'unit' && (
          <section className="ceo-sec" key="unit">
            <div className="ceo-grid">
              <Cartao cor="rose" icone="target" rotulo={`CAC · ${mesCurto(u.mes)}`}><div className="ceo-big"><span className="ceo-unit">R$</span>{n(u.cac)}</div><div className="ceo-note">investimento em marketing ÷ novos ECs</div></Cartao>
              <Cartao cor="green" icone="dollar" rotulo="LTV por EC"><div className="ceo-big"><span className="ceo-unit">R$</span>{n(u.ltv)}</div><div className="ceo-note">margem gerada durante a vida do cliente</div></Cartao>
              <Cartao cor="blue" icone="trend" rotulo="LTV / CAC"><div className="ceo-big"><span className={cls(u.ltvCac >= METAS.ltvCacMinimo)}>{n1(u.ltvCac)}</span><span className="ceo-unit">x</span></div><div className="ceo-note">acima de {METAS.ltvCacMinimo}x é considerado saudável</div></Cartao>
              <Cartao cor="amber" icone="calc" rotulo="Payback do CAC"><div className="ceo-big">{n1(u.paybackMeses)}<span className="ceo-unit">meses</span></div></Cartao>
              <Cartao cor="violet" icone="users" rotulo="Churn mensal"><div className="ceo-big">{n1(u.churnPct)}<span className="ceo-unit">%</span></div><div className="ceo-note">receita média de R$ <b>{n2(u.receitaMediaPorEc)}</b> por EC</div></Cartao>
            </div>
            <div className="ceo-card">
              <h2 className="ceo-h3">CAC por mês <small>quanto custa trazer um novo estabelecimento</small></h2>
              <LinhaCac dados={u.serie} />
            </div>
            <p className="ceo-premissa">Premissa usada no LTV: margem de contribuição de {n(METAS.margemContribuicao * 100)}% sobre a receita de cada EC (ajuste em lib/metas.ts).</p>
          </section>
        )}

        {aba === 'operacao' && (
          <section className="ceo-sec" key="operacao">
            <div className="ceo-grid-2">
              <div className="ceo-card">
                <h2 className="ceo-h3">Funil do CRM <small>leads do tráfego pago no mês</small></h2>
                <BarrasH estilo="ceo" itens={op.funil.map((x) => ({ rotulo: x.etapa, valor: x.quantidade, cor: COR_ETAPA[x.etapa] ?? '#6aa6ff' }))} />
              </div>
              <div className="ceo-card">
                <h2 className="ceo-h3">Rede Cappta <small>{mesCurto(kr.mes.mes)} · visão completa (rede + marketplace próprio)</small></h2>
                <div className="ceo-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,130px),1fr))' }}>
                  <div><div className="ceo-label">TPV</div><div className="ceo-big"><span className="ceo-unit">R$</span>{n2(kr.mes.tpv / 1e6)}<span className="ceo-unit">mi</span></div></div>
                  <div><div className="ceo-label">TPV vs. mês anterior</div><div className="ceo-big"><span className={cls(kr.varTpvPct >= 0)}>{sinal(kr.varTpvPct, n1)}</span><span className="ceo-unit">%</span></div></div>
                  <div><div className="ceo-label">ECs ativos</div><div className="ceo-big">{n(kr.mes.ecsAtivos)}</div></div>
                  <div><div className="ceo-label">Vendas aprovadas</div><div className="ceo-big">{n1(kr.aprovacaoPct)}<span className="ceo-unit">%</span></div></div>
                  <div><div className="ceo-label">Churn de ECs</div><div className="ceo-big"><span className={cls(kr.churnAntPct === null || kr.churnPct <= kr.churnAntPct, true)}>{n1(kr.churnPct)}</span><span className="ceo-unit">%</span></div></div>
                  <div><div className="ceo-label">Ticket médio</div><div className="ceo-big"><span className="ceo-unit">R$</span>{n2(kr.ticketMedio)}</div></div>
                  <div><div className="ceo-label">Credenciados</div><div className="ceo-big">{n(kr.mes.credenciados)}</div></div>
                  <div><div className="ceo-label">Maquininhas paradas</div><div className="ceo-big"><span className="ceo-warn">{n(op.rede.terminais.parados)}</span><span className="ceo-unit">de {n(op.rede.terminais.associados)}</span></div></div>
                </div>
              </div>
            </div>
            <div className="ceo-grid-2">
              <div className="ceo-card">
                <h2 className="ceo-h3">TPV por mês <small>rede Cappta · {mesCurto(op.rede.mensal[0].mes)} a {mesCurto(kr.mes.mes)}{kr.meta ? ` · meta de ${mesCurto(kr.meta.mes)}: R$ ${n2(kr.meta.valor / 1e6)} mi (+${n1(kr.meta.crescimentoPct)}%)` : ''}</small></h2>
                <BarrasMes meta={kr.meta} dados={op.rede.mensal.map((x) => ({ mes: x.mes, valor: x.tpv, destaque: x.mes === kr.mes.mes }))} />
              </div>
              <div className="ceo-card">
                <h2 className="ceo-h3">TPV por marketplace <small>{mesCurto(kr.mes.mes)}</small></h2>
                <BarrasH estilo="ceo" mostrarPct formato={(v) => (v >= 1e6 ? `R$ ${n2(v / 1e6)} mi` : `R$ ${n(Math.round(v / 1e3))} mil`)}
                  itens={op.rede.marketplaces.filter((x) => x.tpv > 0).map((x, i) => ({ rotulo: x.proprio ? 'Orlog (próprio)' : x.nome, valor: x.tpv, cor: PAL[i % PAL.length] }))} />
              </div>
            </div>
            <div className="ceo-card">
              <h2 className="ceo-h3">Campanhas ativas</h2>
              <div className="ceo-tablewrap">
                <table className="ceo-table">
                  <thead><tr><th>Campanha</th><th>Plataforma</th><th className="num">Investido (R$)</th><th className="num">Leads</th><th className="num">Qualificados</th><th className="num">Custo/qualificado (R$)</th></tr></thead>
                  <tbody>
                    {[...op.campanhas].sort((a, b) => b.investimento - a.investimento).map((x, i) => (
                      <tr key={x.campanha} style={atraso(i)}>
                        <td>{x.campanha}</td><td>{x.plataforma}</td><td className="num">{n(x.investimento)}</td><td className="num">{n(x.leads)}</td><td className="num">{n(x.qualificados)}</td>
                        <td className={`num ${cls(x.cplQualificado <= METAS.cplQualificado)}`}>{n(x.cplQualificado)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="ceo-card">
              <h2 className="ceo-h3">Projetos de desenvolvimento</h2>
              <div className="ceo-tablewrap">
                <table className="ceo-table">
                  <thead><tr><th>Projeto</th><th>Situação</th><th className="num">Etapas</th><th>Próximo marco</th><th>Entrega final</th><th>Aguarda</th><th>Pendência</th></tr></thead>
                  <tbody>
                    {op.projetos.map((p, i) => (
                      <tr key={p.projeto} style={atraso(i)}>
                        <td>{p.projeto}</td>
                        <td><span className="ceo-pill" style={{ color: COR_STATUS[p.status] }}>{p.status}</span></td>
                        <td className="num">{n(p.etapasConcluidas)} de {n(p.etapasTotal)}</td><td>{p.proximoMarco.nome} · {dataBR(p.proximoMarco.data)}</td><td>{p.entregaFinal.rotulo}: {p.entregaFinal.texto}</td><td>{p.pendencia.comQuem}</td><td>{p.pendencia.texto}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        <details className="ceo-defs">
          <summary>Como cada indicador é calculado</summary>
          <p>
            Resultado operacional é a receita menos pessoal, ferramentas, marketing e despesas operacionais. Cobertura de caixa é o saldo atual dividido pela despesa do último mês
            fechado. CAC é o investimento em marketing do mês dividido pelos novos estabelecimentos. LTV é a receita média mensal por EC vezes a margem de contribuição, dividida pelo
            churn mensal. Payback é o CAC dividido pela margem mensal de um EC. Custo por lead qualificado é o investimento em mídia dividido pelos leads marcados como qualificados no CRM.
          </p>
        </details>
      </div>
      <div className="gl-sample">Dados de exemplo · acesso restrito ao CEO</div>
      {editando && (
        <FormAssinatura
          conta={editando === 'nova' ? null : editando}
          categorias={[...new Set(dados.assinaturas.map((a) => a.categoria))]}
          aoFechar={fecharForm}
        />
      )}
    </div>
  );
}

const brl = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${n1(Math.abs(v))}%`;

/** Serviço cobrado por uso: números do mês, evolução e histórico mensal. */
function ConsumoServico({ a }: { a: Assinatura }) {
  const h = a.historico ?? [];
  const ult = h[h.length - 1], ant = h[h.length - 2], prim = h[0];
  const varUlt = ant ? ((ult.valor - ant.valor) / ant.valor) * 100 : 0;
  const prev = a.previsao;
  const varPrev = prev ? ((prev.valor - ult.valor) / ult.valor) * 100 : 0;
  const fim = prev ?? ult;
  const meses = h.length - 1 + (prev ? 1 : 0);
  const cresc = ((fim.valor - prim.valor) / prim.valor) * 100;
  const mensalMedio = meses > 0 ? (Math.pow(fim.valor / prim.valor, 1 / meses) - 1) * 100 : 0;
  const fechados = h.filter((x) => !x.calculado);
  const economia = fechados.reduce((t, x) => t + (x.economia ?? 0), 0);
  return (
    <div className="ceo-cons">
      <div className="ceo-cons-head">
        <div>
          <h3 className="ceo-h3">{a.ferramenta} <small>{a.detalhe}</small></h3>
          <div className="ceo-note">
            {a.cartao && <>Cobrado no {a.cartao.bandeira} •••• {a.cartao.final} · </>}próxima cobrança {dataBR(a.proximaCobranca)}
            {!prev && a.valorMensalBrl !== ult.valor && <> · valor atual informado: <b>R$ {brl(a.valorMensalBrl)}/mês</b></>}
            {economia > 0 && <> · valores já com descontos e sem tributos</>}
          </div>
        </div>
        <span className={`ceo-pill ${Math.abs(cresc) < 0.05 ? '' : cresc > 0 ? 'ceo-bad' : 'ceo-ok'}`}>{Math.abs(cresc) < 0.05 ? 'estável' : `${cresc > 0 ? '▲' : '▼'} ${pct(cresc)}`} em {meses} {meses === 1 ? 'mês' : 'meses'}</span>
      </div>
      <div className="ceo-cons-kpis">
        <div><div className="ceo-label">{mesCurto(ult.mes)} · último mês fechado</div><b>R$ {brl(ult.valor)}</b><span className={varUlt > 0 ? 'ceo-bad' : 'ceo-ok'}>{pct(varUlt)} sobre {mesCurto(ant?.mes ?? ult.mes)}</span></div>
        {prev && <div><div className="ceo-label">{mesCurto(prev.mes)} · previsão</div><b>≈ R$ {brl(prev.valor)}</b><span className={varPrev > 0 ? 'ceo-bad' : 'ceo-ok'}>{pct(varPrev)} sobre {mesCurto(ult.mes)}</span></div>}
        <div><div className="ceo-label">Crescimento médio</div><b>{pct(mensalMedio)} ao mês</b><span>de {mesCurto(prim.mes)} a {mesCurto(fim.mes)}</span></div>
        <div><div className="ceo-label">No ritmo atual</div><b>≈ R$ {n(Math.round((prev?.valor ?? a.valorMensalBrl) * 12))}</b><span>por ano</span></div>
        {economia > 0 && <div><div className="ceo-label">Economia já abatida</div><b className="ceo-ok">R$ {brl(economia)}</b><span>em {fechados.length} meses</span></div>}
      </div>
      <BarrasConsumo historico={h} previsao={prev} />
      <div className="ceo-tablewrap">
        <table className="ceo-table ceo-cons-tab">
          <thead><tr><th>Mês</th><th className="num">Gasto (R$)</th><th className="num">Variação</th><th className="num">Diferença (R$)</th><th className="num">Economia abatida (R$)</th><th>Observação</th></tr></thead>
          <tbody>
            {[...h, ...(prev ? [{ ...prev, previsto: true }] : [])].map((x, i, arr) => {
              const anterior = arr[i - 1];
              const dif = anterior ? x.valor - anterior.valor : null;
              const previsto = 'previsto' in x;
              return (
                <tr key={x.mes} style={atraso(i)}>
                  <td>{mesCurto(x.mes)}</td>
                  <td className="num">{previsto ? '≈ ' : ''}{brl(x.valor)}</td>
                  <td className={`num ${dif === null ? '' : dif > 0 ? 'ceo-bad' : 'ceo-ok'}`}>{dif === null || !anterior ? '—' : pct((dif / anterior.valor) * 100)}</td>
                  <td className="num">{dif === null ? '—' : `${dif > 0 ? '+' : '−'}${brl(Math.abs(dif))}`}</td>
                  <td className="num">{'economia' in x && x.economia ? brl(x.economia) : '—'}</td>
                  <td>{previsto ? 'previsão do mês corrente' : 'calculado' in x && x.calculado ? 'calculado pela variação informada no mês seguinte' : 'fatura'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Detalhe de uma conta sem histórico mensal (ex.: Claude Team). */
function DetalheAssinatura({ a, total }: { a: Assinatura; total: number }) {
  return (
    <div className="ceo-cons">
      <div className="ceo-cons-head"><div><h3 className="ceo-h3">{a.ferramenta} <small>{a.detalhe}</small></h3>
        <div className="ceo-note">Ainda sem histórico de faturas: o gráfico mensal aparece quando os meses anteriores forem informados.</div></div></div>
      <div className="ceo-cons-kpis">
        <div><div className="ceo-label">Valor mensal</div><b>R$ {brl(a.valorMensalBrl)}</b><span>{a.projetado ? 'projetado conforme o dólar' : a.ciclo}</span></div>
        <div><div className="ceo-label">Próxima cobrança</div><b>{dataBR(a.proximaCobranca)}</b><span>{a.periodo ? `renovação de ${a.periodo}` : a.ciclo}</span></div>
        {a.cartao && <div><div className="ceo-label">Cartão</div><b>{a.cartao.bandeira} •••• {a.cartao.final}</b><span>{a.cartao.padrao ? 'Padrão · ' : ''}expira em {a.cartao.validade}</span></div>}
        <div><div className="ceo-label">No ano</div><b>R$ {n(Math.round(a.valorMensalBrl * 12))}</b><span>{n1(total ? (a.valorMensalBrl / total) * 100 : 0)}% do total mensal</span></div>
      </div>
    </div>
  );
}

const CORES_CONTAS = ['#5ee0f2', '#b69bff', '#4ade9a', '#fbbf4a', '#ff9db0', '#8fc0ff'];

/** Gasto mensal somado das contas com histórico, empilhado por conta. */
function GastoTodasContas({ lista, semHistorico }: { lista: Assinatura[]; semHistorico: Assinatura[] }) {
  const prevMeses = new Set(lista.flatMap((a) => (a.previsao ? [a.previsao.mes] : [])));
  const meses = [...new Set(lista.flatMap((a) => [...(a.historico ?? []).map((h) => h.mes), ...(a.previsao ? [a.previsao.mes] : [])]))].sort()
    .map((mes) => ({ mes, previsto: prevMeses.has(mes) }));
  const series = [...lista].sort((x, y) => y.valorMensalBrl - x.valorMensalBrl).map((a, i) => ({
    nome: a.ferramenta,
    cor: CORES_CONTAS[i % CORES_CONTAS.length],
    valores: Object.fromEntries([...(a.historico ?? []).map((h) => [h.mes, h.valor]), ...(a.previsao ? [[a.previsao.mes, a.previsao.valor]] : [])]) as Record<string, number>,
  }));
  const total = (mes: string) => series.reduce((t, sr) => t + (sr.valores[mes] ?? 0), 0);
  const fechados = meses.filter((m) => !m.previsto);
  const acumulado = fechados.reduce((t, m) => t + total(m.mes), 0);
  const ult = fechados[fechados.length - 1], prim = fechados[0];
  const atual = meses[meses.length - 1];
  return (
    <div className="ceo-card ceo-cons">
      <div className="ceo-cons-head">
        <div>
          <h2 className="ceo-h3">Gasto mensal de todas as contas <small>somado por mês e separado por conta</small></h2>
          <div className="ceo-note">Histórico desde: {[...lista].sort((x, y) => (x.historico?.[0]?.mes ?? '').localeCompare(y.historico?.[0]?.mes ?? '')).map((a) => `${a.ferramenta} ${mesCurto(a.historico![0].mes)}`).join(' · ')} (a alta de um mês pode ser a entrada de uma conta no histórico){semHistorico.length > 0 && <> · ainda sem histórico (fora do gráfico): {semHistorico.map((a) => a.ferramenta).join(', ')}</>}</div>
        </div>
      </div>
      <div className="ceo-cons-kpis">
        {ult && <div><div className="ceo-label">{mesCurto(ult.mes)} · último mês fechado</div><b>R$ {brl(total(ult.mes))}</b><span>soma das contas do gráfico</span></div>}
        {atual?.previsto && ult && <div><div className="ceo-label">{mesCurto(atual.mes)} · com previsão</div><b>≈ R$ {brl(total(atual.mes))}</b><span>{pct(((total(atual.mes) - total(ult.mes)) / total(ult.mes)) * 100)} sobre {mesCurto(ult.mes)}</span></div>}
        {prim && ult && <div><div className="ceo-label">Acumulado {mesCurto(prim.mes)} a {mesCurto(ult.mes)}</div><b>R$ {brl(acumulado)}</b><span>{fechados.length} meses fechados</span></div>}
        {prim && ult && <div><div className="ceo-label">Média mensal</div><b>R$ {brl(acumulado / fechados.length)}</b><span>meses fechados</span></div>}
      </div>
      <BarrasEmpilhadas meses={meses} series={series} />
    </div>
  );
}
