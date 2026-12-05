'use client';
// Nó de lição da trilha (estilo Duolingo): ícone do tema no centro, anel de 5 segmentos (20% por etapa) em volta
// e selo de coroas (0–5) no canto inferior direito. Quando a lição ganha coroa, o anel completa, o selo "sobe"
// e o anel recomeça do zero. O último valor visto fica no localStorage para animar a diferença ao voltar à trilha.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { ETAPAS, MAX_COROAS, segmentosCheios } from '@/lib/trilha/coroas';

export type EstadoNoLicao = 'locked' | 'current' | 'completed' | 'available' | 'soon';

export interface LessonNodeProps {
  /** Nome do ícone (src/components/Icon.tsx). */
  icon: string;
  /** Etapas feitas rumo à próxima coroa (0–4). */
  completedSteps: number;
  /** Coroas da lição (0–5). */
  crowns: number;
  state: EstadoNoLicao;
  /** Toque no nó. Num nó bloqueado é onde se mostra o aviso. */
  onPress?: () => void;
  /** Destino quando o nó está aberto. */
  href?: string;
  /** Cor da matéria (CSS). */
  cor?: string;
  label: string;
  title?: string;
  compacto?: boolean;
  /** Chave para lembrar o último valor mostrado e animar a mudança (ex.: id da lição). */
  memoria?: string;
  /** Selo de "revisão vencida". */
  rachada?: boolean;
}

const DUR = 500; // ms por transição do anel (dentro de 400–600)
const chave = (k: string) => `trilha:no:${k}`;
function lerMemoria(k?: string): { s: number; c: number } | null {
  if (!k || typeof window === 'undefined') return null;
  try { const v = JSON.parse(localStorage.getItem(chave(k)) ?? 'null'); return v && typeof v.s === 'number' && typeof v.c === 'number' ? v : null; } catch { return null; }
}

/** Anel em 5 arcos com espaços entre eles; cada arco enche de acordo com `cheios`. */
function Anel({ tam, espessura, cheios, cor }: { tam: number; espessura: number; cheios: number; cor: string }) {
  const r = (tam - espessura) / 2, C = 2 * Math.PI * r, fatia = C / ETAPAS, folga = Math.min(8, fatia * 0.18), arco = fatia - folga;
  return (
    <svg className="anel-licao" width={tam} height={tam} viewBox={`0 0 ${tam} ${tam}`} aria-hidden style={{ transform: 'rotate(-90deg)' }}>
      {Array.from({ length: ETAPAS }, (_, i) => {
        const base = { cx: tam / 2, cy: tam / 2, r, fill: 'none', strokeWidth: espessura, strokeDashoffset: -(i * fatia + folga / 2) };
        const cheio = i < cheios;
        return (
          <g key={i}>
            <circle {...base} stroke="var(--anel-trilho)" strokeDasharray={`${arco} ${C - arco}`} />
            <circle {...base} stroke={cor} strokeDasharray={cheio ? `${arco} ${C - arco}` : `0 ${C}`}
              style={{ transition: `stroke-dasharray ${DUR}ms cubic-bezier(.2,.8,.2,1) ${cheio ? i * 70 : (ETAPAS - 1 - i) * 40}ms` }} />
          </g>
        );
      })}
    </svg>
  );
}

export function LessonNode({ icon, completedSteps, crowns, state, onPress, href, cor = 'var(--mat)', label, title, compacto = false, memoria, rachada = false }: LessonNodeProps) {
  const alvo = { s: segmentosCheios(crowns, completedSteps), c: crowns };
  // começa no último valor visto e anima até o atual
  const [mostra, setMostra] = useState(() => lerMemoria(memoria) ?? alvo);
  const [subiu, setSubiu] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    timers.current.forEach(clearTimeout); timers.current = [];
    const de = mostra;
    const salvar = () => { if (memoria) try { localStorage.setItem(chave(memoria), JSON.stringify(alvo)); } catch { /* modo privado */ } };
    if (de.s === alvo.s && de.c === alvo.c) { salvar(); return; }
    const reduzido = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzido) { setMostra(alvo); salvar(); return; }
    const t = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
    if (alvo.c > de.c) {
      // subiu de nível: completa o anel → selo pula com a coroa nova → anel recomeça
      t(60, () => setMostra({ s: ETAPAS, c: de.c }));
      t(60 + DUR + 300, () => { setMostra({ s: ETAPAS, c: alvo.c }); setSubiu(true); });
      t(60 + DUR + 300 + 650, () => setMostra(alvo));
      t(60 + DUR + 300 + 1400, () => setSubiu(false));
    } else t(60, () => setMostra(alvo));
    salvar();
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alvo.s, alvo.c, memoria]);

  const no = compacto ? 40 : 64, pad = compacto ? 6 : 10, tam = no + pad * 2, esp = compacto ? 4 : 6;
  const bloqueado = state === 'locked' || state === 'soon';
  const dourado = mostra.c >= MAX_COROAS;
  const corNo = bloqueado ? 'var(--line)' : dourado ? 'var(--xp)' : cor;
  const icone = state === 'soon' ? 'hourglass' : icon;

  const miolo = (
    <>
      <Anel tam={tam} espessura={esp} cheios={bloqueado ? 0 : mostra.s} cor="var(--xp)" />
      <span className="no-licao-miolo" style={{ width: no, height: no, ['--cor' as string]: corNo }}>
        <Icon name={icone} size={compacto ? 18 : 28} />
      </span>
      {state === 'locked' && <span className="no-licao-selo no-licao-cadeado" aria-hidden><Icon name="lock" size={compacto ? 9 : 12} /></span>}
      {!bloqueado && (mostra.c > 0 || state === 'completed') && (
        <span className="no-licao-selo" data-subiu={subiu} aria-hidden>
          <Icon name="crown" size={compacto ? 9 : 12} fill="currentColor" />{!compacto && <span className="tnum">{mostra.c}</span>}
        </span>
      )}
      {rachada && <span className="no-licao-rachada" title="Revisão vencida" aria-hidden><Icon name="rotate-ccw" size={compacto ? 9 : 12} /></span>}
    </>
  );
  const props = {
    className: 'no-licao', 'data-estado': state, 'data-compacto': compacto, title: title ?? label,
    'aria-label': `${label}. ${crowns} de ${MAX_COROAS} coroas${crowns < MAX_COROAS ? `, etapa ${completedSteps} de ${ETAPAS}` : ''}${bloqueado ? state === 'soon' ? ', em produção' : ', bloqueada' : ''}${rachada ? ', revisão vencida' : ''}`,
    style: { width: tam, height: tam },
  };
  if (href && !bloqueado) return <Link href={href} onClick={onPress} {...props}>{miolo}</Link>;
  return <button type="button" onClick={onPress} aria-disabled={bloqueado || undefined} {...props}>{miolo}</button>;
}
