'use client';
// Feedback de jogo global (seção 5.11): toasts de conquista e missão, modal de subida de nível (confete só aqui e no chefão).
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Icon } from '@/components/Icon';
import { atualizarStatus } from '@/components/AppShell';
import { Dialog, spring } from '@/components/motion';
import { ChamaOfensiva, movimentoReduzido } from '@/components/Ofensiva';
import { EmblemaLiga } from '@/components/Liga';

export interface Novidades {
  xp: number; cristais: number; subiuNivel: number | null; marco: number | null; recuperada: boolean;
  liga?: { de: number; para: number; nome: string; subiu: boolean } | null;
  modulo?: { id: string; titulo: string; diamantes: number } | null;
  conquistas: { id: string; nome: string; icone: string; cristais: number }[];
  missoes: { id: string; titulo: string; xp: number; cristais: number }[];
}

/** Chame depois de qualquer resposta do servidor que traga `novidades`. */
export function celebrar(n?: Novidades | null) {
  if (!n) return;
  window.dispatchEvent(new CustomEvent('estudaai:novidades', { detail: n }));
}

let audio: AudioContext | null = null;
type Som = 'inicio' | 'ok' | 'erro' | 'fim';
// notas (Hz), tempo entre notas (s), forma de onda e duração da última nota
const SONS: Record<Som, { notas: number[]; passo: number; onda: OscillatorType; dur: number; fim: number; vol: number }> = {
  inicio: { notas: [440, 554, 659], passo: 0.08, onda: 'sine', dur: 0.12, fim: 0.25, vol: 0.09 },   // começar: subida curta e leve
  ok: { notas: [660, 880], passo: 0.09, onda: 'sine', dur: 0.14, fim: 0.14, vol: 0.12 },           // acerto: dois toques
  erro: { notas: [330, 262], passo: 0.12, onda: 'triangle', dur: 0.16, fim: 0.22, vol: 0.1 },      // erro: dois tons descendo, suaves (sem buzina)
  fim: { notas: [523, 659, 784, 1047, 784, 1047], passo: 0.12, onda: 'triangle', dur: 0.14, fim: 0.6, vol: 0.12 }, // lição concluída: arpejo
};
/** Vibração (ms): sempre curta; o erro tem um padrão diferente para ser reconhecido sem olhar a tela. */
const VIBRACAO: Record<Som, number | number[]> = { inicio: 15, ok: 20, erro: [40, 60, 40], fim: [30, 60, 30, 60, 120] };

/** Som + vibração de cada momento da lição. O som respeita a opção "Sons"; a vibração só acontece onde o aparelho tem. */
export function som(tipo: Som) {
  try { navigator.vibrate?.(VIBRACAO[tipo]); } catch { /* sem vibração */ }
  try {
    if (localStorage.getItem('estudaai.som') === '0') return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const c = SONS[tipo];
    c.notas.forEach((f, i) => {
      const o = audio!.createOscillator(), g = audio!.createGain(), t = audio!.currentTime + i * c.passo;
      const dur = i === c.notas.length - 1 ? c.fim : c.dur;
      o.frequency.value = f; o.type = c.onda;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(c.vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(audio!.destination); o.start(t); o.stop(t + dur + 0.01);
    });
  } catch { /* sem áudio */ }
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

/** Telas curtas e puláveis, uma de cada vez, do evento maior para o menor (celebração proporcional). */
type Tela = { tipo: 'modulo'; titulo: string; diamantes: number } | { tipo: 'nivel'; nivel: number } | { tipo: 'liga'; de: number; para: number; nome: string; subiu: boolean } | { tipo: 'marco'; dias: number };

function ConteudoTela({ t }: { t: Tela }) {
  const pop = { initial: { scale: 0 }, animate: { scale: 1 }, transition: { type: 'spring' as const, stiffness: 300, damping: 12 } };
  if (t.tipo === 'modulo') return (<>
    <Confete n={40} />
    <motion.span {...pop} style={{ display: 'grid', placeItems: 'center', width: 96, height: 96, borderRadius: '50%', background: 'var(--xp)', color: '#1b1918' }}><Icon name="trophy" size={48} /></motion.span>
    <h3 id="tela-titulo" style={{ margin: 0 }}>Módulo concluído!</h3>
    <p style={{ margin: 0 }}>{t.titulo}</p>
    <strong style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 22, color: 'var(--cristal)' }}><Icon name="gem" size={22} />+{t.diamantes} cristais</strong>
  </>);
  if (t.tipo === 'nivel') return (<>
    <Confete />
    <motion.span {...pop} style={{ display: 'grid', placeItems: 'center', width: 88, height: 88, borderRadius: '50%', background: 'var(--xp)', color: '#1b1918', font: '700 38px/1 var(--font-heading)' }}>{t.nivel}</motion.span>
    <h3 id="tela-titulo" style={{ margin: 0 }}>Nível {t.nivel}!</h3>
    <p className="text-muted" style={{ margin: 0 }}>Cada lição te trouxe até aqui.</p>
  </>);
  if (t.tipo === 'liga') return (<>
    {t.subiu && <Confete n={24} />}
    <motion.span initial={{ scale: 1.4, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}><EmblemaLiga divisao={t.para} size={96} /></motion.span>
    <h3 id="tela-titulo" style={{ margin: 0 }}>{t.subiu ? `Subiu para a liga ${t.nome}!` : `Nova semana na liga ${t.nome}`}</h3>
    <p className="text-muted" style={{ margin: 0 }}>{t.subiu ? 'Sua constância na semana passada fez a diferença.' : 'Semana nova, chance nova: cada lição conta.'}</p>
  </>);
  return (<>
    <Confete n={30} />
    <motion.span {...pop}><ChamaOfensiva seq={t.dias} estado="garantida" marco={t.dias} size={72} /></motion.span>
    <h3 id="tela-titulo" style={{ margin: 0 }}>{t.dias} dias de ofensiva!</h3>
    <p className="text-muted" style={{ margin: 0 }}>Constância vale mais que intensidade.</p>
  </>);
}

export function Celebracoes() {
  const [toasts, setToasts] = useState<{ id: number; icone: string; titulo: string; sub: string; cor: string }[]>([]);
  const [telas, setTelas] = useState<Tela[]>([]);
  const tela = telas[0] ?? null;
  const proxima = () => setTelas(t => t.slice(1));
  // a tela some sozinha em ~2 s (com movimento reduzido fica até o aluno tocar em Continuar)
  useEffect(() => { if (!tela || movimentoReduzido()) return; const t = setTimeout(proxima, tela.tipo === 'modulo' ? 3200 : 2200); return () => clearTimeout(t); }, [tela]);
  useEffect(() => {
    let seq = 0;
    const f = (e: Event) => {
      const n = (e as CustomEvent<Novidades>).detail;
      const novos = [
        ...n.conquistas.map(c => ({ id: ++seq, icone: c.icone, titulo: `Conquista: ${c.nome}`, sub: c.cristais ? `+${c.cristais} cristais` : '', cor: 'var(--xp)' })),
        ...n.missoes.map(m => ({ id: ++seq, icone: 'target', titulo: `Missão cumprida: ${m.titulo}`, sub: `+${m.xp} XP · +${m.cristais} cristais`, cor: 'var(--ok-forte)' })),
        ...(n.recuperada ? [{ id: ++seq, icone: 'rotate-cw', titulo: 'Sequência recuperada', sub: '3 dias de meta cumprida trouxeram sua sequência de volta.', cor: 'var(--ing)' }] : []),
      ];
      if (novos.length) {
        setToasts(t => [...t, ...novos]);
        novos.forEach(x => setTimeout(() => setToasts(t => t.filter(y => y.id !== x.id)), 4200));
      }
      const novas: Tela[] = [
        ...(n.modulo ? [{ tipo: 'modulo' as const, titulo: n.modulo.titulo, diamantes: n.modulo.diamantes }] : []),
        ...(n.subiuNivel ? [{ tipo: 'nivel' as const, nivel: n.subiuNivel }] : []),
        ...(n.liga ? [{ tipo: 'liga' as const, ...n.liga }] : []),
        ...(n.marco ? [{ tipo: 'marco' as const, dias: n.marco }] : []),
      ];
      if (novas.length) { setTelas(t => [...t, ...novas]); som('fim'); }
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
      <Dialog open={tela != null} onClose={proxima} labelledBy="tela-titulo" width={380}>
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', textAlign: 'center' }}>
          {tela && <ConteudoTela key={JSON.stringify(tela)} t={tela} />}
          <button className="btn-principal" onClick={proxima} autoFocus>{telas.length > 1 ? 'Próximo' : 'Continuar'}</button>
        </div>
      </Dialog>
    </>
  );
}
