'use client';
// Raio = energia de aprendizagem (DS "Gamificação e raio", GAM-001 §7). Desenho do DS (GameIcon kind="bolt"):
// traço geométrico com junções arredondadas, base deslocada 1,6 px e um único reflexo.
// Animações do DS: gasto 600 ms (cresce 1,2×, treme, esvazia e solta "−N"); recarga 400 ms (pulso com mola).
// Com movimento reduzido, só a troca de estado.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionSafe } from '@/lib/ui/motion';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const RAIO = 'M13.6 2.8 5.6 13.2h6l-1.2 8 8-10.4h-6z';
const CORES = {
  cheio: { main: '#1CB0F6', shade: '#1899D6', hi: '#CBEEFD' },
  vazio: { main: '#E5E5E5', shade: '#CECECE', hi: '#F7F7F7' },
};
export type EstadoRaio = 'preenchido' | 'vazio' | 'ativo' | 'desabilitado';

export function IconeRaio({ size = 24, estado = 'preenchido', title }: { size?: number; estado?: EstadoRaio; title?: string }) {
  const c = estado === 'vazio' ? CORES.vazio : CORES.cheio;
  const rotulo = title ?? `Energia${estado === 'vazio' ? ' vazia' : estado === 'desabilitado' ? ' indisponível' : ''}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={rotulo} style={{ opacity: estado === 'desabilitado' ? 0.45 : 1, overflow: 'visible', flexShrink: 0 }}>
      <title>{rotulo}</title>
      <path transform="translate(0 1.6)" d={RAIO} fill={c.shade} stroke={c.shade} strokeWidth="2.2" strokeLinejoin="round" />
      <path d={RAIO} fill={c.main} stroke={c.main} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M12.4 5.6 8.6 10.6" stroke={estado === 'vazio' ? c.hi : '#FFFFFF'} strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

export interface EnergiaStatus { valor: number; max: number; proximaRecarga: number | null }

/** "+1 em 12 min" (ou "Cheia") a partir do instante da próxima recarga. */
export function textoRecarga(proximaRecarga: number | null, agora = Date.now()) {
  if (proximaRecarga == null) return 'Cheia';
  const min = Math.max(1, Math.ceil((proximaRecarga - agora) / 60e3));
  return `+1 em ${min} min`;
}

/** Barra do DS: "18/25" e "+1 em 12 min". */
export function BarraEnergia({ e }: { e: EnergiaStatus }) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 30e3); return () => clearInterval(t); }, []);
  const pct = Math.round((e.valor / e.max) * 100);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 220 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800 }}>
        <IconeRaio size={28} estado={e.valor > 0 ? 'preenchido' : 'vazio'} />
        <span className="tnum">{e.valor}/{e.max}</span>
        <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--muted, #6B6B6B)' }}>{textoRecarga(e.proximaRecarga, agora)}</span>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={e.max} aria-valuenow={e.valor} aria-label="Energia" style={{ height: 10, borderRadius: 99, background: '#E5E5E5', overflow: 'hidden' }}>
        <motion.div initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} style={{ height: '100%', background: '#1CB0F6', borderRadius: 99 }} />
      </div>
      <p style={{ margin: 0, fontSize: 13, lineHeight: '18px' }}>
        Aula nova usa 1 raio e a avaliação do módulo usa 3. Revisão e prática não gastam. Bater a meta do dia enche a energia.
      </p>
    </div>
  );
}

/** Contador do topo (StatBar): raio + número, com as animações de gasto e recarga; toque abre a barra. */
export function ContadorEnergia({ e }: { e: EnergiaStatus }) {
  const { reduzido } = useMotionSafe();
  const anterior = useRef(e.valor);
  const [anim, setAnim] = useState<{ tipo: 'gasto' | 'recarga'; n: number; k: number } | null>(null);
  useEffect(() => {
    const d = e.valor - anterior.current;
    anterior.current = e.valor;
    if (!d || reduzido) return;
    setAnim({ tipo: d < 0 ? 'gasto' : 'recarga', n: Math.abs(d), k: Date.now() });
    const t = setTimeout(() => setAnim(null), d < 0 ? 600 : 400);
    return () => clearTimeout(t);
  }, [e.valor, reduzido]);
  const icone = anim?.tipo === 'gasto'
    ? { scale: [1, 1.2, 1.2, 1], rotate: [0, -8, 8, 0], transition: { duration: 0.6 } }
    : anim?.tipo === 'recarga' ? { scale: [1, 1.25, 1], transition: { type: 'spring' as const, stiffness: 400, damping: 8, duration: 0.4 } } : { scale: 1, rotate: 0 };
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" aria-label={`Energia: ${e.valor} de ${e.max}. ${textoRecarga(e.proximaRecarga)}`}
          style={{ position: 'relative', display: 'flex', gap: 4, alignItems: 'center', minHeight: 44, background: 'none', border: 0, padding: 0, font: 'inherit', color: 'inherit', cursor: 'pointer' }}>
          <motion.span key={anim?.k ?? 0} animate={icone} style={{ display: 'flex' }}><IconeRaio size={22} estado={e.valor > 0 ? 'preenchido' : 'vazio'} title="Energia" /></motion.span>
          <span aria-hidden>{e.valor}</span>
          <AnimatePresence>
            {anim?.tipo === 'gasto' && (
              <motion.span key={anim.k} aria-hidden initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -18 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}
                style={{ position: 'absolute', left: 4, top: -2, fontSize: 13, fontWeight: 900, color: '#1899D6' }}>−{anim.n}</motion.span>
            )}
          </AnimatePresence>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end"><BarraEnergia e={e} /></PopoverContent>
    </Popover>
  );
}

/** Aviso "sem energia" (BR-GAM-023 / BR-LEARN-011): tom acolhedor, nunca culpa; a 1ª ação sugerida não gasta energia. */
export function AvisoSemEnergia({ mensagem, proximaRecarga, voltar }: { mensagem: string; proximaRecarga?: string | null; voltar: string }) {
  const hora = proximaRecarga ? new Date(proximaRecarga).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : null;
  return (
    <div className="cartao" role="alert" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
      <IconeRaio size={64} estado="vazio" title="Sem energia" />
      <strong style={{ fontSize: 20 }}>Sua energia acabou por agora</strong>
      <span>{mensagem}</span>
      {hora && <span className="text-muted">O próximo raio chega às {hora}. Bater a meta do dia enche tudo.</span>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        <Link className="btn btn-primary" href="/revisao">Revisar (não gasta energia)</Link>
        <Link className="btn btn-secondary" href="/praticar">Praticar</Link>
        <Link className="btn btn-ghost" href={voltar}>Voltar</Link>
      </div>
    </div>
  );
}
