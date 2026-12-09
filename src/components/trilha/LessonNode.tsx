'use client';
// Nó de lição da trilha (estilo Duolingo): ícone do tema no centro e, em volta, um anel fino com um segmento por
// etapa (STEPS_PER_LESSON = 3). Estados: bloqueada (cinza, sem abrir), disponível/em andamento (cor da matéria,
// segmentos feitos em âmbar) e concluída (botão âmbar com brilho, anel completo e selo de check).
// O último valor visto fica no localStorage para animar o segmento novo ao voltar à trilha.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { ETAPAS_ESCALA_ANTIGA, segmentosCheios, STEPS_PER_LESSON } from '@/lib/trilha/coroas';

export type EstadoNoLicao = 'locked' | 'current' | 'completed' | 'available' | 'soon';

export interface LessonNodeProps {
  /** Nome do ícone (src/components/Icon.tsx). */
  icon: string;
  /** Etapas feitas (0 a STEPS_PER_LESSON). */
  completedSteps: number;
  /** Nível interno da lição (0–5): com ≥1 ela está concluída. */
  crowns: number;
  state: EstadoNoLicao;
  /** Toque no nó. Num nó bloqueado é onde se mostra o aviso (ele não abre a lição). */
  onPress?: () => void;
  /** Destino quando o nó está aberto. */
  href?: string;
  /** Cor da matéria (CSS), usada enquanto a lição não foi concluída. */
  cor?: string;
  label: string;
  title?: string;
  compacto?: boolean;
  /** Chave para lembrar o último valor mostrado e animar a mudança (ex.: id da lição). */
  memoria?: string;
  /** Selo de "revisão vencida". */
  rachada?: boolean;
}

const DUR = 500; // ms do preenchimento de um segmento (dentro de 400–600)
const chave = (k: string) => `trilha:no3:${k}`;
const chaveAntiga = (k: string) => `trilha:no:${k}`; // escala de 5 etapas
function lerMemoria(k?: string): number | null {
  if (!k || typeof window === 'undefined') return null;
  try {
    const v = JSON.parse(localStorage.getItem(chave(k)) ?? 'null');
    if (typeof v === 'number') return v;
    // migração: valor salvo na escala antiga (0–5) vira 0–3, proporcional e para baixo
    const velho = JSON.parse(localStorage.getItem(chaveAntiga(k)) ?? 'null');
    localStorage.removeItem(chaveAntiga(k));
    if (velho && typeof velho.s === 'number') return Math.min(STEPS_PER_LESSON, Math.floor((velho.s * STEPS_PER_LESSON) / ETAPAS_ESCALA_ANTIGA));
  } catch { /* modo privado */ }
  return null;
}

/** Anel fino em STEPS_PER_LESSON arcos de ponta arredondada, com espaço uniforme entre eles. */
function Anel({ tam, espessura, cheios, espaco }: { tam: number; espessura: number; cheios: number; espaco: number }) {
  const r = (tam - espessura) / 2, C = 2 * Math.PI * r, fatia = C / STEPS_PER_LESSON;
  // a ponta redonda avança espessura/2 de cada lado: desconta para o espaço visível ficar igual a `espaco`
  const arco = Math.max(0.01, fatia - espaco - espessura);
  return (
    <svg className="anel-licao" width={tam} height={tam} viewBox={`0 0 ${tam} ${tam}`} aria-hidden style={{ transform: 'rotate(-90deg)' }}>
      {Array.from({ length: STEPS_PER_LESSON }, (_, i) => {
        const base = { cx: tam / 2, cy: tam / 2, r, fill: 'none', strokeWidth: espessura, strokeLinecap: 'round' as const, strokeDashoffset: -(i * fatia + (espaco + espessura) / 2) };
        const cheio = i < cheios;
        return (
          <g key={i}>
            <circle {...base} className="anel-trilho" strokeDasharray={`${arco} ${C - arco}`} />
            <circle {...base} className="anel-cheio" strokeDasharray={cheio ? `${arco} ${C - arco}` : `0 ${C}`}
              style={{ opacity: cheio ? 1 : 0, transition: `stroke-dasharray ${DUR}ms cubic-bezier(.2,.8,.2,1) ${cheio ? i * 80 : 0}ms, opacity 120ms linear ${cheio ? i * 80 : 0}ms` }} />
          </g>
        );
      })}
    </svg>
  );
}

export function LessonNode({ icon, completedSteps, crowns, state, onPress, href, cor = 'var(--mat)', label, title, compacto = false, memoria, rachada = false }: LessonNodeProps) {
  const alvo = segmentosCheios(crowns, completedSteps);
  // começa no último valor visto e anima até o atual (o segmento novo enche)
  const [mostra, setMostra] = useState(() => lerMemoria(memoria) ?? alvo);
  const timer = useRef<number>(undefined);

  useEffect(() => {
    if (memoria) try { localStorage.setItem(chave(memoria), JSON.stringify(alvo)); } catch { /* modo privado */ }
    if (mostra === alvo) return;
    const reduzido = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzido) { setMostra(alvo); return; }
    timer.current = window.setTimeout(() => setMostra(alvo), 60);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alvo, memoria]);

  // folga de 4px (3 no compacto) entre o botão e o anel; anel de 3px (2 no compacto)
  const no = compacto ? 40 : 64, esp = compacto ? 2 : 3, folga = compacto ? 3 : 4, espaco = compacto ? 4 : 6;
  const tam = no + 2 * (folga + esp);
  const bloqueado = state === 'locked' || state === 'soon';
  const concluida = state === 'completed';
  const icone = state === 'soon' ? 'hourglass' : icon;
  const sel = compacto ? 9 : 12;

  const miolo = (
    <>
      <Anel tam={tam} espessura={esp} espaco={espaco} cheios={bloqueado ? 0 : mostra} />
      <span className="no-licao-miolo" style={{ width: no, height: no, ['--cor' as string]: concluida ? 'var(--concluida)' : cor }}>
        {/* DS PathMap: disco colorido com núcleo claro e o ícone na cor de tinta do estado */}
        <span className="no-licao-nucleo"><Icon name={icone} size={compacto ? 16 : 26} /></span>
      </span>
      {state === 'locked' && <span className="no-licao-selo no-licao-cadeado" aria-hidden><Icon name="lock" size={sel} /></span>}
      {concluida && <span className="no-licao-selo no-licao-check" aria-hidden><Icon name="check" size={sel} style={{ strokeWidth: 3.5 }} /></span>}
      {rachada && <span className="no-licao-rachada" title="Revisão vencida" aria-hidden><Icon name="rotate-ccw" size={sel} /></span>}
    </>
  );
  const props = {
    className: 'no-licao', 'data-estado': state, 'data-revisar': rachada || undefined, 'data-compacto': compacto, title: title ?? label,
    'aria-label': `${label}${concluida ? ', concluída' : bloqueado ? (state === 'soon' ? ', em produção' : ', bloqueada') : `. Etapa ${completedSteps} de ${STEPS_PER_LESSON}`}${rachada ? ', revisão vencida' : ''}`,
    style: { width: tam, height: tam },
  };
  if (href && !bloqueado) return <Link href={href} onClick={onPress} {...props}>{miolo}</Link>;
  return <button type="button" onClick={onPress} aria-disabled={bloqueado || undefined} {...props}>{miolo}</button>;
}
