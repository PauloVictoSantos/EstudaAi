'use client';
// "Não entendi" (seção 10.8): painel lateral no desktop, folha inferior no celular. Limite de 10 por dia.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { spring } from '@/components/motion';
import { Markdown } from './Markdown';
import { atualizarUsoIA, ContadorIA } from '@/components/UsoIA';

const MODOS = [
  { v: 'simples', label: 'Mais simples' }, { v: 'exemplo', label: 'Outro exemplo' },
  { v: 'analogia', label: 'Uma analogia do dia a dia' }, { v: 'passos', label: 'Passo a passo' },
] as const;
interface Msg { id: string; pergunta: string; resposta: string; util?: boolean | null }

export function Tutor({ aberto, onFechar, licaoId, exercicioId, enunciado, ingles }: { aberto: boolean; onFechar: () => void; licaoId?: string | null; exercicioId?: string | null; enunciado?: string; ingles?: boolean }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [texto, setTexto] = useState(''), [carregando, setCarregando] = useState(false), [erro, setErro] = useState('');
  const fim = useRef<HTMLDivElement>(null);
  useEffect(() => { fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, carregando]);
  useEffect(() => {
    if (!aberto) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onFechar(); } };
    addEventListener('keydown', k, true); return () => removeEventListener('keydown', k, true);
  }, [aberto, onFechar]);

  const perguntar = async (modo: string, pergunta = '') => {
    setCarregando(true); setErro('');
    try {
      const r = await api<{ id: string; resposta: string }>('/api/trilha/tutor', { method: 'POST', json: { licaoId, exercicioId, enunciado, pergunta, modo } });
      setMsgs(m => [...m, { id: r.id, pergunta: pergunta || MODOS.find(x => x.v === modo)?.label || pergunta, resposta: r.resposta }]);
      setTexto('');
    } catch (e) { setErro((e as Error).message); }
    atualizarUsoIA();
    setCarregando(false);
  };
  const avaliar = async (m: Msg, util: boolean) => {
    setMsgs(ms => ms.map(x => (x.id === m.id ? { ...x, util } : x)));
    if (!util) setCarregando(true);
    try {
      const r = await api<{ nova?: { id: string; resposta: string } }>('/api/trilha/tutor/avaliar', { method: 'POST', json: { id: m.id, util } });
      if (r.nova) setMsgs(ms => [...ms, { id: r.nova!.id, pergunta: 'Tentando explicar de outro jeito…', resposta: r.nova!.resposta }]);
    } catch (e) { setErro((e as Error).message); }
    setCarregando(false);
  };

  return (
    <AnimatePresence>
      {aberto && (
        <motion.div key="fundo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onFechar} style={{ position: 'fixed', inset: 0, zIndex: 40, background: 'rgba(0,0,0,.35)' }}>
          <motion.aside role="dialog" aria-modal="true" aria-labelledby="tutor-titulo" onClick={e => e.stopPropagation()} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={spring}
            className="tutor-painel" style={{ position: 'absolute', display: 'flex', flexDirection: 'column', background: 'var(--color-surface)', boxShadow: 'var(--shadow-lg)' }}>
            <style>{`.tutor-painel{left:0;right:0;bottom:0;max-height:85dvh;border-radius:20px 20px 0 0}@media(min-width:1024px){.tutor-painel{left:auto;top:0;width:420px;max-height:none;border-radius:0}}`}</style>
            <header style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderBottom: '1px solid var(--line)' }}>
              <Icon name="lightbulb" style={{ color: 'var(--xp)' }} /><h5 id="tutor-titulo" style={{ margin: 0, flex: 1 }}>Não entendi</h5>
              <ContadorIA recurso="nao_entendi" />
              <button className="btn btn-ghost btn-icon" onClick={onFechar} aria-label="Fechar"><Icon name="x" /></button>
            </header>
            <div style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {!msgs.length && <p className="text-muted" style={{ margin: 0, fontSize: 14 }}>Escolha um jeito de explicar ou escreva sua dúvida. Eu não dou a resposta do exercício: ajudo você a chegar nela.</p>}
              {msgs.map(m => (
                <div key={m.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span style={{ alignSelf: 'flex-end', maxWidth: '85%', padding: '8px 12px', borderRadius: 14, background: 'var(--color-accent-100)', color: 'var(--color-accent-800)', fontSize: 14 }}>{m.pergunta}</span>
                  <div style={{ padding: '10px 12px', borderRadius: 14, background: 'var(--color-bg)' }}><Markdown ingles={false}>{m.resposta}</Markdown></div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 }} className="text-muted">
                    Ajudou?
                    <button className="btn btn-ghost btn-icon" aria-pressed={m.util === true} aria-label="Ajudou" onClick={() => avaliar(m, true)} disabled={m.util != null} style={{ width: 36, height: 36, color: m.util === true ? 'var(--ok-forte)' : undefined }}><Icon name="thumbs-up" size={16} /></button>
                    <button className="btn btn-ghost btn-icon" aria-pressed={m.util === false} aria-label="Não ajudou" onClick={() => avaliar(m, false)} disabled={m.util != null} style={{ width: 36, height: 36, color: m.util === false ? 'var(--erro)' : undefined }}><Icon name="thumbs-down" size={16} /></button>
                  </div>
                </div>
              ))}
              {carregando && <span className="text-muted" style={{ fontSize: 14, animation: 'pulse 1.2s infinite' }}>Pensando em outra explicação…</span>}
              {erro && <p role="alert" style={{ margin: 0, padding: '8px 12px', borderRadius: 10, background: 'var(--warn-100)', color: 'var(--warn)', fontSize: 14 }}>{erro}</p>}
              <div ref={fim} />
            </div>
            <footer style={{ padding: 12, borderTop: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 8, paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {MODOS.map(m => <button key={m.v} className="chip" onClick={() => perguntar(m.v)} disabled={carregando}>{m.label}</button>)}
              </div>
              <form onSubmit={e => { e.preventDefault(); if (texto.trim()) perguntar('livre', texto.trim()); }} style={{ display: 'flex', gap: 8 }}>
                <input className="input" value={texto} onChange={e => setTexto(e.target.value)} placeholder={ingles ? 'Sua dúvida (pode ser em português)…' : 'Escreva sua dúvida…'} maxLength={1000} aria-label="Sua dúvida" />
                <button className="btn btn-primary btn-icon" disabled={carregando || !texto.trim()} aria-label="Enviar"><Icon name="send" size={16} /></button>
              </form>
            </footer>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
