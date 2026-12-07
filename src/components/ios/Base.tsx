'use client';
// Peças base no estilo "Ajustes do iOS": tela agrupada, cabeçalho com título grande que encolhe, grupo inset,
// linha (com ícone colorido, valor e chevron) e nota de rodapé. Visual em ./ios.css.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { useMotionSafe } from '@/lib/ui/motion';
import { voltar } from './navegacao';
import './ios.css';

/** Vibração curta ao mexer em switches e segmentados (some com "Reduzir animações"). */
export function useVibrar() {
  const { reduzido } = useMotionSafe();
  return () => { if (!reduzido && typeof navigator !== 'undefined' && 'vibrate' in navigator) try { navigator.vibrate(8); } catch { /* sem suporte */ } };
}

export function IosScreen({ children, className, ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`ios-screen ${className ?? ''}`} {...rest}>{children}</div>;
}

/**
 * Título grande (34px) que, ao rolar, dá lugar ao título central de 17px numa barra com blur.
 * `voltar`: rótulo e rota da tela anterior ("‹ Configurações"); `acao`: botão à direita (ex.: "Editar").
 */
export function LargeTitleHeader({ titulo, anterior, acao, idTitulo }: {
  titulo: string; anterior?: { rotulo: string; href: string; aoVoltar?: () => void }; acao?: ReactNode; idTitulo?: string;
}) {
  const sentinela = useRef<HTMLDivElement>(null);
  const [compacta, setCompacta] = useState(false);
  useEffect(() => {
    const el = sentinela.current; if (!el) return;
    const topo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) || 0;
    const io = new IntersectionObserver(([e]) => setCompacta(!e.isIntersecting), { rootMargin: `-${topo + 44}px 0px 0px 0px` });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <>
      <div className="ios-bar" data-compacta={compacta}>
        {anterior
          ? <Link href={anterior.href} className="ios-bar-acao" onClick={e => { e.preventDefault(); if (anterior.aoVoltar) anterior.aoVoltar(); else voltar(anterior.href); }}><ChevronLeft size={24} strokeWidth={2.4} aria-hidden style={{ marginLeft: -6 }} />{anterior.rotulo}</Link>
          : <span />}
        <span className="ios-bar-titulo" aria-hidden>{titulo}</span>
        {acao ?? <span />}
      </div>
      <h1 id={idTitulo} className="ios-titulo-grande">{titulo}</h1>
      <div ref={sentinela} aria-hidden style={{ height: 1, marginTop: -1 }} />
    </>
  );
}

let seqId = 0;
/** Grupo "inset grouped": cabeçalho em maiúsculas acima e nota (descrição da configuração) abaixo. */
export function Group({ header, footer, children, rotulo }: { header?: ReactNode; footer?: ReactNode; children: ReactNode; rotulo?: string }) {
  const [id] = useState(() => `ios-g${++seqId}`);
  return (
    <section className="ios-group" aria-labelledby={header ? `${id}-h` : undefined} aria-label={!header ? rotulo : undefined} aria-describedby={footer ? `${id}-f` : undefined}>
      {header && <h2 id={`${id}-h`} className="ios-group-header">{header}</h2>}
      <div className="ios-group-card">{children}</div>
      {footer && <p id={`${id}-f`} className="ios-group-footer">{footer}</p>}
    </section>
  );
}

export function Footnote({ children }: { children: ReactNode }) {
  return <p className="ios-footnote">{children}</p>;
}

/** Quadrado arredondado 29×29 com fundo colorido e glifo branco de 17px. */
export function IconeIos({ icone: I, cor }: { icone: LucideIcon; cor: string }) {
  return <span className="ios-row-icone" style={{ background: cor }} aria-hidden><I size={17} strokeWidth={2.2} /></span>;
}

export interface RowProps {
  rotulo: ReactNode; valor?: ReactNode; icone?: LucideIcon; cor?: string;
  /** navega para uma rota (mostra o chevron) */
  href?: string; onClick?: () => void; chevron?: boolean;
  /** controle à direita (switch, campo…) */
  children?: ReactNode; alta?: boolean; atual?: boolean; htmlFor?: string; idRotulo?: string; style?: CSSProperties; descricaoId?: string;
}
/** Linha de 44px: rótulo à esquerda; valor cinza e chevron quando navega. O separador começa depois do ícone. */
export function Row({ rotulo, valor, icone, cor = '#8E8E93', href, onClick, chevron, children, alta, atual, htmlFor, idRotulo, style }: RowProps) {
  const estilo = { '--ios-inset': icone ? '60px' : '16px', ...style } as CSSProperties;
  const miolo = (
    <>
      {icone && <IconeIos icone={icone} cor={cor} />}
      <span className="ios-row-texto" id={idRotulo}>{htmlFor ? <label htmlFor={htmlFor}>{rotulo}</label> : rotulo}</span>
      {valor != null && <span className="ios-row-valor">{valor}</span>}
      {children}
      {(href || chevron) && <ChevronRight className="ios-chevron" size={20} strokeWidth={2.4} aria-hidden />}
    </>
  );
  if (href) return <Link href={href} className="ios-row" data-alta={alta || undefined} aria-current={atual ? 'page' : undefined} style={estilo}>{miolo}</Link>;
  if (onClick) return <button type="button" className="ios-row" onClick={onClick} data-alta={alta || undefined} style={estilo}>{miolo}</button>;
  return <div className="ios-row" data-alta={alta || undefined} style={estilo}>{miolo}</div>;
}

/** Linha-botão azul centralizada ("Ativar notificações", "Baixar APK"); `perigo` fica vermelha. */
export function ButtonRow({ children, onClick, href, download, disabled, perigo, alinhar = 'center' }: {
  children: ReactNode; onClick?: () => void; href?: string; download?: boolean; disabled?: boolean; perigo?: boolean; alinhar?: 'center' | 'start';
}) {
  const style = { justifyContent: alinhar === 'start' ? 'flex-start' : 'center' };
  if (href) return download
    ? <a href={href} download className="ios-row ios-row-botao" style={style}>{children}</a>
    : <Link href={href} className="ios-row ios-row-botao" style={style}>{children}</Link>;
  return <button type="button" className="ios-row ios-row-botao" data-perigo={perigo || undefined} onClick={onClick} disabled={disabled} style={style}>{children}</button>;
}

/** Barra de progresso fina (4px). */
export function BarraFina({ pct, rotulo }: { pct: number; rotulo: string }) {
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  return <div className="ios-progress" role="progressbar" aria-label={rotulo} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} data-cheio={v >= 100 || undefined}><span style={{ width: `${v}%` }} /></div>;
}
