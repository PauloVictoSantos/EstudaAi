'use client';
// Cards de resultado (fim de lição): faixa de título colorida + borda da mesma cor. XP laranja com raio, Precisão
// verde com alvo, Velocidade azul com relógio. Entrada em cascata (0,08 s) e valor com count-up.
import { useEffect } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { ease, fadeUp, staggerContainer, useMotionSafe } from '@/lib/ui/motion';

export type StatKind = 'xp' | 'accuracy' | 'speed';
const KIND: Record<StatKind, { titulo: string; cor: string; texto: string; icone: React.ReactNode }> = {
  xp: { titulo: 'XP total', cor: C.orange500, texto: C.night, icone: <path d="M13 2L4 14h6l-2 8 10-13h-6l2-7Z" fill="currentColor" /> },
  accuracy: { titulo: 'Precisão', cor: C.success, texto: C.onSuccess, icone: <g fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="1" fill="currentColor" /></g> },
  speed: { titulo: 'Velocidade', cor: C.blue500, texto: C.white, icone: <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="13" r="8.5" /><path d="M12 13V8.5M12 13h3.5M9.5 2.5h5" /></g> },
};

export const formatos = {
  inteiro: (n: number) => String(Math.round(n)),
  pct: (n: number) => `${Math.round(n)}%`,
  tempo: (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`,
};

function Contador({ valor, formato }: { valor: number; formato: (n: number) => string }) {
  const { reduzido } = useMotionSafe();
  const mv = useMotionValue(reduzido ? valor : 0);
  const texto = useTransform(mv, formato);
  useEffect(() => {
    if (reduzido) { mv.set(valor); return; }
    const c = animate(mv, valor, { duration: 0.9, ease: ease.out });
    return c.stop;
  }, [valor, reduzido, mv]);
  return <motion.span>{texto}</motion.span>;
}

export function StatCard({ kind, valor, formato, titulo }: { kind: StatKind; valor: number; formato?: (n: number) => string; titulo?: string }) {
  const k = KIND[kind];
  const f = formato ?? (kind === 'accuracy' ? formatos.pct : kind === 'speed' ? formatos.tempo : formatos.inteiro);
  return (
    <motion.div variants={fadeUp} role="group" aria-label={`${titulo ?? k.titulo}: ${f(valor)}`} className="tw:flex tw:flex-col tw:overflow-hidden tw:rounded-2xl tw:min-w-0 tw:flex-1"
      style={{ border: `3px solid ${k.cor}`, background: C.surface }}>
      <div className="tw:flex tw:items-center tw:justify-center tw:gap-1.5 tw:py-1.5 tw:text-sm tw:font-bold" style={{ background: k.cor, color: k.texto }}>
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>{k.icone}</svg>{titulo ?? k.titulo}
      </div>
      <div className="tw:grid tw:place-items-center tw:py-4 tw:text-3xl tw:font-extrabold tw:tabular-nums tw:text-ink"><Contador valor={valor} formato={f} /></div>
    </motion.div>
  );
}

/** Grade de cards com entrada em cascata. */
export function StatGrid({ children }: { children: React.ReactNode }) {
  const { reduzido } = useMotionSafe();
  return (
    <motion.div variants={staggerContainer} initial={reduzido ? false : 'hidden'} animate="show" className="tw:flex tw:gap-3 tw:w-full">{children}</motion.div>
  );
}
