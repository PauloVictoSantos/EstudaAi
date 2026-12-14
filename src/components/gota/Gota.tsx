'use client';
// Marionete da Gota: só executa a Decisao do diretor (lib/gota.ts). Protótipo em SVG + Motion; a versão final
// troca o corpo e o rosto por gota.riv (Rive) mantendo esta mesma interface.
import { AnimatePresence, motion, useAnimationControls, type TargetAndTransition } from 'motion/react';
import { useEffect, useId, useState } from 'react';
import type { Clipe, Decisao, Humor } from '@/lib/gota';
import { DURACAO } from '@/lib/gota';

/** Keyframes de corpo para cada clipe (y em px, escala, rotação). Toda timeline começa e termina no descanso. */
function corpo(clipe: Clipe, v: number, k: number): TargetAndTransition {
  const d = DURACAO[clipe] / 1000;
  const lado = v % 2 ? -1 : 1;
  const a = (x: number) => x * k;
  switch (clipe) {
    case 'quique': case 'quiqueLeve': return { y: [0, 4, a(-22), 0, 2, 0], scaleX: [1, 1.15, 0.9, 1.12, 1, 1], scaleY: [1, 0.86, 1.1, 0.9, 1, 1], transition: { duration: d } };
    case 'aceno': return { rotate: [0, a(10) * lado, a(-10) * lado, a(6) * lado, 0], transition: { duration: d } };
    case 'piscadela': return { rotate: [0, a(8) * lado, 0], transition: { duration: d } };
    case 'gelatina': case 'gelatinaLeve': return { scaleX: [1, 1.12, 0.92, 1.06, 0.98, 1], scaleY: [1, 0.9, 1.08, 0.95, 1.02, 1], transition: { duration: d } };
    case 'piao': return { y: [0, a(-10), 0], rotateY: [0, 360 * (v + 1)], transition: { duration: d, ease: 'easeInOut' } };
    case 'surpresaAlegria': return { y: [0, a(-16), 0, 0], scaleY: [1, 1.15, 0.95, 1], x: [0, 0, -4, 0], transition: { duration: d } };
    case 'saltoDuplo': return { y: [0, a(-20), 0, a(-30), 0], scaleY: [1, 1.1, 0.85, 1.12, 1], rotate: v ? [0, 0, 0, 360, 360] : 0, transition: { duration: d } };
    case 'giro': return { y: [0, a(-30), a(-30), 0], rotate: [0, 0, 360 * lado, 360 * lado], transition: { duration: d, ease: 'easeInOut' } };
    case 'cambalhota': return { x: [0, a(30), 0], y: [0, a(-24), 0], rotate: [0, 360], transition: { duration: d } };
    case 'vooLoop': return { x: [0, a(30), 0, a(-30), 0], y: [0, a(-30), a(-60), a(-30), 0], rotate: [0, 90, 180, 270, 360], transition: { duration: d } };
    case 'comemorar': return { y: [0, a(-36), 0, a(-14), 0, a(-6), 0], rotate: v === 0 ? [0, 0, 360, 360, 360, 360, 360] : 0, transition: { duration: d } };
    case 'orbitar': return { x: [0, a(40), 0, a(-40), 0], scale: [1, 1.1, 0.85, 1.1, 1], opacity: [1, 1, 0.7, 1, 1], transition: { duration: d } };
    case 'careta': return { x: [0, -3, 3, -2, 0], scaleY: [1, 0.94, 1], transition: { duration: d } };
    case 'incentivo': return { rotate: [0, 6, -4, 6, 0], y: [0, 2, 0, 2, 0], transition: { duration: d } };
    case 'pensar': return { rotate: [0, -8, -8, 0], y: [0, 0, a(-10), 0], transition: { duration: d } };
    case 'murcha': return { y: [0, 6], scaleY: [1, 0.85], scaleX: [1, 1.08], transition: { duration: d, ease: 'easeInOut' } };
    case 'vooEntrar': return { x: [-160, 0], y: [-120, 0], rotate: [-20, 0], opacity: [0, 1], transition: { duration: d, ease: [0.2, 0.8, 0.3, 1] } };
    case 'vooSair': return { y: [0, 6, -180], scaleY: [1, 0.85, 1.2], opacity: [1, 1, 0], transition: { duration: d, ease: 'easeIn' } };
    case 'entrar': return { scale: [0, 1.15, 1], transition: { duration: d } };
    case 'deslocar': return { y: [0, a(-14), 0], transition: { duration: d } };
    case 'acordar': return { y: [0, a(-18), 0, 0], scaleY: [1, 1.1, 1.12, 1], transition: { duration: d } };
    case 'espreguicar': return { scaleY: [1, 1.12, 1], transition: { duration: d } };
    case 'olhar': case 'balanco': return { rotate: [0, 4 * k, -4 * k, 0], transition: { duration: d } };
    default: return { y: 0, x: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1, opacity: 1 };
  }
}

/** Rosto: mistura aditiva simplificada do humor em olhos e boca. */
function rosto(h: Humor, piscando: boolean, clipe: Clipe) {
  const fechado = piscando || (h.sono ?? 0) > 0.5 || clipe === 'cochilo';
  const feliz = (h.alegria ?? 0) > 0.6 && !(h.estrela ?? 0);
  const estrela = (h.estrela ?? 0) > 0.5;
  const boca = (h.tristeza ?? 0) > 0.4 ? 'triste' : (h.surpresa ?? 0) > 0.5 ? 'o' : (h.alegria ?? 0) > 0.6 ? 'sorriso' : clipe === 'careta' ? 'careta' : 'neutra';
  return { fechado, feliz, estrela, boca };
}

function Olho({ cx, f, olhar }: { cx: number; f: ReturnType<typeof rosto>; olhar: number }) {
  if (f.estrela) return <path d={`M${cx} 41l2 4.5 4.8.5-3.6 3.2 1 4.8-4.2-2.5-4.2 2.5 1-4.8-3.6-3.2 4.8-.5z`} fill="#1f2a1f" />;
  if (f.fechado) return <path d={`M${cx - 4} 47q4 3 8 0`} stroke="#1f2a1f" strokeWidth="2.4" fill="none" strokeLinecap="round" />;
  if (f.feliz) return <path d={`M${cx - 4} 48q4 -6 8 0`} stroke="#1f2a1f" strokeWidth="2.6" fill="none" strokeLinecap="round" />;
  return <g><ellipse cx={cx + olhar} cy={46} rx={3.6} ry={4.6} fill="#1f2a1f" /><circle cx={cx + olhar + 1} cy={44.4} r={1.1} fill="#fff" /></g>;
}

const BOCAS: Record<string, string> = {
  neutra: 'M45 58h10', sorriso: 'M44 56q6 6 12 0', o: 'M50 55a3 3.6 0 1 0 .01 0', triste: 'M44 60q6 -5 12 0', careta: 'M44 58l3 -2 3 2 3 -2 3 2',
};

export function Gota({ decisao, tamanho = 64, olharX = 0, falando = false, rotulo = 'Gota, a mascote' }: { decisao: Decisao | null; tamanho?: number; olharX?: number; falando?: boolean; rotulo?: string }) {
  const id = useId().replace(/:/g, '');
  const ctrl = useAnimationControls();
  const [piscando, setPiscando] = useState(false);
  const clipe = decisao?.clipe ?? 'ocioso';
  const humor = decisao?.humor ?? {};

  // camada 2 · reação: toca o clipe e volta ao descanso
  useEffect(() => {
    if (!decisao) return;
    ctrl.stop();
    ctrl.start(corpo(decisao.clipe, decisao.variacao, Math.max(0.4, decisao.intensidade)));
  }, [decisao, ctrl]);

  // camada 5 · piscar: o app dispara a cada 2–6 s, 18% dupla
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const agenda = () => { t = setTimeout(() => {
      const dupla = Math.random() < 0.18;
      setPiscando(true); setTimeout(() => setPiscando(false), 120);
      if (dupla) setTimeout(() => { setPiscando(true); setTimeout(() => setPiscando(false), 120); }, 260);
      agenda();
    }, 2000 + Math.random() * 4000); };
    agenda(); return () => clearTimeout(t);
  }, []);

  const f = rosto(humor, piscando, clipe);
  const boca = falando ? 'o' : f.boca;
  return (
    <span role="img" aria-label={rotulo} className="gota" style={{ display: 'inline-block', width: tamanho, height: tamanho * 1.1, position: 'relative' }}>
      <motion.span className="gota-respira" style={{ display: 'block', width: '100%', height: '100%', transformOrigin: '50% 100%' }}>
        <motion.svg viewBox="0 0 100 110" width="100%" height="100%" animate={ctrl} style={{ overflow: 'visible', transformOrigin: '50% 95%' }}>
          <defs>
            <radialGradient id={`n${id}`} cx="50%" cy="55%" r="50%"><stop offset="0" stopColor="#58cc02" /><stop offset=".55" stopColor="#89e219" stopOpacity=".85" /><stop offset="1" stopColor="#d7ffb8" stopOpacity=".35" /></radialGradient>
          </defs>
          <ellipse cx="50" cy="106" rx="18" ry="3" fill="#000" opacity=".1" />
          <path d="M50 100C34 86 14 72 14 48a36 36 0 0 1 72 0c0 24-20 38-36 52z" fill="#f4ffe8" stroke="#b8ef8a" strokeWidth="1.5" />
          <path d="M50 96C36 84 20 70 20 49a30 30 0 0 1 60 0c0 21-16 35-30 47z" fill={`url(#n${id})`} />
          <Olho cx={41} f={f} olhar={olharX} /><Olho cx={59} f={f} olhar={olharX} />
          <motion.path d={BOCAS[boca]} stroke="#1f2a1f" strokeWidth="2.4" fill={boca === 'o' ? '#1f2a1f' : 'none'} strokeLinecap="round" strokeLinejoin="round"
            animate={falando ? { scaleY: [1, 0.4, 1] } : { scaleY: 1 }} transition={falando ? { repeat: Infinity, duration: 0.28 } : undefined} style={{ transformOrigin: '50px 58px' }} />
          {clipe === 'cochilo' && <text x="78" y="22" fontSize="14" fontWeight="800" fill="#1cb0f6">z</text>}
          {clipe === 'pensar' && <text x="74" y="18" fontSize="16">💡</text>}
          {clipe === 'careta' && <circle cx="80" cy="34" r="3" fill="#7dd3fc" />}
        </motion.svg>
      </motion.span>
    </span>
  );
}

/** Gota com balão de fala (estado falando/ajudando). O balão fecha sozinho; nunca bloqueia o Continuar. */
export function GotaComFala({ decisao, tamanho = 56, lado = 'direita' }: { decisao: Decisao | null; tamanho?: number; lado?: 'direita' | 'esquerda' }) {
  const [fala, setFala] = useState<string | null>(null);
  useEffect(() => {
    if (!decisao?.fala) return;
    setFala(decisao.fala);
    const t = setTimeout(() => setFala(null), 3200);
    return () => clearTimeout(t);
  }, [decisao]);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexDirection: lado === 'direita' ? 'row' : 'row-reverse', pointerEvents: 'none' }}>
      <Gota decisao={decisao} tamanho={tamanho} falando={!!fala} />
      <AnimatePresence>
        {fala && <motion.span role="status" aria-live="polite" className="gota-balao" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>{fala}</motion.span>}
      </AnimatePresence>
    </span>
  );
}
