'use client';
// Ligas semanais (Estratégia de Pontuação, seção 7): emblema em escudo (cada divisão mais elaborada que a anterior,
// só com a paleta do app), cartão da semana e tabela do grupo com setas de subida (verde) e descida (vermelha).
import { useId } from 'react';
import Link from 'next/link';
import { Icon } from './Icon';

export const LIGAS = ['Bronze', 'Prata', 'Ouro', 'Safira', 'Rubi', 'Esmeralda', 'Ametista', 'Pérola', 'Obsidiana', 'Diamante'] as const;
type Zona = 'sobe' | 'fica' | 'desce';
export interface ResumoLiga {
  divisao: number; nome: string; total: number; semana: string; viraEm: string; noGrupo: boolean;
  xp: number; posicao: number | null; n: number; zona: Zona | null; sobem: number; descem: number;
}

// cores do escudo: metais neutros e laranja nas primeiras, azuis e branco nas do meio, preto + azul + laranja nas finais
const CORPO: [string, string][] = [
  ['#FFC27A', '#B85400'], ['#E6ECF7', '#8C9AB5'], ['#FFD9A8', '#E56F00'], ['#BFD4FF', '#2F6BFF'], ['#5B8DFF', '#1F4BD1'],
  ['#BFD4FF', '#12275E'], ['#2F6BFF', '#12275E'], ['#FFFFFF', '#BFD4FF'], ['#1A2540', '#0B0F1A'], ['#5B8DFF', '#0B0F1A'],
];

/** Emblema da divisão (1–10): 1 escudo liso; 2–3 borda dupla; 4–5 asas curtas; 6–7 + gema; 8–9 + coroa e raios; 10 + halo. */
export function EmblemaLiga({ divisao, size = 40, bloqueada = false }: { divisao: number; size?: number; bloqueada?: boolean }) {
  const id = useId().replace(/:/g, '');
  const d = Math.max(1, Math.min(10, Math.floor(divisao)));
  const [claro, escuro] = bloqueada ? ['#2A3550', '#2A3550'] : CORPO[d - 1];
  const destaque = bloqueada ? '#3A4766' : d >= 9 ? '#FF8A1F' : '#FFFFFF';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={`Liga ${LIGAS[d - 1]}${bloqueada ? ' (bloqueada)' : ''}`}>
      <defs><linearGradient id={`l${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={claro} /><stop offset="1" stopColor={escuro} /></linearGradient></defs>
      {d >= 10 && !bloqueada && <circle cx="32" cy="30" r="29" fill="none" stroke="#FFA94D" strokeWidth="2" opacity=".7" />}
      {d >= 8 && <g stroke={destaque} strokeWidth="2" strokeLinecap="round" opacity=".8">{[-60, -30, 0, 30, 60].map(a => <line key={a} x1="32" y1="6" x2="32" y2="1" transform={`rotate(${a} 32 30)`} />)}</g>}
      {d >= 4 && <g fill={escuro} opacity=".9"><path d="M14 24 2 18l4 14 10 2Z" /><path d="M50 24l12-6-4 14-10 2Z" /></g>}
      <ellipse cx="32" cy="61" rx="13" ry="2.5" fill="#000" opacity=".25" />
      <path d="M32 6 52 13v17c0 13-9 21-20 27C21 51 12 43 12 30V13Z" fill={`url(#l${id})`} />
      {d >= 2 && <path d="M32 11 47 16.5v13.5c0 10-7 17-15 21-8-4-15-11-15-21V16.5Z" fill="none" stroke={destaque} strokeWidth="1.6" opacity=".7" />}
      {d >= 6 && <path d="M32 22l6 7-6 9-6-9Z" fill={bloqueada ? '#3A4766' : d >= 9 ? '#FF8A1F' : '#FFFFFF'} opacity=".95" />}
      {d < 6 && <text x="32" y="38" textAnchor="middle" fontSize="16" fontWeight="800" fill={d === 2 || d === 8 ? '#12275E' : '#FFFFFF'}>{d}</text>}
      {d >= 8 && <path d="M23 8l3-5 3 4 3-5 3 5 3-4 3 5Z" fill={bloqueada ? '#3A4766' : '#FFA94D'} />}
      <path d="M18 18a20 20 0 0 1 12-7" stroke="#fff" strokeOpacity=".5" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function SetaZona({ zona }: { zona: Zona | null }) {
  if (zona === 'sobe') return <span title="Zona de subida" style={{ color: 'var(--ok-forte, #15803D)', display: 'inline-flex' }}><Icon name="arrow-up" size={16} /><span className="sr-only">sobe de liga</span></span>;
  if (zona === 'desce') return <span title="Zona de descida" style={{ color: 'var(--erro, #DC2626)', display: 'inline-flex' }}><Icon name="arrow-down" size={16} /><span className="sr-only">desce de liga</span></span>;
  return <span style={{ display: 'inline-block', width: 16 }} aria-hidden />;
}

const dataCurta = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('pt-BR', { weekday: 'long', timeZone: 'UTC' });

/** Cartão da liga para a tela Hoje. */
export function CartaoLiga({ liga }: { liga: ResumoLiga }) {
  return (
    <section className="cartao">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><h5>Liga da semana</h5><Link href="/ranking?aba=liga" style={{ fontSize: 13 }}>ver grupo</Link></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <EmblemaLiga divisao={liga.divisao} size={48} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <strong>{liga.nome} <span className="text-muted" style={{ fontWeight: 400, fontSize: 13 }}>· divisão {liga.divisao} de {liga.total}</span></strong>
          {liga.noGrupo
            ? <span style={{ fontSize: 14, display: 'flex', gap: 4, alignItems: 'center' }}><SetaZona zona={liga.zona} />{liga.posicao}º de {liga.n} · <span className="tnum">{liga.xp} XP</span> na semana</span>
            : <span className="text-muted" style={{ fontSize: 13 }}>Conclua uma lição para entrar no grupo desta semana.</span>}
        </div>
      </div>
      <span className="text-muted" style={{ fontSize: 12 }}>
        {liga.noGrupo && liga.sobem > 0 ? `Os ${liga.sobem} primeiros sobem` : 'Quem mais estudar sobe'}{liga.noGrupo && liga.descem > 0 ? ` e os ${liga.descem} últimos descem` : ''}. O XP da semana recomeça {dataCurta(liga.viraEm)}; seu XP total e seu nível não mudam.
      </span>
    </section>
  );
}

export interface LinhaLiga { posicao: number; nome: string; foto: string | null; xp: number; nivel: number; zona: Zona; eu: boolean; codigo: string | null }

/** Tabela do grupo: zona de subida em verde, de descida em vermelho (sempre com seta, não só cor). */
export function TabelaLiga({ linhas }: { linhas: LinhaLiga[] }) {
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
      {linhas.map(l => (
        <li key={l.posicao} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 12, fontSize: 14,
          background: l.eu ? 'var(--ice-100)' : 'transparent', borderLeft: `3px solid ${l.zona === 'sobe' ? '#22C55E' : l.zona === 'desce' ? '#DC2626' : 'transparent'}` }}>
          <strong className="tnum" style={{ width: 24, textAlign: 'right' }}>{l.posicao}</strong>
          <SetaZona zona={l.zona} />
          <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.codigo && !l.eu ? <Link href={`/usuario/${l.codigo}`}>{l.nome}</Link> : l.nome}{l.eu ? ' (você)' : ''}</span>
          <span className="text-muted" style={{ fontSize: 12 }}>Nv {l.nivel}</span>
          <strong className="tnum">{l.xp} XP</strong>
        </li>
      ))}
    </ol>
  );
}
