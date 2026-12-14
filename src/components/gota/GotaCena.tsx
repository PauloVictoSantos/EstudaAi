'use client';
// Gota autônoma para telas fora da aula (Hoje, Trilha, resultado): dispara os eventos de entrada,
// faz ociosos a cada 6–14 s e reage ao toque (acorda se estiver dormindo).
import { useEffect } from 'react';
import type { Evento } from '@/lib/gota';
import { GotaComFala } from './Gota';
import { useDiretor } from './useDiretor';

export function GotaCena({ eventos, tamanho = 72, lado = 'direita' }: { eventos: Evento[]; tamanho?: number; lado?: 'direita' | 'esquerda' }) {
  const { decisao, emitir } = useDiretor();
  const chave = JSON.stringify(eventos);
  useEffect(() => {
    const ts = eventos.map((ev, i) => setTimeout(() => emitir(ev), 150 + i * 1400));
    return () => ts.forEach(clearTimeout);
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const agenda = () => { t = setTimeout(() => { emitir({ tipo: 'OCIOSO' }); agenda(); }, 6000 + Math.random() * 8000); };
    agenda(); return () => clearTimeout(t);
  }, [emitir]);
  return (
    <button type="button" onClick={() => emitir({ tipo: 'TOQUE' })} aria-label="Gota, a mascote: toque para interagir"
      style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', flex: 'none' }}>
      <GotaComFala decisao={decisao} tamanho={tamanho} lado={lado} />
    </button>
  );
}
