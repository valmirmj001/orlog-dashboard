'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Cena } from '@/components/Cena';
import { atraso } from '@/components/escalas';
import { Anel, BarrasH, BarrasLeads, BarrasMes, Sparkline } from '@/components/Graficos';
import { Icone, type NomeIcone } from '@/components/Icone';
import { FILTRO_MAPA_INICIAL, MapaRede, type FiltroMapa } from '@/components/MapaRede';
import { Relogio, Saudacao } from '@/components/Relogio';
import { sair } from '@/app/login/actions';
import type { DadosOperacao } from '@/lib/dados';
import type { Papel } from '@/lib/sessao';
import type { AtendenteSuporte, Projeto, StatusEscopo, SuporteMaquininha, SuportePagamentos } from '@/lib/tipos';
import { dataBR, diaMes, diasEntre, mesCurto, n, n1, n2, sinal } from '@/lib/formato';
import { ATUALIZAR_DADOS_MS, METAS, TEMPO_POR_TELA_MS } from '@/lib/metas';

const TELAS: { id: 'geral' | 'hoje' | 'rede' | 'mapa' | 'comercial' | 'suporte' | 'projetos'; rotulo: string; icone: NomeIcone }[] = [
  { id: 'geral', rotulo: 'Visão geral', icone: 'home' },
  { id: 'hoje', rotulo: 'Cappta hoje', icone: 'dollar' },
  { id: 'rede', rotulo: 'Rede Cappta', icone: 'store' },
  { id: 'mapa', rotulo: 'Mapa', icone: 'mapa' },
  { id: 'comercial', rotulo: 'Marketing', icone: 'megaphone' },
  { id: 'suporte', rotulo: 'Suporte', icone: 'headset' },
  { id: 'projetos', rotulo: 'Projetos', icone: 'kanban' },
];

export const COR_STATUS: Record<string, string> = { 'No prazo': '#4ade9a', 'Em andamento': '#8fc0ff', 'Atenção': '#fbbf4a', Atrasado: '#ff6b81' };

/** "sem data", "vencida há 10 dias", "vence hoje", "até 27/11 · faltam 2 dias" */
export function prazoPendencia(prazo: string | null, hoje: string) {
  if (!prazo) return { texto: 'sem data', tom: 'bad' as const };
  const dias = diasEntre(hoje, prazo);
  if (dias < 0) return { texto: `venceu em ${diaMes(prazo)} · há ${-dias} ${-dias === 1 ? 'dia' : 'dias'}`, tom: 'bad' as const };
  if (dias === 0) return { texto: 'vence hoje', tom: 'warn' as const };
  return { texto: `até ${diaMes(prazo)} · ${dias === 1 ? 'falta 1 dia' : `faltam ${dias} dias`}`, tom: dias <= 3 ? ('warn' as const) : ('ok' as const) };
}
export const COR_ETAPA: Record<string, string> = { 'Em espera': '#fbbf4a', 'Em conversação': '#6aa6ff', Qualificados: '#4ade9a', 'Não qualificados': 'rgba(255,255,255,.35)', Recuperados: '#5ee0f2' };

export function PainelTv({ dados, papel }: { dados: DadosOperacao; papel: Papel }) {
  const router = useRouter();
  const [tela, setTela] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [debug, setDebug] = useState(false);
  useEffect(() => setDebug(new URLSearchParams(window.location.search).get('debug') === '1'), []);
  const barra = useRef<HTMLDivElement>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const inicio = useRef(Date.now());
  // Projeto aberto no detalhe (tela Projetos). Com ele aberto, o carrossel fica parado.
  const [projeto, setProjeto] = useState<string | null>(null);
  const parado = pausado || projeto !== null;
  // Filtro do mapa (fica guardado enquanto as telas giram). Mexer no mapa reinicia o tempo da tela.
  const [filtroMapa, setFiltroMapa] = useState<FiltroMapa>(FILTRO_MAPA_INICIAL);
  const [toque, setToque] = useState(0);
  const mudarMapa = (f: FiltroMapa) => { setFiltroMapa(f); setToque((x) => x + 1); };

  // Abre na tela indicada no endereço (#rede, #mapa, #comercial, #suporte, #projetos, #projetos/verum-capital).
  useEffect(() => {
    const [id, slug] = window.location.hash.slice(1).split('/');
    const i = TELAS.findIndex((t) => t.id === id);
    if (i > 0) setTela(i);
    const p = slug && dados.projetos.find((x) => slugProjeto(x.projeto) === slug);
    if (i === TELAS.findIndex((t) => t.id === 'projetos') && p) setProjeto(p.projeto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rotação das telas e barra de progresso.
  useEffect(() => {
    inicio.current = Date.now();
    const t = setInterval(() => {
      const p = parado ? 0 : Math.min(1, (Date.now() - inicio.current) / TEMPO_POR_TELA_MS);
      if (barra.current) barra.current.style.transform = `scaleX(${p})`;
      if (!parado && p >= 1) setTela((x) => (x + 1) % TELAS.length);
    }, 250);
    return () => clearInterval(t);
  }, [tela, parado, toque]);

  // Em TV e monitor, monta o painel como se a tela tivesse 1920 px de largura e
  // reduz o conjunto para caber inteiro, sem rolagem. Navegadores de TV (ex.: Fire TV)
  // costumam informar ~960 px de largura, o que deixaria tudo grande demais.
  // Ajuste manual opcional pela URL: /tv?escala=0.9 (menor) ou ?escala=1.1 (maior).
  //
  // O zoom só é recalculado do zero ao abrir a página e quando a janela muda de tamanho.
  // Na troca de tela ele só diminui, se a nova tela não couber, e isso acontece antes
  // do primeiro quadro. Assim nada é remontado no meio das animações.
  const zoomAtual = useRef(0); // 0 = sem redução (celular/tablet)
  const zoomBase = useRef(0); // zoom de partida (largura da tela ÷ 1920)
  const [modoTv, setModoTv] = useState(false);

  const encaixar = (el: HTMLDivElement, zoomInicial: number) => {
    const h = window.innerHeight;
    let zoom = zoomInicial;
    // Reduz até a altura caber (cada redução alarga o layout, por isso repete).
    for (let i = 0; i < 10; i++) {
      el.style.zoom = String(zoom);
      const altura = document.documentElement.scrollHeight; // altura real na tela
      if (altura <= h + 1) break;
      zoom *= (h / altura) * 0.99;
    }
    // Trava de segurança: se algo fora do conteúdo crescer junto com a redução,
    // nunca encolhe abaixo de 60% do tamanho inicial (evita o painel "minúsculo").
    zoom = Math.max(zoom, zoomInicial * 0.6);
    el.style.zoom = String(zoom);
    el.style.minHeight = `${100 / zoom}vh`;
    zoomAtual.current = zoom;
    const info = document.getElementById('tv-debug');
    if (info) info.textContent = `tela ${window.innerWidth}×${h} · zoom=${zoom.toFixed(3)} · ${navigator.userAgent}`;
  };

  useLayoutEffect(() => {
    const recalcular = () => {
      const el = raiz.current;
      if (!el) return;
      const w = window.innerWidth, h = window.innerHeight;
      const q = new URLSearchParams(window.location.search);
      // Fire TV (AFT...), Android TV e afins: o navegador embutido (ex.: Fully Kiosk)
      // costuma se dizer "tela de toque" mesmo sem ter, então identificamos pelo aparelho.
      const ehTv = q.get('tv') === '1' || /\bAFT|Android TV|GoogleTV|SmartTV|SMART-TV|BRAVIA|Tizen|Web0S|WebOS|CrKey|AppleTV/i.test(navigator.userAgent);
      const toque = !ehTv && window.matchMedia('(pointer: coarse)').matches;
      setModoTv(ehTv);
      if (!ehTv && (w < h || (toque && w < 1400) || w < 700)) {
        // celular e tablet rolam normalmente
        el.style.zoom = '';
        el.style.minHeight = '';
        zoomAtual.current = 0;
        zoomBase.current = 0;
        return;
      }
      zoomBase.current = (w / 1920) * (Number(q.get('escala')) || 1);
      encaixar(el, zoomBase.current);
    };
    recalcular();
    // Fontes terminam de carregar depois e mudam a altura: reajusta uma vez.
    const t = setTimeout(recalcular, 1500);
    document.fonts?.ready.then(recalcular);
    window.addEventListener('resize', recalcular);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', recalcular);
    };
  }, []);

  // Troca de tela ou dados novos: só reduz, se preciso, antes do primeiro quadro.
  useLayoutEffect(() => {
    const el = raiz.current;
    if (el && zoomAtual.current && document.documentElement.scrollHeight > window.innerHeight + 1) {
      encaixar(el, zoomAtual.current);
    }
  }, [tela, dados]);

  // Abrir, trocar ou fechar o detalhe de um projeto muda a altura do conteúdo:
  // reencaixa a partir do zoom de partida, antes do primeiro quadro.
  const primeiraVez = useRef(true);
  useLayoutEffect(() => {
    if (primeiraVez.current) { primeiraVez.current = false; return; }
    const el = raiz.current;
    if (el && zoomBase.current) encaixar(el, zoomBase.current);
  }, [projeto]);

  // Busca dados novos periodicamente (refaz a página no servidor sem recarregar a tela).
  useEffect(() => {
    const t = setInterval(() => router.refresh(), ATUALIZAR_DADOS_MS);
    return () => clearInterval(t);
  }, [router]);

  const irPara = (i: number) => {
    setTela(i);
    setProjeto(null);
    history.replaceState(null, '', `#${TELAS[i].id}`);
  };
  const abrirProjeto = (nome: string | null) => {
    setProjeto(nome);
    history.replaceState(null, '', nome ? `#projetos/${slugProjeto(nome)}` : '#projetos');
  };

  const atual = TELAS[tela].id;

  return (
    <div className={modoTv ? 'gl is-tv' : 'gl'} id="tv" ref={raiz}>
      <Cena />
      <header className="gl-top">
        <div className="gl-brand">
          <div className="gl-logo gl-glass">O</div>
          <div>
            <div className="gl-brand-t">ORLOG</div>
            <div className="gl-brand-s">Centro de Operações</div>
          </div>
        </div>
        <nav className="gl-nav gl-glass" role="tablist" aria-label="Telas">
          {TELAS.map((t, i) => (
            <button key={t.id} role="tab" aria-selected={i === tela} className={i === tela ? 'is-on' : ''} onClick={() => irPara(i)}>
              <Icone nome={t.icone} />
              <span>{t.rotulo}</span>
            </button>
          ))}
        </nav>
        <div className="gl-right">
          <span className="gl-live gl-glass"><i />AO VIVO</span>
          <button className="gl-round" aria-pressed={pausado} aria-label={pausado ? 'Retomar a rotação das telas' : 'Pausar a rotação das telas'} onClick={() => setPausado((p) => !p)}>
            <Icone nome={pausado ? 'play' : 'pause'} />
          </button>
          <button className="gl-sair" type="button" onClick={() => window.location.reload()} title="Recarregar a página (traz telas e dados novos)">
            <Icone nome="atualizar" />Atualizar
          </button>
          {papel === 'ceo' && (
            <a className="gl-sair" href="/ceo"><Icone nome="chart" />Painel do CEO</a>
          )}
          <form action={sair}>
            <button className="gl-sair" type="submit"><Icone nome="sair" />Sair</button>
          </form>
          <div className="gl-avatar" aria-hidden="true">OR</div>
        </div>
      </header>
      <div className="gl-progress"><div ref={barra} /></div>

      <div className="gl-body">
        <nav className="gl-dock gl-glass" aria-label="Telas">
          {TELAS.map((t, i) => (
            <button key={t.id} className={i === tela ? 'is-on' : ''} aria-label={t.rotulo} onClick={() => irPara(i)}>
              <Icone nome={t.icone} />
            </button>
          ))}
        </nav>
        <main className="gl-main">
          {atual === 'geral' && <TelaGeral key="geral" d={dados} />}
          {atual === 'hoje' && <TelaHoje key="hoje" d={dados} />}
          {atual === 'rede' && <TelaRede key="rede" d={dados} />}
          {atual === 'mapa' && <TelaMapa key="mapa" d={dados} filtro={filtroMapa} mudar={mudarMapa} />}
          {atual === 'comercial' && <TelaComercial key="comercial" d={dados} />}
          {atual === 'suporte' && <TelaSuporte key="suporte" d={dados} />}
          {atual === 'projetos' && <TelaProjetos key="projetos" d={dados} aberto={projeto} abrir={abrirProjeto} />}
        </main>
      </div>

      <Alertas alertas={dados.alertas} />
      <div className="gl-sample">Dados de exemplo · substitua as fontes em lib/fontes</div>
      {debug && <div id="tv-debug" style={{ position: 'fixed', left: 8, bottom: 8, zIndex: 99, background: '#000c', color: '#fff', font: '14px monospace', padding: '6px 10px', borderRadius: 8, maxWidth: '96vw' }} />}
    </div>
  );
}

/* ---------------- Peças reutilizadas ---------------- */

export function Kpi({ cor, icone, rotulo, children, extra }: { cor: string; icone: NomeIcone; rotulo: string; children: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <div className="gl-card gl-glass">
      <div className="gl-kpi-top">
        <span className={`gl-badge gl-b-${cor}`}><Icone nome={icone} /></span>
        <span className="gl-kpi-label">{rotulo}</span>
        <span className="gl-arrow"><Icone nome="arrow" /></span>
      </div>
      {children}
      {extra}
    </div>
  );
}

const tom = (ok: boolean, alerta = false) => (ok ? 'ok' : alerta ? 'warn' : 'bad');

/* ---------------- Telas ---------------- */

function TelaGeral({ d }: { d: DadosOperacao }) {
  const m = d.marketing, p = d.kpiProjetos, kr = d.kpiRede, h = d.capptaHoje, kh = d.kpiHoje;
  const cplOk = m.cplQualificado <= METAS.cplQualificado;
  const entregas = [...d.projetos].sort((a, b) => a.proximoMarco.data.localeCompare(b.proximoMarco.data)).slice(0, 3);
  return (
    <section className="gl-sec">
      <div className="gl-hello">
        <div>
          <h1 className="gl-h1"><Saudacao nome="time Orlog" /></h1>
          <p className="gl-lede">
            Em {mesCurto(h.mes)} a rede Cappta já vendeu R$ <b>{n2(h.vendasMes / 1e6)} mi</b>{kh.meta && <> (<b className="gl-warn">{n1(kh.meta.atingidoPct)}%</b> da meta de R$ {n2(kh.meta.valor / 1e6)} mi)</>}, o custo por lead qualificado está em R${' '}
            <b className={cplOk ? 'gl-ok' : 'gl-bad'}>{n(m.cplQualificado)}</b> {cplOk ? '(dentro da meta)' : '(acima da meta)'} e <b className="gl-warn">{n(p.emAtencao)}</b> de {n(p.total)} projetos pedem atenção.
          </p>
        </div>
        <Relogio />
      </div>

      <div className="gl-row">
        <Kpi cor="blue" icone="users" rotulo="Leads qualificados no mês">
          <div className="gl-kpi-row">
            <div>
              <div className="gl-kpi-val">{n(m.qualificados)}</div>
              <div className="gl-pill"><b>{n1(m.taxaQualificacao)}</b>% dos leads</div>
            </div>
            <Sparkline valores={d.leadsPorDia.map((x) => x.qualificados)} cor="#6aa6ff" />
          </div>
        </Kpi>
        <Kpi cor="amber" icone="target" rotulo="Custo por lead qualificado">
          <div className="gl-kpi-val"><span className="gl-unit">R$</span>{n(m.cplQualificado)}</div>
          <div className={`gl-pill ${tom(cplOk)}`}>meta até R$ <b>{n(METAS.cplQualificado)}</b></div>
          <div className="gl-meter"><span className="gl-a-w" style={{ ...atraso(4), width: `${Math.min(100, m.pctOrcamento)}%` }} /></div>
          <div className="gl-h1-sub">R$ {n(m.investimento)} investidos · {n(m.pctOrcamento)}% do orçamento</div>
        </Kpi>
        <Kpi cor="green" icone="dollar" rotulo={`Vendas Cappta · ${mesCurto(h.mes)} até ${diaMes(h.capturadoEm)}`}>
          <div className="gl-kpi-row">
            <div>
              <div className="gl-kpi-val"><span className="gl-unit">R$</span>{n2(h.vendasMes / 1e6)}<span className="gl-unit">mi</span></div>
              {kh.meta && <div className="gl-pill warn"><b>{n1(kh.meta.atingidoPct)}%</b> da meta de R$ {n2(kh.meta.valor / 1e6)} mi</div>}
            </div>
            <Sparkline valores={d.rede.mensal.map((x) => x.tpv)} cor="#4ade9a" />
          </div>
          <div className="gl-h1-sub">hoje R$ {reais(h.vendasDia)} · {mesCurto(kr.mes.mes)} fechou em R$ {n2(kr.mes.tpv / 1e6)} mi</div>
        </Kpi>
        <Kpi cor="violet" icone="store" rotulo={`ECs ativos · ${mesCurto(kr.mes.mes)}`}>
          <div className="gl-kpi-val">{n(kr.mes.ecsAtivos)}</div>
          <div className={`gl-pill ${tom(kr.varEcs >= 0)}`}><b>{sinal(kr.varEcs)}</b> no mês · {n(kr.mes.novos)} novos, {n(kr.mes.churn)} pararam</div>
        </Kpi>
      </div>

      <div className="gl-grid-main gl-grid-fill">
        <div className="gl-card gl-glass gl-card-col">
          <div className="gl-ch">
            <div><h3>Leads por dia</h3><p>Tráfego pago no mês corrente</p></div>
            <span className="gl-pill ok">Hoje: <b>{n(d.crm.leadsHoje)}</b> leads</span>
          </div>
          <BarrasLeads dados={d.leadsPorDia} preencher />
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Próximas entregas</h3><p>Próximo marco de cada projeto</p></div></div>
          <div className="gl-tl">
            {entregas.map((e, i) => (
              <div className="gl-tl-row" key={e.projeto} style={atraso(i)}>
                <div className="gl-tl-date">{diaMes(e.proximoMarco.data)}</div>
                <div className="gl-tl-card" style={{ ['--c' as string]: COR_STATUS[e.status] }}>
                  <b>{e.projeto}</b>
                  <span>{e.proximoMarco.nome}</span>
                  <div className="gl-chips">
                    <span className="gl-chip" style={{ color: COR_STATUS[e.status] }}>{e.status}</span>
                    <span className="gl-chip">Aguarda {e.pendencia.comQuem}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="gl-grid-3">
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Funil do CRM</h3><p>Leads do tráfego pago por etapa</p></div></div>
          <BarrasH itens={d.funil.map((f) => ({ rotulo: f.etapa, valor: f.quantidade, cor: COR_ETAPA[f.etapa] ?? '#6aa6ff' }))} />
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Atendimento e suporte</h3><p>Agora</p></div></div>
          <div className="gl-minis">
            <div className="gl-mini"><div className="l">Esperando + de 2h</div><div className="v gl-bad">{n(d.crm.esperaAcima2h)}</div></div>
            <div className="gl-mini"><div className="l">1ª resposta (min)</div><div className="v">{n(d.crm.tempoRespostaMin)}</div></div>
            <div className="gl-mini"><div className="l">Chamados abertos</div><div className="v">{n(d.cappta.chamadosAbertos)}</div></div>
            <div className="gl-mini"><div className="l">Perto do SLA</div><div className="v gl-warn">{n(d.cappta.chamadosSlaRisco)}</div></div>
          </div>
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Indicadores do mês</h3><p>Mídia no mês corrente · aprovação na rede Cappta</p></div></div>
          <div className="gl-rings">
            <Anel valor={m.pctOrcamento} marca={d.kpiCappta.pctMesDecorrido} titulo="Orçamento de mídia usado" cores={['#ffd88a', '#f5a524']} indice={0} />
            <Anel valor={kr.aprovacaoPct} marca={kr.aprovacaoAntPct ?? kr.aprovacaoPct} titulo={`Vendas aprovadas · ${mesCurto(kr.mes.mes)}`} sub={kr.aprovacaoAntPct !== null && kr.ant ? `${mesCurto(kr.ant.mes)}: ${n1(kr.aprovacaoAntPct)}%` : 'rede Cappta'} cores={['#8fc0ff', '#3d6fe6']} decimais={1} indice={1} />
          </div>
        </div>
      </div>
    </section>
  );
}

function TelaComercial({ d }: { d: DadosOperacao }) {
  const m = d.marketing;
  return (
    <section className="gl-sec">
      <div className="gl-hello"><div><h2 className="gl-h1">Marketing e Comercial</h2><div className="gl-h1-sub">Do anúncio ao lead qualificado no mês corrente</div></div></div>
      <div className="gl-row">
        <Kpi cor="amber" icone="wallet" rotulo="Investido em mídia"><div className="gl-kpi-val"><span className="gl-unit">R$</span>{n(m.investimento)}</div></Kpi>
        <Kpi cor="blue" icone="users" rotulo="Leads gerados"><div className="gl-kpi-val">{n(m.leads)}</div></Kpi>
        <Kpi cor="green" icone="trend" rotulo="Qualificados"><div className="gl-kpi-val">{n(m.qualificados)}</div></Kpi>
        <Kpi cor="rose" icone="target" rotulo="Custo por qualificado"><div className="gl-kpi-val"><span className="gl-unit">R$</span>{n(m.cplQualificado)}</div></Kpi>
      </div>
      <div className="gl-card gl-glass">
        <div className="gl-ch"><div><h3>Campanhas ativas</h3><p>Custo por qualificado em verde quando dentro da meta</p></div></div>
        <div className="gl-tablewrap">
          <table className="gl-table">
            <thead>
              <tr><th>Campanha</th><th>Plataforma</th><th className="num">Investido (R$)</th><th className="num">Leads</th><th className="num">Qualificados</th><th className="num">Custo/qualificado (R$)</th></tr>
            </thead>
            <tbody>
              {[...d.campanhas].sort((a, b) => b.investimento - a.investimento).map((c, i) => (
                <tr key={c.campanha} style={atraso(i)}>
                  <td>{c.campanha}</td><td>{c.plataforma}</td><td className="num">{n(c.investimento)}</td><td className="num">{n(c.leads)}</td><td className="num">{n(c.qualificados)}</td>
                  <td className={`num ${c.cplQualificado > METAS.cplQualificado ? 'gl-bad' : 'gl-ok'}`}>{n(c.cplQualificado)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/** 112 → "1h52"; 38 → "38 min" */
const duracao = (min: number) => (min >= 60 ? `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}` : `${min} min`);
/** 1842300 → "1,84 mi"; 486200 → "486 mil" */
const reais = (v: number) => (v >= 1e6 ? `${n2(v / 1e6)} mi` : `${n(Math.round(v / 1e3))} mil`);

const COR_MK = ['#4ade9a', '#6aa6ff', '#b69bff', '#fbbf4a', '#5ee0f2', '#ff8aa0'];
const varPct = (a: number, b: number) => (b ? ((a - b) / b) * 100 : null);

/** Cappta hoje: mês em andamento (portal Cappta · Meus Indicadores) e o ritmo até a meta. */
function TelaHoje({ d }: { d: DadosOperacao }) {
  const h = d.capptaHoje, k = d.kpiHoje, meta = k.meta;
  const nomeMes = mesCurto(h.mes);
  const ate = `até ${diaMes(h.capturadoEm)}`;
  const meses = [
    ...d.rede.mensal.filter((x) => x.mes < h.mes).map((x) => ({ mes: x.mes, valor: x.tpv })),
    { mes: h.mes, valor: h.vendasMes, destaque: true, parcial: ate },
  ];
  return (
    <section className="gl-sec">
      <div className="gl-hello">
        <div>
          <h2 className="gl-h1">Cappta hoje</h2>
          <div className="gl-h1-sub">{nomeMes} em andamento · {h.fonte} · números de {dataBR(h.capturadoEm)}</div>
        </div>
      </div>

      <div className="gl-row">
        <Kpi cor="green" icone="dollar" rotulo="Vendas hoje">
          <div className="gl-kpi-val"><span className="gl-unit">R$</span>{reais(h.vendasDia)}</div>
          <div className="gl-pill">dia {diaMes(h.capturadoEm)} · em andamento</div>
          <div className="gl-h1-sub">média dos dias fechados: R$ {reais(k.mediaDia)} por dia</div>
        </Kpi>
        <Kpi cor="blue" icone="trend" rotulo={`Vendas em ${nomeMes}`}>
          <div className="gl-kpi-val"><span className="gl-unit">R$</span>{n2(h.vendasMes / 1e6)}<span className="gl-unit">mi</span></div>
          {meta ? (
            <>
              <div className="gl-pill warn"><b>{n1(meta.atingidoPct)}%</b> da meta de R$ {n2(meta.valor / 1e6)} mi</div>
              <div className="gl-meter"><span className="gl-a-w" style={{ ...atraso(2), width: `${Math.min(100, meta.atingidoPct)}%` }} /></div>
              <div className="gl-h1-sub">faltam R$ {reais(meta.falta)} em {n(k.restantes)} dias</div>
            </>
          ) : <div className="gl-h1-sub">{ate}</div>}
        </Kpi>
        <Kpi cor="violet" icone="card" rotulo="Transações aprovadas">
          <div className="gl-kpi-val">{n(h.transacoesAprovadas)}</div>
          <div className="gl-pill">no mês, {ate}</div>
          <div className="gl-h1-sub">ticket médio R$ {n2(k.ticket)}</div>
        </Kpi>
        <Kpi cor="amber" icone="target" rotulo={`Projeção de ${nomeMes}`}>
          <div className="gl-kpi-val"><span className="gl-unit">R$</span>{n2(k.projecao / 1e6)}<span className="gl-unit">mi</span></div>
          {meta && <div className={`gl-pill ${tom(meta.projecaoPct >= 100, true)}`}><b>{n1(meta.projecaoPct)}%</b> da meta no ritmo atual</div>}
          <div className="gl-h1-sub">se os próximos dias seguirem a média de R$ {reais(k.mediaDia)}</div>
        </Kpi>
      </div>

      <div className="gl-grid-main">
        <div className="gl-card gl-glass">
          <div className="gl-ch">
            <div><h3>TPV por mês</h3><p>{mesCurto(meses[0].mes)} a {nomeMes} · {nomeMes} parcial ({ate}) contra a meta</p></div>
            {meta && <span className="gl-pill warn">Meta {nomeMes}: <b>R$ {n2(meta.valor / 1e6)} mi</b></span>}
          </div>
          <BarrasMes meta={meta ? { mes: h.mes, valor: meta.valor } : null} dados={meses} />
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Como os clientes pagam</h3><p>Participação nas vendas de {nomeMes}</p></div></div>
          <BarrasH formato={(v) => `${n1(v)}% · R$ ${reais((v / 100) * h.vendasMes)}`}
            itens={h.produtos.map((x, i) => ({ rotulo: x.rotulo, valor: x.pct, cor: COR_MK[(i + 1) % COR_MK.length] }))} />
        </div>
      </div>

      <div className="gl-grid-3">
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Ritmo para a meta</h3><p>Vendas por dia</p></div>
            {k.ritmoVsAntPct !== null && k.ant && <span className={`gl-pill ${tom(k.ritmoVsAntPct >= 0)}`}><b>{sinal(k.ritmoVsAntPct, n1)}%</b> sobre {mesCurto(k.ant.mes)}</span>}
          </div>
          <BarrasH formato={(v) => `R$ ${reais(v)}`} itens={[
            { rotulo: `Média de ${nomeMes}`, valor: k.mediaDia, cor: '#4ade9a' },
            ...(meta ? [{ rotulo: 'Necessária p/ meta', valor: meta.necessariaDia, cor: '#fbbf4a' }] : []),
            ...(k.mediaAnt !== null && k.ant ? [{ rotulo: `Média de ${mesCurto(k.ant.mes)}`, valor: k.mediaAnt, cor: '#6aa6ff' }] : []),
          ]} />
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Ajustes e chargeback</h3><p>{nomeMes}, {ate}</p></div></div>
          <div className="gl-minis">
            <div className="gl-mini"><div className="l">Ajustes pendentes</div><div className="v gl-warn">R$ {n2(h.ajustesPendentes)}</div></div>
            <div className="gl-mini"><div className="l">Ajustes cobrados</div><div className="v">R$ {n2(h.ajustesCobrados)}</div></div>
            <div className="gl-mini"><div className="l">Chargeback</div><div className="v">R$ {n2(h.chargeback)}</div></div>
            <div className="gl-mini"><div className="l">Dias restantes</div><div className="v">{n(k.restantes)}<small> de {n(k.diasMes)}</small></div></div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Rede Cappta: números reais do painel do intermediador (visão completa), sem margem. */
function TelaRede({ d }: { d: DadosOperacao }) {
  const r = d.rede, k = d.kpiRede, mes = k.mes;
  const nomeMes = mesCurto(mes.mes);
  const totalMod = r.modalidades.reduce((t, x) => t + x.tpv, 0) || 1;
  const mks = r.marketplaces.filter((x) => x.tpv > 0);
  const maxMk = Math.max(1, ...mks.map((x) => x.tpv));
  return (
    <section className="gl-sec">
      <div className="gl-hello">
        <div>
          <h2 className="gl-h1">Rede Cappta</h2>
          <div className="gl-h1-sub">
            Análise do mês fechado de {nomeMes} · Orlog como intermediador (rede + marketplace próprio) · o mês em andamento está em Cappta hoje
          </div>
        </div>
      </div>

      <div className="gl-row">
        <Kpi cor="green" icone="dollar" rotulo={`TPV · ${nomeMes}`}>
          <div className="gl-kpi-row">
            <div>
              <div className="gl-kpi-val"><span className="gl-unit">R$</span>{n2(mes.tpv / 1e6)}<span className="gl-unit">mi</span></div>
              <div className={`gl-pill ${tom(k.varTpvPct >= 0)}`}><b>{sinal(k.varTpvPct, n1)}%</b> sobre {k.ant ? mesCurto(k.ant.mes) : 'o mês anterior'}</div>
            </div>
            <Sparkline valores={r.mensal.map((x) => x.tpv)} cor="#4ade9a" />
          </div>
          <div className="gl-h1-sub">{n(mes.transacoes)} vendas · ticket médio R$ {n2(k.ticketMedio)}</div>
        </Kpi>
        <Kpi cor="violet" icone="store" rotulo="ECs ativos">
          <div className="gl-kpi-row">
            <div>
              <div className="gl-kpi-val">{n(mes.ecsAtivos)}</div>
              <div className={`gl-pill ${tom(k.varEcs >= 0)}`}><b>{sinal(k.varEcs)}</b> no mês</div>
            </div>
            <Sparkline valores={r.mensal.map((x) => x.ecsAtivos)} cor="#b69bff" />
          </div>
          <div className="gl-h1-sub">{n(mes.novos)} novos · {n(mes.reativados)} voltaram · R$ {reais(k.tpvPorEc)} por EC</div>
        </Kpi>
        <Kpi cor="blue" icone="card" rotulo="Vendas aprovadas">
          <div className="gl-kpi-val">{n1(k.aprovacaoPct)}<span className="gl-unit">%</span></div>
          <div className={`gl-pill ${tom(k.aprovacaoAntPct === null || k.aprovacaoPct >= k.aprovacaoAntPct, true)}`}>
            {k.aprovacaoAntPct !== null && k.ant ? <>{mesCurto(k.ant.mes)}: <b>{n1(k.aprovacaoAntPct)}%</b></> : 'aprovadas ÷ tentativas'}
          </div>
          <div className="gl-h1-sub">{n(mes.recusadas)} tentativas recusadas no mês</div>
        </Kpi>
        <Kpi cor="rose" icone="trend" rotulo="Churn de ECs">
          <div className="gl-kpi-val">{n1(k.churnPct)}<span className="gl-unit">%</span></div>
          <div className={`gl-pill ${tom(k.churnAntPct === null || k.churnPct <= k.churnAntPct, true)}`}>
            {k.churnAntPct !== null && k.ant ? <>{mesCurto(k.ant.mes)}: <b>{n1(k.churnAntPct)}%</b></> : 'pararam de vender'}
          </div>
          <div className="gl-h1-sub">{n(mes.churn)} ECs pararam · R$ {reais(mes.tpvPerdidoChurn)} de TPV perdido</div>
        </Kpi>
      </div>

      <div className="gl-grid-main">
        <div className="gl-card gl-glass">
          <div className="gl-ch">
            <div><h3>TPV por mês</h3><p>Vendas aprovadas na rede · {mesCurto(r.mensal[0].mes)} a {nomeMes} · meses fechados</p></div>
          </div>
          <BarrasMes dados={r.mensal.map((x) => ({ mes: x.mes, valor: x.tpv, destaque: x.mes === mes.mes }))} />
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Marketplaces</h3><p>TPV em {nomeMes} e variação sobre o mês anterior</p></div><span className="gl-pill"><b>{n(mks.length)}</b> com vendas</span></div>
          <div className="gl-rd-mk">
            {mks.slice(0, 8).map((x, i) => {
              const v = varPct(x.tpv, x.tpvAnt);
              return (
                <div className="gl-rd-mkl" key={x.nome} style={atraso(i)}>
                  <span className="gl-rd-nome">{x.proprio ? 'Orlog (próprio)' : x.nome}</span>
                  <span className="gl-btrack"><span className="gl-a-w" style={{ ...atraso(i), width: `${(x.tpv / maxMk) * 100}%`, background: COR_MK[i % COR_MK.length] }} /></span>
                  <b>R$ {reais(x.tpv)}</b>
                  <span className={v === null ? 'gl-rd-v' : v >= 0 ? 'gl-rd-v gl-ok' : 'gl-rd-v gl-bad'}>{v === null ? 'novo' : `${v >= 0 ? '▲' : '▼'} ${n1(Math.abs(v))}%`}</span>
                  <span className="gl-rd-ecs">{n(x.ecsAtivos)} ECs</span>
                </div>
              );
            })}
            {mks.length > 8 && <div className="gl-rd-mais">+ {mks.length - 8} marketplaces · R$ {reais(mks.slice(8).reduce((t, x) => t + x.tpv, 0))}</div>}
          </div>
        </div>
      </div>

      <div className="gl-grid-3">
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Como os clientes pagam</h3><p>Participação no TPV de {nomeMes}</p></div></div>
          <BarrasH formato={(v) => `${n(Math.round((v / totalMod) * 100))}%`} itens={r.modalidades.map((x, i) => ({ rotulo: x.rotulo, valor: x.tpv, cor: COR_MK[(i + 1) % COR_MK.length] }))} />
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Maiores estabelecimentos</h3><p>TPV em {nomeMes}</p></div></div>
          <div className="gl-rd-ecl">
            {r.maioresEcs.slice(0, 5).map((e, i) => {
              const v = varPct(e.tpv, e.tpvAnt);
              return (
                <div key={e.nome} style={atraso(i)}>
                  <span className="gl-rd-pos">{i + 1}</span>
                  <span className="gl-rd-ecn"><b>{e.nome}</b><small>{e.marketplace}</small></span>
                  <span className="gl-rd-ecv"><b>R$ {reais(e.tpv)}</b>{v !== null && <small className={v >= 0 ? 'gl-ok' : 'gl-bad'}>{v >= 0 ? '▲' : '▼'} {n1(Math.abs(v))}%</small>}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-ch"><div><h3>Maquininhas e saldo</h3><p>{nomeMes}</p></div></div>
          <div className="gl-minis">
            <div className="gl-mini"><div className="l">Maquininhas com venda</div><div className="v">{n(mes.maquininhasComVenda)}</div></div>
            <div className="gl-mini"><div className="l">Associadas e paradas</div><div className="v gl-warn">{n(r.terminais.parados)}<small> de {n(r.terminais.associados)}</small></div></div>
            <div className="gl-mini"><div className="l">ECs usando split</div><div className="v">{n(mes.split)}<small> · {n(k.splitPct)}%</small></div></div>
            <div className="gl-mini"><div className="l">ECs com acúmulo</div><div className="v">{n(mes.acumulo)}<small> · {n(k.acumuloPct)}%</small></div></div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TelaMapa({ d, filtro, mudar }: { d: DadosOperacao; filtro: FiltroMapa; mudar: (f: FiltroMapa) => void }) {
  return (
    <section className="gl-sec">
      <div className="gl-hello">
        <div>
          <h2 className="gl-h1">Mapa da rede</h2>
          <div className="gl-h1-sub">Rede Cappta por estado e cidade · {mesCurto(d.rede.mesReferencia)} · escolha o indicador e o marketplace ao lado</div>
        </div>
      </div>
      <MapaRede rede={d.rede} filtro={filtro} mudar={mudar} />
    </section>
  );
}

function TelaSuporte({ d }: { d: DadosOperacao }) {
  const s = d.suporte;
  const aguardandoSuporte = s.pagamentos.reduce((t, p) => t + p.suporteLanca.aguardandoLancamento + p.clienteLanca.aguardandoSuporte, 0);
  const aguardandoCliente = s.pagamentos.reduce((t, p) => t + p.suporteLanca.aguardandoCliente, 0);
  const pagasHoje = s.pagamentos.reduce((t, p) => t + p.suporteLanca.pagas + p.clienteLanca.pagas, 0);
  const valorHoje = s.pagamentos.reduce((t, p) => t + p.valorPagoHoje, 0);
  const emAtendimento = s.maquininhas.reduce((t, m) => t + m.atendimento.emAtendimento, 0);
  const volume = (a: AtendenteSuporte) => a.pagamentos + a.aprovacoes + a.resolvidos;
  const totalTime = s.equipe.reduce((t, a) => t + volume(a), 0);
  const maiorVolume = Math.max(1, ...s.equipe.map(volume));
  return (
    <section className="gl-sec">
      <div className="gl-hello"><div><h2 className="gl-h1">Suporte</h2><div className="gl-h1-sub">Pagamentos e aprovações (Verum Capital e Repacta) e atendimento às maquininhas (Verum Pay e Whitelabel) · hoje</div></div></div>
      <div className="gl-sp-team">
        {s.equipe.map((a, i) => <CartaoAtendente key={a.nome} a={a} i={i} maior={maiorVolume} />)}
        <div className="gl-card gl-glass gl-sp-tot" style={atraso(3)}>
          <div className="gl-sp-tot-t">Equipe hoje</div>
          <div className="gl-sp-tot-g">
            <div><b>{n(totalTime)}</b><span>atendimentos</span></div>
            <div><b className="gl-ok">{n(pagasHoje)}</b><span>pagamentos concluídos · R$ {reais(valorHoje)}</span></div>
            <div><b className="gl-warn">{n(aguardandoSuporte)}</b><span>aguardando o suporte lançar ou aprovar</span></div>
            <div><b>{n(aguardandoCliente)}</b><span>aguardando o cliente confirmar</span></div>
            <div><b>{n(emAtendimento)}</b><span>estabelecimentos em atendimento</span></div>
          </div>
        </div>
      </div>
      <div className="gl-sp-grid">
        {s.pagamentos.map((p, i) => <PainelPagamentos key={p.produto} p={p} i={i} />)}
        {s.maquininhas.map((m, i) => <PainelMaquininha key={m.produto} m={m} i={i + 2} />)}
      </div>
    </section>
  );
}

const COR_SITUACAO: Record<AtendenteSuporte['situacao'], string> = { 'Em atendimento': '#4ade9a', 'Disponível': '#8fc0ff', 'Em pausa': '#fbbf4a', Ausente: 'rgba(255,255,255,.4)' };
const COR_AVATAR = ['linear-gradient(135deg,#f7a072,#e2557a)', 'linear-gradient(135deg,#6aa6ff,#7c5cff)', 'linear-gradient(135deg,#4ade9a,#1fa8a0)'];

function CartaoAtendente({ a, i, maior }: { a: AtendenteSuporte; i: number; maior: number }) {
  const total = a.pagamentos + a.aprovacoes + a.resolvidos;
  return (
    <div className="gl-card gl-glass gl-sp-ag" style={atraso(i)}>
      <div className="gl-sp-ag-top">
        <span className="gl-sp-av" style={{ background: COR_AVATAR[i % COR_AVATAR.length] }}>{a.nome.slice(0, 2).toUpperCase()}</span>
        <div><b>{a.nome}</b><span style={{ color: COR_SITUACAO[a.situacao] }}><i style={{ background: COR_SITUACAO[a.situacao] }} />{a.situacao}</span></div>
        <div className="gl-sp-ag-big"><b>{n(total)}</b><span>atendimentos hoje</span></div>
      </div>
      <div className="gl-sp-bar" title="Composição dos atendimentos" style={{ width: `${(total / maior) * 100}%` }}>
        <span className="c-pag" style={{ width: `${(a.pagamentos / total) * 100}%` }} />
        <span className="c-apr" style={{ width: `${(a.aprovacoes / total) * 100}%` }} />
        <span className="c-res" style={{ width: `${(a.resolvidos / total) * 100}%` }} />
      </div>
      <div className="gl-sp-ag-g">
        <div className="c-pag"><i /><b>{n(a.pagamentos)}</b><span>pagamentos</span></div>
        <div className="c-apr"><i /><b>{n(a.aprovacoes)}</b><span>aprovações</span></div>
        <div className="c-res"><i /><b>{n(a.resolvidos)}</b><span>maquininhas</span></div>
        <div><b className={a.emAberto > 12 ? 'gl-warn' : ''}>{n(a.emAberto)}</b><span>em aberto</span></div>
        <div><b className={a.primeiraRespostaMin > 8 ? 'gl-warn' : 'gl-ok'}>{n(a.primeiraRespostaMin)} min</b><span>1ª resposta</span></div>
      </div>
    </div>
  );
}

function Etapa({ v, rotulo, tom }: { v: number; rotulo: string; tom?: 'warn' | 'ok' | 'info' }) {
  return <div className={`gl-sp-step ${tom ? `is-${tom}` : ''}`}><b>{n(v)}</b><span>{rotulo}</span></div>;
}

function PainelPagamentos({ p, i }: { p: SuportePagamentos; i: number }) {
  const total = p.boletos + p.pix;
  return (
    <div className="gl-card gl-glass gl-sp-card" style={atraso(i)}>
      <div className="gl-ch">
        <div><h3>{p.produto}</h3><p>Solicitações de pagamento pelo grupo de WhatsApp</p></div>
        <span className="gl-sp-chip">{p.clientes === null ? 'clientes: a informar' : <><b>{n(p.clientes)}</b> clientes</>}</span>
      </div>
      <div className="gl-sp-flow">
        <div className="gl-sp-mode">Suporte lança</div>
        <Etapa v={p.suporteLanca.recebidas} rotulo="pedidos no grupo" tom="info" />
        <Etapa v={p.suporteLanca.aguardandoLancamento} rotulo="aguardando lançamento" tom="warn" />
        <Etapa v={p.suporteLanca.aguardandoCliente} rotulo="aguardando o cliente confirmar" />
        <Etapa v={p.suporteLanca.pagas} rotulo="pagos com comprovante" tom="ok" />
        <div className="gl-sp-mode">Cliente lança</div>
        <Etapa v={p.clienteLanca.lancadas} rotulo="lançados pelo cliente" tom="info" />
        <Etapa v={p.clienteLanca.aguardandoSuporte} rotulo="aguardando aprovação do suporte" tom="warn" />
        <div className="gl-sp-skip" aria-hidden="true">sem confirmação</div>
        <Etapa v={p.clienteLanca.pagas} rotulo="aprovados e pagos" tom="ok" />
      </div>
      <div className="gl-sp-foot">
        <div className="gl-sp-split">
          <div className="gl-sp-bar"><span className="c-boleto" style={{ width: `${(p.boletos / total) * 100}%` }} /><span className="c-pix" style={{ width: `${(p.pix / total) * 100}%` }} /></div>
          <div className="gl-sp-leg"><span className="c-boleto"><i />Boleto <b>{n(p.boletos)}</b></span><span className="c-pix"><i />Pix <b>{n(p.pix)}</b></span></div>
        </div>
        <div className="gl-sp-stat"><span>Pago hoje</span><b>R$ {reais(p.valorPagoHoje)}</b></div>
        <div className="gl-sp-stat"><span>Pedido → comprovante</span><b>{duracao(p.tempoMedioMin)}</b></div>
        <div className="gl-sp-stat"><span>Mais antigo parado</span><b className={p.maisAntigaMin >= 60 ? 'gl-bad' : 'gl-warn'}>{duracao(p.maisAntigaMin)}</b></div>
      </div>
    </div>
  );
}

function PainelMaquininha({ m, i }: { m: SuporteMaquininha; i: number }) {
  const t = m.transacoesHoje, total = t.credito + t.debito + t.pix;
  const a = m.atendimento;
  return (
    <div className="gl-card gl-glass gl-sp-card" style={atraso(i)}>
      <div className="gl-ch">
        <div><h3>{m.produto}</h3><p>{m.parceiros ? 'Solução de maquininha com a marca de empresas parceiras' : 'Conta com maquininha para estabelecimentos'}</p></div>
        <div className="gl-sp-chips">
          {m.parceiros !== undefined && <span className="gl-sp-chip"><b>{n(m.parceiros)}</b> parceiros</span>}
          <span className="gl-sp-chip"><b>{n(m.clientes)}</b> estabelecimentos</span>
          <span className="gl-sp-chip"><b>{n(m.maquininhas)}</b> maquininhas</span>
        </div>
      </div>
      <div className="gl-sp-maq">
        <div>
          <div className="gl-sp-tpv"><span className="gl-unit">R$</span>{reais(m.tpvHoje)}<small>transacionados hoje · R$ {reais(m.tpvMes)} no mês</small></div>
          <div className="gl-sp-split">
            <div className="gl-sp-bar"><span className="c-cred" style={{ width: `${(t.credito / total) * 100}%` }} /><span className="c-deb" style={{ width: `${(t.debito / total) * 100}%` }} /><span className="c-pix" style={{ width: `${(t.pix / total) * 100}%` }} /></div>
            <div className="gl-sp-leg"><span className="c-cred"><i />Crédito <b>{n(t.credito)}</b></span><span className="c-deb"><i />Débito <b>{n(t.debito)}</b></span><span className="c-pix"><i />Pix <b>{n(t.pix)}</b></span></div>
          </div>
          {m.topParceiros ? (
            <ul className="gl-sp-list">
              {m.topParceiros.map((tp) => <li key={tp.nome}><span>{tp.nome} <em>{n(tp.clientes)} ECs</em></span><b>R$ {reais(tp.tpvMes)}</b></li>)}
            </ul>
          ) : (
            <div className="gl-sp-stat gl-sp-ticket"><span>Ticket médio hoje</span><b>R$ {n2(m.tpvHoje / total)}</b></div>
          )}
        </div>
        <div>
          <div className="gl-sp-att">
            <div><b className="gl-warn">{n(a.emAtendimento)}</b><span>em atendimento</span></div>
            <div><b>{n(a.aguardandoCliente)}</b><span>aguardando {m.parceiros ? 'o parceiro' : 'o estabelecimento'}</span></div>
            <div><b className="gl-ok">{n(a.resolvidosHoje)}</b><span>resolvidos hoje</span></div>
            <div><b>{n(a.primeiraRespostaMin)} min</b><span>1ª resposta</span></div>
          </div>
          <ul className="gl-sp-list gl-sp-mot">
            {m.motivos.map((x) => <li key={x.motivo}><span>{x.motivo}</span><b>{n(x.qtd)}</b></li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

const ORDEM_STATUS: Record<string, number> = { Atrasado: 0, 'Atenção': 1, 'Em andamento': 2, 'No prazo': 3 };
const TINT_STATUS: Record<string, string> = { Atrasado: 't-bad', 'Atenção': 't-warn', 'Em andamento': 't-info', 'No prazo': 't-ok' };

export const slugProjeto = (nome: string) => nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const faltam = (dias: number) => (dias > 1 ? `faltam ${dias} dias` : dias === 1 ? 'falta 1 dia' : dias === 0 ? 'hoje' : `${-dias} ${dias === -1 ? 'dia' : 'dias'} atrás`);

/** Botões para escolher o projeto: "Todos" + um por projeto. */
function SeletorProjetos({ projetos, aberto, abrir }: { projetos: Projeto[]; aberto: string | null; abrir: (p: string | null) => void }) {
  return (
    <nav className="gl-psel gl-glass" aria-label="Escolher projeto">
      <button className={aberto === null ? 'is-on' : ''} aria-pressed={aberto === null} onClick={() => abrir(null)}>Todos</button>
      {projetos.map((p) => (
        <button key={p.projeto} className={aberto === p.projeto ? 'is-on' : ''} aria-pressed={aberto === p.projeto} onClick={() => abrir(p.projeto)}>
          <i style={{ background: COR_STATUS[p.status] }} />{p.projeto}
        </button>
      ))}
    </nav>
  );
}

function TelaProjetos({ d, aberto, abrir }: { d: DadosOperacao; aberto: string | null; abrir: (p: string | null) => void }) {
  const p = d.kpiProjetos;
  const projetos = [...d.projetos].sort((a, b) => (ORDEM_STATUS[a.status] ?? 9) - (ORDEM_STATUS[b.status] ?? 9));
  const sel = projetos.find((x) => x.projeto === aberto);

  // Esc (ou o botão Voltar do controle) volta para a lista de projetos.
  useEffect(() => {
    if (!sel) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'GoBack') { e.preventDefault(); abrir(null); } };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [sel, abrir]);

  if (sel) return <DetalheProjeto key={sel.projeto} pr={sel} d={d} seletor={<SeletorProjetos projetos={projetos} aberto={aberto} abrir={abrir} />} />;

  return (
    <section className="gl-sec">
      <div className="gl-hello"><div><h2 className="gl-h1">Projetos de desenvolvimento</h2>
        <div className="gl-h1-sub"><b>{n(p.total)}</b> em andamento · <b className="gl-warn">{n(p.emAtencao)}</b> pedem atenção · <b className="gl-bad">{n(p.pendenciasVencidas)}</b> {p.pendenciasVencidas === 1 ? 'pendência vencida' : 'pendências vencidas'} · atualizado em {dataBR(d.projetosAtualizadosEm)}</div></div>
        <SeletorProjetos projetos={projetos} aberto={null} abrir={abrir} />
      </div>
      <div className="gl-projects">
        {projetos.map((pr, i) => {
          const pct = pr.etapasTotal ? Math.round((pr.etapasConcluidas / pr.etapasTotal) * 100) : 0;
          const dias = diasEntre(d.hojeReal, pr.proximoMarco.data);
          const pend = prazoPendencia(pr.pendencia.prazo, d.hojeReal);
          return (
            <button type="button" key={pr.projeto} className={`gl-proj gl-proj-btn ${TINT_STATUS[pr.status] ?? 't-info'}`} style={atraso(i)} onClick={() => abrir(pr.projeto)} aria-label={`Abrir o projeto ${pr.projeto}`}>
              <div className="gl-proj-top">
                <div><div className="gl-proj-name">{pr.projeto}</div><div className="gl-proj-desc">{pr.descricao}</div></div>
                <span className="gl-proj-st">{pr.status}</span>
              </div>
              <div className="gl-proj-stline">{pr.statusDetalhe}</div>
              <div className="gl-proj-pct">{n(pr.etapasConcluidas)}<span className="gl-unit">de {n(pr.etapasTotal)} {pr.rotuloEtapas} concluídas</span></div>
              <div className="gl-meter"><span className="gl-a-w" style={{ ...atraso(i + 3), width: `${Math.max(pct, 2)}%` }} /></div>
              <div className="gl-proj-meta">
                <div>Agora<b>{pr.etapaAtual}</b></div>
                <div>Próximo marco<b>{pr.proximoMarco.nome}</b><div>{diaMes(pr.proximoMarco.data)} · {faltam(dias)}</div></div>
                <div>{pr.entregaFinal.rotulo}<b>{pr.entregaFinal.texto}</b></div>
                <div>Risco principal<b>{pr.riscoPrincipal}</b></div>
              </div>
              <div className="gl-proj-pend">
                ⏳ Aguarda <b>{pr.pendencia.comQuem}</b>: {pr.pendencia.texto}
                <span className={`gl-proj-prazo gl-${pend.tom}`}>{pend.texto}</span>
              </div>
              <div className="gl-proj-foot">
                <span className="gl-proj-dest">{pr.destaque}</span>
                <span className="gl-proj-ver">Ver projeto ›</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

const ORDEM_ESCOPO: StatusEscopo[] = ['Entregue', 'Em andamento', 'Em aberto', 'A fazer'];
const CLASSE_ESCOPO: Record<StatusEscopo, string> = { Entregue: 'e-ok', 'Em andamento': 'e-warn', 'Em aberto': 'e-bad', 'A fazer': 'e-todo' };

/** Resumo de um projeto: números principais, etapas, escopo, riscos e o que ficou de fora. */
function DetalheProjeto({ pr, d, seletor }: { pr: Projeto; d: DadosOperacao; seletor: React.ReactNode }) {
  const pct = pr.etapasTotal ? Math.round((pr.etapasConcluidas / pr.etapasTotal) * 100) : 0;
  const dias = diasEntre(d.hojeReal, pr.proximoMarco.data);
  const pend = prazoPendencia(pr.pendencia.prazo, d.hojeReal);
  const cor = COR_STATUS[pr.status];
  const itens = pr.escopo ?? [];
  const conta = (s: StatusEscopo) => itens.filter((x) => x.status === s).length;
  return (
    <section className="gl-sec gl-pd">
      <div className="gl-hello">
        <div>
          <h2 className="gl-h1">{pr.projeto} <span className="gl-pd-st" style={{ color: cor, borderColor: cor }}>{pr.status}</span></h2>
          <div className="gl-h1-sub">{pr.descricao} · {pr.cliente} · registros até {dataBR(pr.registrosAte)}</div>
        </div>
        {seletor}
      </div>

      <div className="gl-row">
        <div className="gl-card gl-glass">
          <div className="gl-pd-l">Andamento</div>
          <div className="gl-kpi-val">{n(pr.etapasConcluidas)}<span className="gl-unit">de {n(pr.etapasTotal)} {pr.rotuloEtapas}</span></div>
          <div className="gl-meter"><span className="gl-a-w" style={{ ...atraso(3), width: `${Math.max(pct, 2)}%` }} /></div>
          <div className="gl-pd-v" style={{ color: cor }}>{pr.statusDetalhe}</div>
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-pd-l">Próximo marco</div>
          <div className="gl-pd-big">{pr.proximoMarco.nome}</div>
          <div className="gl-pd-v">{diaMes(pr.proximoMarco.data)} · {faltam(dias)}</div>
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-pd-l">{pr.entregaFinal.rotulo}</div>
          <div className="gl-pd-big">{pr.entregaFinal.texto}</div>
          <div className="gl-pd-v">Agora: {pr.etapaAtual}</div>
        </div>
        <div className="gl-card gl-glass">
          <div className="gl-pd-l">Aguarda {pr.pendencia.comQuem}</div>
          <div className="gl-pd-big gl-pd-txt">{pr.pendencia.texto}</div>
          <span className={`gl-proj-prazo gl-${pend.tom}`}>{pend.texto}</span>
        </div>
      </div>

      {!!pr.etapas?.length && (
        <div className="gl-card gl-glass gl-pd-etapas">
          {pr.etapas.map((e, i) => (
            <div key={e.nome} className={`gl-pd-etapa ${CLASSE_ESCOPO[e.status]}`} style={atraso(i)}>
              <span className="gl-pd-dot">{e.status === 'Entregue' ? '✓' : i + 1}</span>
              <div><b>{e.nome}</b><span>{e.status} · {e.quando}</span></div>
            </div>
          ))}
        </div>
      )}

      <div className="gl-pd-grid">
        <div className="gl-card gl-glass gl-pd-esc">
          <div className="gl-ch">
            <div><h3>Escopo atual</h3><p>{pr.escopoVigente ?? 'Itens acompanhados pela equipe'}</p></div>
            {!!itens.length && <span className="gl-pd-cnt"><b>{n(conta('Entregue'))}</b> de {n(itens.length)} entregues</span>}
          </div>
          {itens.length ? (
            <>
              <div className="gl-esc-bar" aria-hidden="true">{itens.map((x, i) => <span key={i} className={CLASSE_ESCOPO[x.status]} />)}</div>
              <div className="gl-esc-leg">{ORDEM_ESCOPO.filter((s) => conta(s)).map((s) => <span key={s} className={CLASSE_ESCOPO[s]}><i />{s} <b>{n(conta(s))}</b></span>)}</div>
              <ul className="gl-esc-list">
                {itens.map((x) => (
                  <li key={x.item} className={CLASSE_ESCOPO[x.status]}>
                    <i />
                    <div><b>{x.item}</b><span>{x.descricao}</span></div>
                    <em>{x.quando}</em>
                  </li>
                ))}
              </ul>
            </>
          ) : <p className="gl-pd-vazio">A página da equipe ainda não lista os itens do escopo deste projeto.</p>}
        </div>
        <div className="gl-pd-side">
          <div className="gl-card gl-glass">
            <div className="gl-pd-l">Risco principal</div>
            <div className="gl-pd-txt">{pr.riscoPrincipal}</div>
            {pr.destaque && <><div className="gl-pd-l gl-pd-gap">Destaque</div><div className="gl-pd-txt gl-warn">{pr.destaque}</div></>}
            {pr.sugestaoDiretoria && <><div className="gl-pd-l gl-pd-gap">Sugestão à diretoria</div><div className="gl-pd-txt gl-pd-sug">{pr.sugestaoDiretoria}</div></>}
          </div>
          {!!pr.foraEscopo?.length && (
            <div className="gl-card gl-glass">
              <div className="gl-pd-l">Fora do escopo por ora</div>
              <ul className="gl-pd-fora">{pr.foraEscopo.map((f) => <li key={f.item}>{f.item}<span>{f.quando}</span></li>)}</ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Alertas({ alertas }: { alertas: DadosOperacao['alertas'] }) {
  const cor = (nivel: string) => (nivel === 'alto' ? '#ff6b81' : '#fbbf4a');
  const item = (a: (typeof alertas)[number], i: number, copia: boolean) => (
    <span className="gl-alert" key={`${copia ? 'c' : 'a'}${i}`} aria-hidden={copia || undefined}>
      <i style={{ background: cor(a.nivel), boxShadow: `0 0 8px ${cor(a.nivel)}` }} />
      {a.texto}
    </span>
  );
  return (
    <footer className="gl-foot gl-glass">
      <span className="gl-foot-tag"><Icone nome="bell" />ALERTAS</span>
      <div className="gl-foot-track">
        {alertas.length ? (
          <div className="gl-alerts is-moving">{alertas.map((a, i) => item(a, i, false))}{alertas.map((a, i) => item(a, i, true))}</div>
        ) : (
          <div className="gl-alerts">Nenhum alerta no momento ✓</div>
        )}
      </div>
    </footer>
  );
}
