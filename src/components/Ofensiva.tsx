'use client';
// Ofensiva (Estratégia de Pontuação, seção 5): chama em três estados, marcos com chama maior e o selo congelado
// (congelamento = protetor de sequência). Respeita prefers-reduced-motion e a opção "Reduzir animações":
// nesses casos tudo aparece direto no estado final.
import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { Icon } from './Icon';

export type EstadoChama = 'apagada' | 'em_risco' | 'garantida';

/** Movimento reduzido pelo sistema ou pela opção das Configurações. */
export function movimentoReduzido() {
  if (typeof window === 'undefined') return true;
  return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.movimento === 'reduzido';
}

/** Som curto de gelo (respeita a opção Sons) e vibração de 15 ms. */
export function somGelo(tipo: 'congelar' | 'descongelar') {
  try {
    if (localStorage.getItem('estudaai.som') !== '0') {
      const a = new AudioContext();
      const notas = tipo === 'congelar' ? [1568, 2093, 2637] : [2637, 1976, 1319];
      notas.forEach((f, i) => {
        const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * 0.06;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.13);
      });
      setTimeout(() => a.close().catch(() => {}), 600);
    }
  } catch { /* sem áudio */ }
  try { navigator.vibrate?.(15); } catch { /* sem vibração */ }
}

const COR_CHAMA: Record<EstadoChama, string> = { apagada: 'var(--color-muted)', em_risco: '#EAB308', garantida: '#F97316' };
const TITULO_CHAMA: Record<EstadoChama, string> = { apagada: 'Ofensiva apagada', em_risco: 'Ofensiva em risco hoje: conclua uma lição', garantida: 'Ofensiva garantida hoje' };
/** Cresce a cada marco (3, 7, 30, 100, 365 dias). */
const extraDoMarco = (m: number) => ({ 3: 2, 7: 4, 30: 6, 100: 8, 365: 10 } as Record<number, number>)[m] ?? 0;

/** Chama da ofensiva. Sem `estado` (perfil de outra pessoa), usa `seq` e `cor` como antes. */
export function ChamaOfensiva({ seq, estado, marco = 0, size = 20, cor }: { seq: number; estado?: EstadoChama; marco?: number; size?: number; cor?: string }) {
  const e: EstadoChama = estado ?? (seq > 0 ? 'garantida' : 'apagada');
  const c = estado ? COR_CHAMA[e] : seq ? cor ?? COR_CHAMA.garantida : COR_CHAMA.apagada;
  const animacao = e === 'em_risco' ? 'chama-risco 1.2s ease-in-out infinite' : e === 'garantida' ? 'flicker 1.6s ease-in-out infinite' : 'none';
  return (
    <span title={TITULO_CHAMA[e]} style={{ display: 'inline-grid', placeItems: 'center' }}>
      <Icon name="flame" size={size + extraDoMarco(marco)} fill={e === 'apagada' ? 'none' : c} style={{ color: c, animation: animacao, filter: marco >= 30 && e !== 'apagada' ? `drop-shadow(0 0 ${marco >= 100 ? 6 : 3}px ${c})` : undefined }} />
    </span>
  );
}

export type EstadoSelo = 'ativo' | 'descongelando' | 'usado' | 'sem';

/**
 * Selo congelado: azul gelo (#BFD4FF → #5B8DFF), borda esbranquiçada, camada de gelo branca a 35%, cristais, rachaduras
 * a 50%, brilho diagonal (a cada 4 s) e floco de neve no canto inferior direito. O número (#12275E, contraste ≥ 4,5:1
 * sobre o gelo) mostra os dias de proteção restantes.
 */
export function SeloCongelado({ dias, estado, size = 64, animar = true }: { dias: number; estado: EstadoSelo; size?: number; animar?: boolean }) {
  const id = useId().replace(/:/g, '');
  const [pronto, setPronto] = useState(!animar);
  useEffect(() => { if (!animar || movimentoReduzido()) { setPronto(true); return; } const t = requestAnimationFrame(() => setPronto(true)); return () => cancelAnimationFrame(t); }, [animar]);
  const label = estado === 'sem' ? 'Sem congelamento' : estado === 'usado' ? 'Congelamento usado: protegeu sua ofensiva'
    : `Ofensiva congelada: ${dias} ${dias === 1 ? 'dia' : 'dias'} de proteção restante${dias === 1 ? '' : 's'}`;
  if (estado === 'sem') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={label}>
        <path d="M32 4 56 14v18c0 14-10 23-24 28C18 55 8 46 8 32V14Z" fill="none" stroke="var(--color-muted)" strokeWidth="2.5" strokeDasharray="5 4" />
        <text x="32" y="38" textAnchor="middle" fontSize="18" fontWeight="800" fill="var(--color-muted)">0</text>
      </svg>
    );
  }
  const usado = estado === 'usado', quebrando = estado === 'descongelando';
  const reduzido = typeof window !== 'undefined' && movimentoReduzido();
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={label}
        style={{ transform: `scale(${pronto ? 1 : 0.4})`, opacity: usado ? 0.55 : pronto ? 1 : 0, transition: reduzido ? 'none' : 'transform 600ms cubic-bezier(.2,1.4,.4,1), opacity 600ms ease-out', filter: usado ? 'grayscale(.4)' : undefined }}>
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#BFD4FF" /><stop offset="1" stopColor="#5B8DFF" /></linearGradient>
          <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <clipPath id={`c${id}`}><path d="M32 4 56 14v18c0 14-10 23-24 28C18 55 8 46 8 32V14Z" /></clipPath>
        </defs>
        <path d="M32 4 56 14v18c0 14-10 23-24 28C18 55 8 46 8 32V14Z" fill={`url(#g${id})`} stroke="#F4F8FF" strokeWidth="3" strokeLinejoin="round" />
        <g clipPath={`url(#c${id})`}>
          {/* camada de gelo (35%) por trás do número */}
          <ellipse cx="32" cy="33" rx="17" ry="14" fill="#fff" opacity=".35" />
          {/* cristais */}
          <path d="M15 18l3 -4 3 4 -3 4Z M45 16l2.5 -3.5 2.5 3.5 -2.5 3.5Z M13 38l2 -3 2 3 -2 3Z M48 40l2 -3 2 3 -2 3Z" fill="#fff" opacity=".9" />
          {/* rachaduras (50%); ao descongelar aparecem inteiras em 200 ms */}
          <path d="M20 10l4 7-3 5 5 6 M44 50l-4-6 3-4-4-5" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round"
            opacity={quebrando ? 1 : 0.5} style={{ transition: reduzido ? 'none' : 'opacity 200ms' }} />
          {/* brilho diagonal a cada 4 s */}
          {!usado && !reduzido && <rect x="-10" y="-10" width="18" height="90" fill={`url(#b${id})`} transform="rotate(25 32 32)" style={{ animation: 'selo-brilho 4s ease-in-out infinite' }} />}
        </g>
        <text x="32" y="39" textAnchor="middle" fontSize="19" fontWeight="800" fill="#12275E" fontFamily="var(--font-heading)">{usado ? '✓' : dias}</text>
        {/* floco de neve no canto inferior direito */}
        <g transform="translate(50 50)" stroke="#fff" strokeWidth="1.6" strokeLinecap="round">
          <circle r="7.5" fill="#5B8DFF" stroke="#F4F8FF" strokeWidth="1.5" />
          <path d="M0-4.5V4.5M-3.9-2.25 3.9 2.25M-3.9 2.25 3.9-2.25" />
        </g>
      </svg>
      {quebrando && !reduzido && Array.from({ length: 6 }, (_, i) => (
        <span key={i} aria-hidden style={{ position: 'absolute', left: `${20 + i * 11}%`, top: '45%', width: 7, height: 7, background: i % 2 ? '#BFD4FF' : '#fff', clipPath: 'polygon(50% 0,100% 60%,40% 100%,0 40%)', animation: `cair-${i % 3} 800ms 200ms ease-in forwards` }} />
      ))}
      <style>{`@keyframes cair-0{to{transform:translate(-8px,34px) rotate(140deg);opacity:0}}@keyframes cair-1{to{transform:translate(4px,40px) rotate(-120deg);opacity:0}}@keyframes cair-2{to{transform:translate(10px,30px) rotate(200deg);opacity:0}}`}</style>
    </span>
  );
}

/**
 * Cartão da ofensiva congelada para a tela Hoje: decide o estado do selo (ativo, descongelando → usado, sem) e toca a
 * animação de descongelar só na primeira vez que vê um uso novo; o congelamento novo "cresce" uma vez.
 */
export function CongelamentoCartao({ dias, max, usadoEm }: { dias: number; max: number; usadoEm: string | null }) {
  const [estado, setEstado] = useState<EstadoSelo>(dias > 0 ? 'ativo' : usadoEm ? 'usado' : 'sem');
  const [animar, setAnimar] = useState(false);
  useEffect(() => {
    let vistoUso: string | null = null, vistoDias = 0;
    try { vistoUso = localStorage.getItem('estudaai.congelamento.uso'); vistoDias = Number(localStorage.getItem('estudaai.congelamento.dias') ?? 0); } catch { /* modo privado */ }
    const salvar = () => { try { localStorage.setItem('estudaai.congelamento.dias', String(dias)); if (usadoEm) localStorage.setItem('estudaai.congelamento.uso', usadoEm); } catch { /* modo privado */ } };
    if (usadoEm && usadoEm !== vistoUso) {
      if (movimentoReduzido()) { setEstado('usado'); salvar(); return; }
      setEstado('descongelando'); somGelo('descongelar');
      const t = setTimeout(() => { setEstado('usado'); salvar(); }, 1000);
      return () => clearTimeout(t);
    }
    if (dias > vistoDias) { setAnimar(true); if (!movimentoReduzido()) somGelo('congelar'); }
    setEstado(dias > 0 ? 'ativo' : usadoEm ? 'usado' : 'sem');
    salvar();
  }, [dias, usadoEm]);
  const texto = estado === 'usado' || estado === 'descongelando' ? 'Seu congelamento protegeu sua ofensiva'
    : estado === 'ativo' ? `Ofensiva congelada: ${dias} ${dias === 1 ? 'dia' : 'dias'} de proteção (máx. ${max})`
      : 'Sem congelamento. Ele protege sua ofensiva se você faltar um dia.';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <SeloCongelado key={estado} dias={dias} estado={estado} size={52} animar={animar} />
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 13 }}>
        <strong aria-live="polite">{texto}</strong>
        {estado === 'usado' && dias > 0 && <span className="text-muted">Ainda restam {dias} {dias === 1 ? 'dia' : 'dias'} de proteção.</span>}
        {dias < max && <Link href="/perfil?aba=loja" style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}><Icon name="snowflake" size={13} />Congelar na loja</Link>}
      </span>
    </div>
  );
}
