'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gota, type HumorGota } from '@/components/jogo/Gota';
import { GameIcon } from '@/components/jogo/GameIcon';
import { ease } from '@/components/motion';

export const CHAVE_BOAS_VINDAS = 'estudaai.boasVindas';

const SLIDES: { titulo: string; texto: string; humor: HumorGota; chips: React.ReactNode[] }[] = [
  { titulo: 'Aprenda resolvendo, não decorando.', texto: 'Matemática, Português, Programação e Inglês. Você mexe, testa e entende, um problema de cada vez.', humor: 'normal',
    chips: ['2x + 3', <GameIcon key="x" tipo="xp" size={28} decorativo />, 'π'] },
  { titulo: 'Questões reais, no seu nível.', texto: 'Provas anteriores do ENEM que se ajustam ao que você já sabe, com explicação em cada resposta.', humor: 'explicando',
    chips: ['ENEM', <GameIcon key="m" tipo="medal" size={28} decorativo />, 'A B C'] },
  { titulo: 'Um pouco todo dia vira hábito.', texto: 'Lições curtas, sequência de dias e metas semanais para você não perder o ritmo.', humor: 'sequencia',
    chips: ['5 min', <GameIcon key="f" tipo="flame" size={28} decorativo />, '+10 XP'] },
];

const POS: React.CSSProperties[] = [
  { left: 28, top: 40, transform: 'rotate(-6deg)' },
  { right: 28, top: 64, transform: 'rotate(8deg)' },
  { right: 44, bottom: 44, transform: 'rotate(4deg)' },
];

/** Boas-vindas (DS · Onboarding): aparece antes do login na primeira visita. */
export function BoasVindas({ onFim }: { onFim: (destino: 'criar' | 'entrar') => void }) {
  const [i, setI] = useState(0), [dir, setDir] = useState(1);
  const s = SLIDES[i];
  const ir = (n: number) => { if (n < 0 || n >= SLIDES.length) return; setDir(n > i ? 1 : -1); setI(n); };
  const link: React.CSSProperties = { minHeight: 44, padding: '0 8px', display: 'flex', alignItems: 'center', fontSize: 15, fontWeight: 800, color: 'var(--text-link)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' };

  return (
    <main style={{ flex: 1, width: '100%', maxWidth: 440, margin: '0 auto', padding: '8px 20px 34px', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ height: 44, display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" style={link} onClick={() => onFim('entrar')}>Pular</button>
      </div>
      <motion.div drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.2}
        onDragEnd={(_, d) => { if (d.offset.x < -60) ir(i + 1); else if (d.offset.x > 60) ir(i - 1); }}
        style={{ position: 'relative', height: 'min(320px, 40vh)', minHeight: 240, flexShrink: 0, borderRadius: 28, background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', touchAction: 'pan-y', cursor: 'grab' }}>
        <AnimatePresence mode="popLayout" custom={dir}>
          <motion.div key={i} initial={{ opacity: 0, x: 60 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 * dir }} transition={{ duration: 0.3, ease }}
            style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {s.chips.map((c, k) => (
              <motion.span key={k} aria-hidden animate={{ y: [0, -6, 0] }} transition={{ duration: 3 + k, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', ...POS[k], padding: typeof c === 'string' ? '8px 12px' : 0, width: typeof c === 'string' ? undefined : 48, height: typeof c === 'string' ? undefined : 48,
                  borderRadius: typeof c === 'string' ? 12 : 14, background: '#FFFFFF', boxShadow: '0 4px 0 var(--green-600, #58A700)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-mono, "JetBrains Mono", monospace)', fontSize: 18, fontWeight: 700, color: '#1E4000' }}>{c}</motion.span>
            ))}
            <Gota humor={s.humor} size={180} decorativa />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <div role="tablist" aria-label={`Etapa ${i + 1} de ${SLIDES.length}`} style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
        {SLIDES.map((_, k) => (
          <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={`Etapa ${k + 1}`} onClick={() => ir(k)}
            style={{ padding: 8, margin: -8, border: 'none', background: 'none', cursor: 'pointer' }}>
            <motion.span animate={{ width: k === i ? 24 : 8 }} style={{ display: 'block', height: 8, borderRadius: 999, background: k === i ? 'var(--color-primary)' : 'var(--border-default)' }} />
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease }} aria-live="polite"
          style={{ display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontSize: 30, lineHeight: '38px', fontWeight: 900, letterSpacing: '-0.015em', textWrap: 'balance' }}>{s.titulo}</h1>
          <p style={{ margin: 0, fontSize: 17, lineHeight: '26px', fontWeight: 500, color: 'var(--text-primary, var(--color-text))' }}>{s.texto}</p>
        </motion.div>
      </AnimatePresence>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => i < SLIDES.length - 1 ? ir(i + 1) : onFim('criar')}>
          {i < SLIDES.length - 1 ? 'Continuar' : 'Começar'}
        </button>
        <button type="button" className="btn btn-outline btn-lg btn-block" style={{ color: 'var(--text-link)' }} onClick={() => onFim('entrar')}>Já tenho conta</button>
      </div>
    </main>
  );
}
