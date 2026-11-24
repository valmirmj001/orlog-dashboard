'use client';
import { useEffect, useRef, useState } from 'react';

/** Mede largura e altura de um elemento e acompanha mudanças de tamanho. */
export function useLargura<T extends HTMLElement>(inicial = 600) {
  const ref = useRef<T>(null);
  const [tam, setTam] = useState({ w: inicial, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setTam({ w: el.clientWidth || inicial, h: el.clientHeight });
    const ro = new ResizeObserver(([e]) => setTam({ w: Math.max(200, e.contentRect.width), h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [inicial]);
  return [ref, tam.w, tam.h] as const;
}
