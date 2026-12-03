'use client';
// Feedback de jogo global (seção 5.11): toasts de conquista e missão, modal de subida de nível (confete só aqui e no chefão).
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Icon } from '@/components/Icon';
import { atualizarStatus } from '@/components/AppShell';
import { Dialog, spring } from '@/components/motion';

export interface Novidades {
  xp: number; cristais: number; subiuNivel: number | null; marco: number | null; recuperada: boolean;
  conquistas: { id: string; nome: string; icone: string; cristais: number }[];
  missoes: { id: string; titulo: string; xp: number; cristais: number }[];
}

/** Chame depois de qualquer resposta do servidor que traga `novidades`. */
export function celebrar(n?: Novidades | null) {
  if (!n) return;
  window.dispatchEvent(new CustomEvent('estudaai:novidades', { detail: n }));
}

let audio: AudioContext | null = null;
export function som(tipo: 'ok' | 'fim') {
  try {
    if (localStorage.getItem('estudaai.som') === '0') return;
    audio ??= new AudioContext();
    // acerto: dois toques curtos · fim de lição: arpejo de dó maior até a oitava, com a última nota longa
    const notas = tipo === 'ok' ? [660, 880] : [523, 659, 784, 1047, 784, 1047];
    const passo = tipo === 'ok' ? 0.09 : 0.12;
    notas.forEach((f, i) => {
      const o = audio!.createOscillator(), g = audio!.createGain(), t = audio!.currentTime + i * passo;
      const dur = tipo === 'fim' && i === notas.length - 1 ? 0.6 : 0.14;
      o.frequency.value = f; o.type = tipo === 'fim' ? 'triangle' : 'sine';
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(audio!.destination); o.start(t); o.stop(t + dur + 0.01);
    });
  } catch { /* sem áudio */ }
  try { if (tipo === 'ok') navigator.vibrate?.(20); } catch { /* sem vibração */ }
}

export function Confete({ n = 28 }: { n?: number }) {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, r = 110 + (i % 4) * 35;
        return (
          <motion.span key={i} initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }} animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r + 40, scale: 1, opacity: 0, rotate: 270 }} transition={{ duration: 1.5, delay: (i % 5) * 0.04, ease: 'easeOut' }}
            style={{ position: 'absolute', left: '50%', top: 60, width: 9, height: 9, borderRadius: i % 3 ? 2 : 9, background: ['var(--mat)', 'var(--por)', 'var(--prog)', 'var(--ing)', 'var(--xp)'][i % 5] }} />
        );
      })}
    </div>
  );
}

export function Celebracoes() {
  const [toasts, setToasts] = useState<{ id: number; icone: string; titulo: string; sub: string; cor: string }[]>([]);
  const [nivel, setNivel] = useState<number | null>(null);
  useEffect(() => {
    let seq = 0;
    const f = (e: Event) => {
      const n = (e as CustomEvent<Novidades>).detail;
      const novos = [
        ...n.conquistas.map(c => ({ id: ++seq, icone: c.icone, titulo: `Conquista: ${c.nome}`, sub: c.cristais ? `+${c.cristais} cristais` : '', cor: 'var(--xp)' })),
        ...n.missoes.map(m => ({ id: ++seq, icone: 'target', titulo: `Missão cumprida: ${m.titulo}`, sub: `+${m.xp} XP · +${m.cristais} cristais`, cor: 'var(--ok-forte)' })),
        ...(n.marco ? [{ id: ++seq, icone: 'flame', titulo: `${n.marco} dias de sequência!`, sub: 'Constância vale mais que intensidade.', cor: 'var(--fogo)' }] : []),
        ...(n.recuperada ? [{ id: ++seq, icone: 'rotate-cw', titulo: 'Sequência recuperada', sub: '3 dias de meta cumprida trouxeram sua sequência de volta.', cor: 'var(--ing)' }] : []),
      ];
      if (novos.length) {
        setToasts(t => [...t, ...novos]);
        novos.forEach(x => setTimeout(() => setToasts(t => t.filter(y => y.id !== x.id)), 4200));
      }
      if (n.subiuNivel) { setNivel(n.subiuNivel); som('fim'); }
      if (n.xp || n.cristais || n.subiuNivel) atualizarStatus();
    };
    addEventListener('estudaai:novidades', f);
    return () => removeEventListener('estudaai:novidades', f);
  }, []);
  return (
    <>
      <div aria-live="polite" style={{ position: 'fixed', top: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 60, display: 'flex', flexDirection: 'column', gap: 8, width: 'min(420px, calc(100% - 32px))', pointerEvents: 'none' }}>
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div key={t.id} layout initial={{ opacity: 0, y: -16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={spring}
              style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 14px', borderRadius: 16, background: 'var(--color-surface)', boxShadow: 'var(--shadow-lg)', border: '1px solid var(--line)' }}>
              <span style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 12, background: t.cor, color: '#fff', flex: 'none' }}><Icon name={t.icone} size={20} /></span>
              <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}><strong style={{ fontSize: 14 }}>{t.titulo}</strong>{t.sub && <span className="text-muted" style={{ fontSize: 12 }}>{t.sub}</span>}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Dialog open={nivel != null} onClose={() => setNivel(null)} labelledBy="nivel-titulo" width={380}>
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', textAlign: 'center' }}>
          <Confete />
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }} style={{ display: 'grid', placeItems: 'center', width: 88, height: 88, borderRadius: '50%', background: 'var(--xp)', color: '#1b1918', font: '700 38px/1 var(--font-heading)' }}>{nivel}</motion.span>
          <h3 id="nivel-titulo" style={{ margin: 0 }}>Nível {nivel}!</h3>
          <p className="text-muted" style={{ margin: 0 }}>+20 cristais. Cada dia de estudo te trouxe até aqui.</p>
          <button className="btn-principal" onClick={() => setNivel(null)} autoFocus>Continuar</button>
        </div>
      </Dialog>
    </>
  );
}
