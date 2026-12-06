'use client';
// Prêmio voando até a carteira. voarRecompensa({ de, tipo, n }) lança até 8 moedas/diamantes do ponto `de` até o
// alvo [data-wallet="<tipo>"] em arco (keyframes x/y), com 60 ms entre um e outro; a cada chegada a <Wallet> faz pop
// e soa feedback 'moedas'. Monte <RewardFlyLayer /> uma vez (a página /dev/components e o AppShell já montam).
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'motion/react';
import { feedback } from '@/lib/feedback';
import { spring, useMotionSafe } from '@/lib/ui/motion';
import { Coin } from '@/components/art/Coin';
import { Diamond } from '@/components/art/Diamond';

export type Premio = 'moeda' | 'diamante';
interface Voo { id: number; tipo: Premio; de: { x: number; y: number }; ate: { x: number; y: number }; n: number }
const EVENTO = 'estudaai:voo', CHEGOU = 'estudaai:carteira';
let seq = 0;

const centro = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** Lança o voo. `de` pode ser um elemento, um DOMRect ou um ponto na tela. */
export function voarRecompensa({ de, tipo = 'diamante', n = 5 }: { de: Element | DOMRect | { x: number; y: number }; tipo?: Premio; n?: number }) {
  if (typeof window === 'undefined') return;
  const origem = de instanceof Element ? centro(de.getBoundingClientRect()) : 'width' in de ? centro(de as DOMRect) : de;
  const alvo = document.querySelector(`[data-wallet="${tipo}"]`);
  const ate = alvo ? centro(alvo.getBoundingClientRect()) : { x: window.innerWidth - 40, y: 28 };
  window.dispatchEvent(new CustomEvent<Voo>(EVENTO, { detail: { id: ++seq, tipo, de: origem, ate, n: Math.max(1, Math.min(8, n)) } }));
}

export function RewardFlyLayer() {
  const [voos, setVoos] = useState<Voo[]>([]);
  const { reduzido } = useMotionSafe();
  useEffect(() => {
    const f = (e: Event) => {
      const v = (e as CustomEvent<Voo>).detail;
      if (reduzido) { for (let i = 0; i < v.n; i++) chegou(v.tipo); return; }
      setVoos(l => [...l, v]);
    };
    window.addEventListener(EVENTO, f);
    return () => window.removeEventListener(EVENTO, f);
  }, [reduzido]);
  return (
    <div aria-hidden style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 60 }}>
      <AnimatePresence>
        {voos.flatMap(v => Array.from({ length: v.n }, (_, i) => {
          const meioX = (v.de.x + v.ate.x) / 2 + (i - v.n / 2) * 14, meioY = Math.min(v.de.y, v.ate.y) - 80 - (i % 3) * 16;
          return (
            <motion.div key={`${v.id}-${i}`} style={{ position: 'absolute', left: -14, top: -14 }}
              initial={{ x: v.de.x, y: v.de.y, scale: 0.6, opacity: 0 }}
              animate={{ x: [v.de.x, meioX, v.ate.x], y: [v.de.y, meioY, v.ate.y], scale: [0.6, 1.1, 0.7], opacity: [0, 1, 1] }}
              transition={{ duration: 0.7, delay: i * 0.06, ease: 'easeInOut' }}
              onAnimationComplete={() => { chegou(v.tipo); if (i === v.n - 1) setVoos(l => l.filter(x => x.id !== v.id)); }}>
              {v.tipo === 'moeda' ? <Coin size={28} title="" /> : <Diamond size={28} title="" />}
            </motion.div>
          );
        }))}
      </AnimatePresence>
    </div>
  );
}

function chegou(tipo: Premio) {
  window.dispatchEvent(new CustomEvent(CHEGOU, { detail: tipo }));
  feedback.trigger('moedas');
}

/** Carteira (alvo do voo): ícone + valor; faz pop a cada chegada. */
export function Wallet({ tipo, valor }: { tipo: Premio; valor: number }) {
  const c = useAnimationControls();
  const { reduzido } = useMotionSafe();
  useEffect(() => {
    const f = (e: Event) => { if ((e as CustomEvent).detail === tipo && !reduzido) c.start({ scale: [1, 1.25, 1], transition: spring.pop }); };
    window.addEventListener(CHEGOU, f);
    return () => window.removeEventListener(CHEGOU, f);
  }, [tipo, c, reduzido]);
  return (
    <motion.span data-wallet={tipo} animate={c} className="tw:inline-flex tw:items-center tw:gap-1 tw:font-bold tw:tabular-nums tw:text-ink"
      aria-label={`${valor} ${tipo === 'moeda' ? 'moedas' : 'diamantes'}`}>
      {tipo === 'moeda' ? <Coin size={22} title="" /> : <Diamond size={22} title="" />}{valor}
    </motion.span>
  );
}
