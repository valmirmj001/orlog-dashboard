'use client';

import { useActionState, useState } from 'react';
import { Icone } from '@/components/Icone';
import type { Papel } from '@/lib/sessao';
import { entrar, type EstadoLogin } from './actions';

export function FormularioLogin({ painelInicial, avisoInicial }: { painelInicial: Papel; avisoInicial?: string }) {
  const [estado, acao, enviando] = useActionState<EstadoLogin, FormData>(entrar, { painel: painelInicial, erro: avisoInicial });
  const [painel, setPainel] = useState<Papel>(estado.painel);
  const erro = estado.erro;

  return (
    <form action={acao} className="lg-card gl-glass" noValidate>
      <div className="lg-brand">
        <div className="gl-logo gl-glass">O</div>
        <div>
          <div className="gl-brand-t">ORLOG</div>
          <div className="gl-brand-s">Centro de Operações</div>
        </div>
      </div>

      <h1 className="lg-h1">Entrar no painel</h1>
      <p className="lg-sub">
        {painel === 'tv' ? 'Use o acesso da TV para exibir a operação no telão da empresa.' : 'Acesso restrito ao CEO, com a visão financeira completa.'}
      </p>

      <fieldset className="lg-seg" style={{ border: 0, margin: '0 0 20px' }}>
        <legend className="gl-sr">Qual painel abrir</legend>
        <label>
          <input type="radio" name="painel" value="tv" checked={painel === 'tv'} onChange={() => setPainel('tv')} />
          <Icone nome="home" /> Painel da TV
        </label>
        <label>
          <input type="radio" name="painel" value="ceo" checked={painel === 'ceo'} onChange={() => setPainel('ceo')} />
          <Icone nome="wallet" /> Painel do CEO
        </label>
      </fieldset>

      {erro && <p className="lg-erro" role="alert">{erro}</p>}

      <label className="lg-field">
        <span>E-mail</span>
        <input name="email" type="email" autoComplete="username" required autoFocus inputMode="email" />
      </label>
      <label className="lg-field">
        <span>Senha</span>
        <input name="senha" type="password" autoComplete="current-password" required />
      </label>

      <button className="lg-btn" type="submit" disabled={enviando}>
        {enviando ? 'Entrando…' : painel === 'tv' ? 'Entrar no painel da TV' : 'Entrar no painel do CEO'}
      </button>

      <p className="lg-dica">
        {painel === 'tv' ? 'Na TV, a sessão fica ativa por 30 dias e é renovada sozinha.' : 'Por segurança, a sessão do CEO expira em 12 horas.'}
      </p>
    </form>
  );
}
