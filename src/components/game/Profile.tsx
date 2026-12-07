'use client';
// SubjectChip (chip de matéria com ícone) e ProfileHeader (avatar + moldura, grade 2×2 com ofensiva, XP total, liga e
// nota, e amigos com espaços "+").
import Link from 'next/link';
import { motion } from 'motion/react';
import { C } from '@/lib/ui/tokens';
import { fadeUp, staggerContainer, useMotionSafe } from '@/lib/ui/motion';
import { Icon } from '@/components/Icon';
import { MATERIAS, type Materia } from '@/lib/trilha/materias';
import { AvatarFrame, type FrameVariant } from '@/components/art/AvatarFrame';
import { leaguesConfig } from '@/components/art/LeagueBadge';
import { EmblemaLiga } from '@/components/emblemas/EmblemaLiga';
import { Flame } from '@/components/art/Flame';

export function SubjectChip({ materia, ativo = false, onClick }: { materia: Materia; ativo?: boolean; onClick?: () => void }) {
  const m = MATERIAS[materia];
  return (
    <motion.button type="button" aria-pressed={ativo} onClick={onClick} whileTap={{ scale: 0.96 }}
      className="tw:inline-flex tw:min-h-11 tw:items-center tw:gap-2 tw:rounded-full tw:px-4 tw:text-sm tw:font-semibold tw:cursor-pointer"
      style={{ background: ativo ? C.blue500 : C.surface, color: ativo ? C.white : C.text, border: `2px solid ${ativo ? C.blue500 : C.line}` }}>
      <Icon name={m.icone} size={18} />{m.nome}
    </motion.button>
  );
}

function Avatar({ foto, nome }: { foto?: string | null; nome: string }) {
  if (foto) return <img src={foto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-label={nome} role="img">
      <rect width="64" height="64" fill={C.surface2} /><circle cx="32" cy="25" r="11" fill={C.locked} /><path d="M12 58a20 18 0 0 1 40 0Z" fill={C.locked} />
    </svg>
  );
}

export interface ProfileHeaderProps {
  nome: string; foto?: string | null; moldura?: FrameVariant; ofensiva: number; xpTotal: number; divisao: number; nota?: number | null;
  amigos?: { codigo: string; nome: string; foto?: string | null }[]; vagasAmigos?: number; adicionarHref?: string;
}

export function ProfileHeader({ nome, foto, moldura = 'common', ofensiva, xpTotal, divisao, nota, amigos = [], vagasAmigos = 4, adicionarHref = '/ranking' }: ProfileHeaderProps) {
  const { reduzido } = useMotionSafe();
  const celulas = [
    { rotulo: 'Ofensiva', valor: `${ofensiva}`, icone: <Flame size={28} state={ofensiva > 0 ? 'active' : 'off'} title="" /> },
    { rotulo: 'XP total', valor: xpTotal.toLocaleString('pt-BR'), icone: <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden><path d="M13 2L4 14h6l-2 8 10-13h-6l2-7Z" fill={C.orange500} /></svg> },
    { rotulo: 'Liga', valor: leaguesConfig[Math.max(1, Math.min(10, divisao)) - 1].nome, icone: <EmblemaLiga divisao={divisao} tamanho={32} /> },
    { rotulo: 'Nota', valor: nota == null ? '—' : String(nota), icone: <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7Z" fill={C.blue400} /></svg> },
  ];
  return (
    <section aria-label={`Perfil de ${nome}`} className="tw:flex tw:flex-col tw:items-center tw:gap-4">
      <AvatarFrame variant={moldura} size={128}><Avatar foto={foto} nome={nome} /></AvatarFrame>
      <h2 className="tw:m-0 tw:text-2xl tw:font-extrabold tw:text-ink">{nome}</h2>
      <motion.dl variants={staggerContainer} initial={reduzido ? false : 'hidden'} animate="show" className="tw:m-0 tw:grid tw:w-full tw:grid-cols-2 tw:gap-3">
        {celulas.map(c => (
          <motion.div key={c.rotulo} variants={fadeUp} className="tw:flex tw:items-center tw:gap-3 tw:rounded-2xl tw:p-3 tw:bg-surface" style={{ border: `2px solid ${C.line}` }}>
            {c.icone}
            <div className="tw:flex tw:flex-col tw:min-w-0">
              <dd className="tw:m-0 tw:text-lg tw:font-extrabold tw:tabular-nums tw:text-ink tw:truncate">{c.valor}</dd>
              <dt className="tw:text-xs tw:text-muted">{c.rotulo}</dt>
            </div>
          </motion.div>
        ))}
      </motion.dl>
      <div className="tw:flex tw:w-full tw:flex-col tw:gap-2">
        <strong className="tw:text-sm tw:text-muted">Amigos</strong>
        <ul className="tw:m-0 tw:flex tw:list-none tw:gap-3 tw:p-0">
          {amigos.slice(0, vagasAmigos).map(a => (
            <li key={a.codigo}><Link href={`/usuario/${a.codigo}`} aria-label={a.nome} className="tw:block tw:size-12 tw:overflow-hidden tw:rounded-full" style={{ border: `2px solid ${C.blue400}` }}><Avatar foto={a.foto} nome={a.nome} /></Link></li>
          ))}
          {Array.from({ length: Math.max(0, vagasAmigos - amigos.length) }, (_, i) => (
            <li key={`v${i}`}><Link href={adicionarHref} aria-label="Adicionar amigo" className="tw:grid tw:size-12 tw:place-items-center tw:rounded-full tw:text-2xl tw:font-bold tw:no-underline"
              style={{ border: `2px dashed ${C.line}`, color: C.muted }}>+</Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
