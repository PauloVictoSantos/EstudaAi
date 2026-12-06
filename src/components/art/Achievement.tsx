'use client';
// Conquista: medalha hexagonal com hexágono interno (80%) e símbolo. Raridade pela moldura: common (azul), rare
// (laranja), epic (laranja + brilho), legendary (laranja + azul + raios). Estados: unlocked, locked (cinza com
// cadeado) e progress (anel de progresso em volta). Ao desbloquear (play muda): cai com spring.bounce e giro de 8°,
// flash branco, até 14 partículas e brilho varrendo. Hover/toque: sobe 2 px e inclina 3°.
import { motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { shine, spring, useMotionSafe } from '@/lib/ui/motion';
import { Cadeado, estrela, Svg, useGid, type ArtProps } from './base';
import { FLAME_CORE, FLAME_OUT } from './Flame';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type AchievementState = 'unlocked' | 'locked' | 'progress';
export type AchievementSymbol = 'none' | 'star' | 'flame' | 'target' | 'trophy' | 'chat' | 'crown' | 'level10' | 'level25' | 'shield' | 'no-help' | 'thousand' | 'sun-moon';

export interface AchievementDef { id: string; nome: string; descricao: string; simbolo: AchievementSymbol; raridade: Rarity; corSimbolo: 'white' | 'orange'; meta: number }
/** Catálogo inicial (12). `meta` é o alvo do anel de progresso. */
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'primeira-licao', nome: 'Primeira lição', descricao: 'Conclua sua primeira lição.', simbolo: 'star', raridade: 'rare', corSimbolo: 'white', meta: 1 },
  { id: 'fogo-7', nome: '7 dias de fogo', descricao: 'Estude 7 dias seguidos.', simbolo: 'flame', raridade: 'common', corSimbolo: 'orange', meta: 7 },
  { id: 'alvo-certeiro', nome: 'Alvo certeiro', descricao: 'Termine uma lição sem errar.', simbolo: 'target', raridade: 'common', corSimbolo: 'white', meta: 1 },
  { id: 'modulo-completo', nome: 'Módulo completo', descricao: 'Conclua todas as lições de um módulo.', simbolo: 'trophy', raridade: 'rare', corSimbolo: 'white', meta: 1 },
  { id: 'poliglota', nome: 'Poliglota', descricao: 'Conclua lições de 3 idiomas.', simbolo: 'chat', raridade: 'common', corSimbolo: 'white', meta: 3 },
  { id: 'colecionador', nome: 'Colecionador de coroas', descricao: 'Junte 50 coroas.', simbolo: 'crown', raridade: 'epic', corSimbolo: 'white', meta: 50 },
  { id: 'nivel-10', nome: 'Nível 10', descricao: 'Chegue ao nível 10.', simbolo: 'level10', raridade: 'rare', corSimbolo: 'white', meta: 10 },
  { id: 'nivel-25', nome: 'Nível 25', descricao: 'Chegue ao nível 25.', simbolo: 'level25', raridade: 'legendary', corSimbolo: 'white', meta: 25 },
  { id: 'primeira-liga', nome: 'Primeira liga', descricao: 'Suba de liga pela primeira vez.', simbolo: 'shield', raridade: 'common', corSimbolo: 'orange', meta: 1 },
  { id: 'sem-ajuda', nome: 'Sem ajuda', descricao: 'Conclua 10 lições sem dicas.', simbolo: 'no-help', raridade: 'rare', corSimbolo: 'white', meta: 10 },
  { id: 'mil-acertos', nome: 'Mil acertos', descricao: 'Acerte 1.000 questões.', simbolo: 'thousand', raridade: 'epic', corSimbolo: 'white', meta: 1000 },
  { id: 'noite-e-dia', nome: 'Noite e dia', descricao: 'Estude de manhã e à noite no mesmo dia.', simbolo: 'sun-moon', raridade: 'legendary', corSimbolo: 'white', meta: 1 },
];

const HEX = '0,-30 26,-15 26,15 0,30 -26,15 -26,-15';
const MOLDURA: Record<Rarity, { aro: string; miolo: string }> = {
  common: { aro: C.blue700, miolo: C.blue500 }, rare: { aro: C.orange600, miolo: C.orange500 },
  epic: { aro: C.orange600, miolo: C.orange500 }, legendary: { aro: C.blue500, miolo: C.orange500 },
};

function Simbolo({ s, cor }: { s: AchievementSymbol; cor: string }) {
  const t = (txt: string, fs = 15) => <text y={fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight="800" fill={cor} fontFamily="system-ui, sans-serif">{txt}</text>;
  switch (s) {
    case 'none': return null;
    case 'star': return <path d={estrela(0, 1, 13, 5.5)} fill={cor} strokeLinejoin="round" />;
    case 'flame': return <g transform="scale(.45) translate(-32 -36)"><path d={FLAME_OUT} fill={C.orange500} /><path d={FLAME_CORE} fill={C.cream} /></g>;
    case 'target': return <g fill="none" stroke={cor} strokeWidth="3"><circle r="12" /><circle r="6.5" /><circle r="2" fill={C.orange500} stroke="none" /></g>;
    case 'trophy': return <g fill={cor}><path d="M-10 -12h20v6a10 10 0 0 1-20 0Z" /><path d="M-10 -9h-4a5 5 0 0 0 5 7M10 -9h4a5 5 0 0 1-5 7" fill="none" stroke={cor} strokeWidth="2.5" /><rect x="-2" y="3" width="4" height="6" /><rect x="-7" y="9" width="14" height="3.5" rx="1.5" /></g>;
    case 'chat': return <path d="M-13 -10h26a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H-3l-7 6v-6h-3a3 3 0 0 1-3-3V-7a3 3 0 0 1 3-3Z" fill={cor} />;
    case 'crown': return <path d="M-13 8l-2-16 8 7 7-10 7 10 8-7-2 16Z" fill={cor} strokeLinejoin="round" />;
    case 'level10': return t('10', 17);
    case 'level25': return t('25', 17);
    case 'shield': return <path d="M0 -13l11 4v6c0 8-5 12-11 15-6-3-11-7-11-15v-6Z" fill={cor} />;
    case 'no-help': return <g><circle cy="-4" r="8" fill={cor} /><rect x="-4" y="4" width="8" height="6" rx="2" fill={cor} /><path d="M-11 11L11 -13" stroke={C.orange400} strokeWidth="3.5" strokeLinecap="round" /></g>;
    case 'thousand': return t('1000', 11);
    case 'sun-moon': return <g><circle cx="-5" cy="-3" r="7" fill={C.orange300} /><path d="M6 -9a9 9 0 1 0 6 14 7 7 0 0 1-6-14Z" fill={cor} /></g>;
  }
}

/** Medalha com um ícone próprio (HTML) no centro, para conquistas fora do catálogo de símbolos. */
export function AchievementWithIcon({ children, size = 64, ...p }: Parameters<typeof Achievement>[0] & { children: React.ReactNode }) {
  return (
    <span style={{ position: 'relative', display: 'inline-grid', placeItems: 'center', width: size, height: size, flexShrink: 0 }}>
      <Achievement {...p} size={size} simbolo="none" />
      {p.state !== 'locked' && <span aria-hidden style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: p.corSimbolo === 'orange' ? C.orange500 : C.white, pointerEvents: 'none' }}>{children}</span>}
    </span>
  );
}

export function Achievement({ simbolo = 'star', raridade = 'common', state = 'unlocked', progresso = 0, corSimbolo = 'white', size = 64, className, title, play = 0 }:
  ArtProps & { simbolo?: AchievementSymbol; raridade?: Rarity; state?: AchievementState; progresso?: number; corSimbolo?: 'white' | 'orange' }) {
  const g = useGid(), { reduzido, particulas } = useMotionSafe();
  const bloqueada = state === 'locked';
  const m = bloqueada ? { aro: C.surface2, miolo: C.line } : MOLDURA[raridade];
  const anima = !!play && !reduzido;
  const p = Math.max(0, Math.min(1, progresso));
  return (
    <Svg size={size} centro title={title ?? `Conquista ${bloqueada ? 'bloqueada' : state === 'progress' ? `${Math.round(p * 100)}%` : 'desbloqueada'}`} className={className}
      whileHover={reduzido ? undefined : { y: -2, rotate: 3 }} whileTap={reduzido ? undefined : { y: -2, rotate: 3 }}>
      <defs><clipPath id={g('h')}><polygon points={HEX} /></clipPath></defs>
      <ellipse cy="31" rx="15" ry="2.5" fill={C.bg} opacity=".45" />
      {raridade === 'legendary' && !bloqueada && (
        <g stroke={C.orange300} strokeWidth="2.5" strokeLinecap="round" data-part="glow">
          {[0, 45, 90, 135, 180, 225, 270, 315].map(a => <path key={a} d="M0 -35v-4" transform={`rotate(${a})`} />)}
        </g>
      )}
      {raridade === 'epic' && !bloqueada && <polygon points={HEX} fill="none" stroke={C.orange300} strokeWidth="5" opacity=".35" transform="scale(1.12)" data-part="glow" />}
      <motion.g key={play} initial={anima ? { y: -40, rotate: 8, opacity: 0 } : false} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={spring.bounce}>
        <polygon points={HEX} fill={m.aro} strokeLinejoin="round" />
        <polygon points={HEX} fill={m.miolo} transform="scale(.8)" />
        {raridade === 'legendary' && !bloqueada && <polygon points={HEX} fill="none" stroke={C.orange400} strokeWidth="2" transform="scale(.9)" />}
        <path d="M-17 -14l13-8" stroke={C.white} strokeOpacity={bloqueada ? 0.1 : 0.45} strokeWidth="3" strokeLinecap="round" />
        {bloqueada ? <Cadeado x={0} y={0} s={1.1} cor={C.locked} /> : <Simbolo s={simbolo} cor={corSimbolo === 'orange' ? C.orange500 : C.white} />}
        <g clipPath={`url(#${g('h')})`}>
          {anima && <motion.polygon points={HEX} fill={C.white} initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 0.4, delay: 0.25 }} />}
          {anima && <g transform="rotate(25)"><motion.rect x="-6" y="-40" width="8" height="80" fill={C.white} variants={shine} initial="rest" animate="shine" transition={{ repeat: 0, duration: 0.8, delay: 0.4 }} /></g>}
        </g>
      </motion.g>
      {anima && particulas && Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return <motion.circle key={`${play}-${i}`} r={i % 2 ? 1.8 : 2.6} fill={i % 3 ? C.orange400 : C.orange200}
          initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: Math.cos(a) * 40, y: Math.sin(a) * 40, opacity: [0, 1, 0] }} transition={{ duration: 0.8, delay: 0.3 }} />;
      })}
      {state === 'progress' && (
        <g transform="rotate(-90)">
          <circle r="31" fill="none" stroke={C.line} strokeWidth="3" />
          <motion.circle r="31" fill="none" stroke={C.blue400} strokeWidth="3" strokeLinecap="round" initial={{ pathLength: reduzido ? p : 0 }} animate={{ pathLength: p }} transition={{ duration: 0.8 }} />
        </g>
      )}
    </Svg>
  );
}
