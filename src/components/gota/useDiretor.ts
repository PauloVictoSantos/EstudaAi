'use client';
import { useCallback, useRef, useState } from 'react';
import { criarContexto, decidir, type Decisao, type Evento } from '@/lib/gota';

const prefMensagens = () => { try { return localStorage.getItem('estudaai.gotaFalas') !== '0'; } catch { return true; } };
const prefReduzido = () => typeof document !== 'undefined'
  && (document.documentElement.dataset.movimento === 'reduzido' || matchMedia('(prefers-reduced-motion: reduce)').matches);

/** Um diretor por tela: recebe eventos do app e devolve a última decisão para a marionete. */
export function useDiretor() {
  const ctx = useRef(criarContexto());
  const [decisao, setDecisao] = useState<Decisao | null>(null);
  const emitir = useCallback((ev: Evento) => {
    ctx.current.prefs = { mensagens: prefMensagens(), reduzido: prefReduzido() };
    const d = decidir(ctx.current, ev);
    if (d) setDecisao(d);
    return d;
  }, []);
  return { decisao, emitir };
}
