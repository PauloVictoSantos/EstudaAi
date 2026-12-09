'use client';
// Nó do caminho (DS · PathMap): botão oval achatado em 3D (topo, lateral e miolo), cor por estado e ícone do estado
// no miolo. A lição atual pulsa em verde e leva a Gota em cima. Substitui o círculo com anel de progresso no caminho;
// o progresso da lição vai no texto ao lado ("Em andamento · 2/3").
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { Gota } from '@/components/jogo/Gota';

export type EstadoNo = 'feita' | 'atual' | 'aberta' | 'revisar' | 'bloqueada' | 'embreve';
const ICONE: Record<EstadoNo, string> = { feita: 'check', atual: 'play', aberta: 'play', revisar: 'rotate-ccw', bloqueada: 'lock', embreve: 'hourglass' };

export function NoCaminho({ estado, href, onPress, label }: { estado: EstadoNo; href?: string; onPress?: () => void; label: string }) {
  const corpo = (
    <>
      <span aria-hidden className="no-caminho-lado" />
      <span aria-hidden className="no-caminho-topo">
        <span className="no-caminho-miolo"><Icon name={ICONE[estado]} size={18} style={{ strokeWidth: 3 }} fill={estado === 'atual' || estado === 'aberta' ? 'currentColor' : undefined} /></span>
      </span>
      {estado === 'atual' && (
        <span aria-hidden className="no-caminho-gota"><Gota humor="incentivando" size={76} decorativa /></span>
      )}
    </>
  );
  // bloqueada/em breve: botão que só avisa; demais: link para a lição
  return href && !onPress
    ? <Link href={href} className="no-caminho" data-estado={estado} aria-label={label}>{corpo}</Link>
    : <button type="button" className="no-caminho" data-estado={estado} aria-label={label} onClick={onPress}>{corpo}</button>;
}
