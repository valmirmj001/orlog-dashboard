'use client';
import { useEffect, useState } from 'react';

function saudacaoDe(h: number) {
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

/** Saudação conforme o horário. Só aparece depois de montar no navegador, para não divergir do servidor. */
export function Saudacao({ nome }: { nome: string }) {
  const [texto, setTexto] = useState<string | null>(null);
  useEffect(() => {
    const f = () => setTexto(`${saudacaoDe(new Date().getHours())}, ${nome}`);
    f();
    const t = setInterval(f, 60000);
    return () => clearInterval(t);
  }, [nome]);
  return <>{texto ?? `Olá, ${nome}`}</>;
}

const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function Relogio() {
  const [agora, setAgora] = useState<Date | null>(null);
  useEffect(() => {
    setAgora(new Date());
    const t = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!agora) return <div className="gl-h1-sub" />;
  return (
    <div className="gl-h1-sub" style={{ textAlign: 'right' }}>
      <div style={{ fontSize: 'clamp(22px, 2.2cqw, 42px)', color: 'var(--gl-fg)', fontWeight: 600 }}>
        {agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
      </div>
      <div>{maiuscula(agora.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }))}</div>
    </div>
  );
}
