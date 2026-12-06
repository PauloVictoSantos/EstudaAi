'use client';
// Tokens e variants de movimento da biblioteca visual. Regras: só transform e opacity; loops apenas quando visíveis
// e com a aba ativa; com movimento reduzido (sistema, preferência do app ou interruptor da página /dev/components)
// não há loops, shake, confete nem flicker: só a troca de estado (cor, ícone, texto).
import { createContext, createElement, useContext, useEffect, useState, type ReactNode, type RefObject } from 'react';
import { useInView, useReducedMotion, type Transition, type Variants } from 'motion/react';

export const dur = { micro: 0.12, fast: 0.2, base: 0.32, slow: 0.5, reward: 0.9 } as const;
export const ease = { standard: [0.2, 0, 0, 1], out: [0, 0, 0.2, 1], in: [0.4, 0, 1, 1] } as const;
export const spring = {
  soft: { type: 'spring', stiffness: 260, damping: 20 },
  pop: { type: 'spring', stiffness: 420, damping: 14 },
  bounce: { type: 'spring', stiffness: 500, damping: 10 },
} as const satisfies Record<string, Transition>;

/** Entrada com salto: 0.8 → 1.1 → 1. */
export const pop: Variants = {
  hidden: { scale: 0.8, opacity: 0 },
  show: { scale: [0.8, 1.1, 1], opacity: 1, transition: { duration: dur.base, ease: ease.out } },
};
/** Erro: ±6 px, 3 ciclos em 0,4 s. */
export const shake: Variants = {
  rest: { x: 0 },
  shake: { x: [0, -6, 6, -6, 6, -6, 6, 0], transition: { duration: 0.4, ease: 'linear' } },
};
/** Anel que se expande e some (nó atual da trilha, borda de missão pronta). */
export const pulseRing: Variants = {
  rest: { scale: 1, opacity: 0 },
  pulse: { scale: [1, 1.25], opacity: [0.6, 0], transition: { duration: 1.8, repeat: Infinity, ease: ease.out } },
};
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: dur.base, ease: ease.standard } },
};
export const staggerContainer: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
/** Check desenhado: pathLength 0 → 1 em 0,4 s. */
export const drawCheck: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { duration: 0.4, ease: ease.out } },
};
/** Número subindo ao trocar (use com key = valor). */
export const countUp: Variants = {
  hidden: { y: 8, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: dur.fast, ease: ease.out } },
};
/** Faixa de brilho varrendo (translateX), a cada 4 s. */
export const shine: Variants = {
  rest: { x: -80, opacity: 0 },
  shine: { x: [-80, 80], opacity: [0, 0.8, 0], transition: { duration: 0.8, repeat: Infinity, repeatDelay: 3.2, ease: ease.standard } },
};
export const float: Variants = {
  rest: { y: 0 },
  float: { y: [0, -4, 0], transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } },
};
/** Balanço ±4° a cada 3 s (baú pronto para coletar). */
export const wiggle: Variants = {
  rest: { rotate: 0 },
  wiggle: { rotate: [0, -4, 4, -4, 4, 0], transition: { duration: 0.6, repeat: Infinity, repeatDelay: 2.4 } },
};

export const variants = { pop, shake, pulseRing, fadeUp, staggerContainer, drawCheck, countUp, shine, float, wiggle };

/** Força movimento reduzido numa subárvore (interruptor da página /dev/components). */
const ForcarReduzido = createContext(false);
export function MotionSafeProvider({ reduzir, children }: { reduzir: boolean; children: ReactNode }) {
  return createElement(ForcarReduzido.Provider, { value: reduzir }, children);
}

function prefApp(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.movimento === 'reduzido';
}

/**
 * Movimento seguro: `reduzido` junta o prefers-reduced-motion do sistema, a opção "Reduzir animações" do app e o
 * contexto acima. `loop`, `shake` e `particulas` dizem o que pode tocar.
 */
export function useMotionSafe() {
  const sistema = useReducedMotion();
  const forcado = useContext(ForcarReduzido);
  const [app, setApp] = useState(false);
  useEffect(() => { setApp(prefApp()); }, []);
  const reduzido = !!sistema || forcado || app;
  return { reduzido, loop: !reduzido, shake: !reduzido, particulas: !reduzido, flicker: !reduzido };
}

/** A aba está visível? (loops pausam com a aba oculta) */
export function useAbaVisivel() {
  const [v, setV] = useState(true);
  useEffect(() => {
    const f = () => setV(document.visibilityState !== 'hidden');
    f(); document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);
  return v;
}

/** Loop pode tocar: elemento na tela, aba visível e movimento permitido. */
export function useLoop(ref: RefObject<Element | null>) {
  const visto = useInView(ref, { amount: 0.1 });
  const aba = useAbaVisivel();
  const { loop } = useMotionSafe();
  return loop && visto && aba;
}
