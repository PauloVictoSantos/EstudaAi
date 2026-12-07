'use client';
// Ligas semanais (Estratégia de Pontuação, seção 7): emblema em escudo (cada divisão mais elaborada que a anterior,
// só com a paleta do app), cartão da semana e tabela do grupo com setas de subida (verde) e descida (vermelha).
import { EmblemaLiga as Emblema } from './emblemas/EmblemaLiga';
import Link from 'next/link';
import { Icon } from './Icon';

export const LIGAS = ['Bronze', 'Prata', 'Ouro', 'Safira', 'Rubi', 'Esmeralda', 'Ametista', 'Pérola', 'Obsidiana', 'Diamante'] as const;
type Zona = 'sobe' | 'fica' | 'desce';
export interface ResumoLiga {
  divisao: number; nome: string; total: number; semana: string; viraEm: string; noGrupo: boolean;
  xp: number; posicao: number | null; n: number; zona: Zona | null; sobem: number; descem: number;
}

/** Emblema da divisão (1–10): desenhado em components/emblemas/EmblemaLiga. */
export function EmblemaLiga({ divisao, size = 40, bloqueada = false }: { divisao: number; size?: number; bloqueada?: boolean }) {
  return <Emblema divisao={divisao} tamanho={size} bloqueada={bloqueada} />;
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

/** Topo da aba Liga: a divisão atual em 160 px e a escada das 10 divisões (a atual com anel; as de cima bloqueadas). */
export function EscadaLigas({ divisao }: { divisao: number }) {
  return (
    <section className="cartao" style={{ alignItems: 'center', gap: 12 }}>
      <EmblemaLiga divisao={divisao} size={160} />
      <strong style={{ fontSize: 20 }}>{LIGAS[divisao - 1]}</strong>
      <ol aria-label="Divisões da liga" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
        {LIGAS.map((nome, i) => {
          const d = i + 1, atual = d === divisao;
          return (
            <li key={nome} aria-current={atual ? 'step' : undefined} title={nome}
              style={{ display: 'grid', placeItems: 'center', padding: 4, borderRadius: 14, transform: atual ? 'scale(1.12)' : undefined,
                boxShadow: atual ? '0 0 0 3px var(--color-accent, #8B4DFF)' : undefined, opacity: d > divisao ? 0.8 : 1 }}>
              <EmblemaLiga divisao={d} size={48} bloqueada={d > divisao} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
