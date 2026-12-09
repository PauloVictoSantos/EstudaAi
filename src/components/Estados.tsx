'use client';
// Estados de tela (PEND-004; o DS não traz modelos): carregando (esqueleto), vazio, erro e aviso de sem conexão.
// Mesma linguagem do DS: cartões com borda de 2px, a Gota com o humor do momento e um botão principal.
import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Gota, type HumorGota } from '@/components/jogo/Gota';
import { Icon } from '@/components/Icon';

/** Bloco cinza animado (esqueleto). */
export function Osso({ w = '100%', h = 16, r = 8, style }: { w?: number | string; h?: number | string; r?: number; style?: React.CSSProperties }) {
  return <span aria-hidden className="osso" style={{ display: 'block', width: w, height: h, borderRadius: r, ...style }} />;
}

/**
 * Carregando: esqueleto no formato da tela. `forma` escolhe o desenho; `rotulo` é lido pelo leitor de tela.
 * - lista: cartões empilhados · grade: blocos em grade · caminho: nós da trilha · painel: título + números + gráfico
 */
export function EstadoCarregando({ rotulo = 'Carregando', forma = 'lista', itens = 4 }: { rotulo?: string; forma?: 'lista' | 'grade' | 'caminho' | 'painel'; itens?: number }) {
  const cartao: React.CSSProperties = { padding: 16, borderRadius: 20, border: '2px solid var(--border-default)', display: 'flex', gap: 12, alignItems: 'center' };
  return (
    <div role="status" aria-live="polite" aria-busy="true" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      <span className="sr-only">{rotulo}…</span>
      {forma === 'painel' && <>
        <Osso w="45%" h={28} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10 }}>{[0, 1, 2].map(i => <Osso key={i} h={64} r={16} />)}</div>
        <Osso h={180} r={20} />
      </>}
      {forma === 'lista' && Array.from({ length: itens }, (_, i) => (
        <div key={i} style={cartao}><Osso w={44} h={44} r={14} style={{ flexShrink: 0 }} /><span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}><Osso w={`${70 - i * 8}%`} /><Osso w="40%" h={12} /></span></div>
      ))}
      {forma === 'grade' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 10 }}>{Array.from({ length: itens }, (_, i) => <Osso key={i} h={120} r={18} />)}</div>}
      {forma === 'caminho' && <>
        <Osso h={72} r={20} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, paddingTop: 16 }}>
          {Array.from({ length: itens }, (_, i) => <Osso key={i} w={72} h={64} r={999} style={{ transform: `translateX(${Math.round(Math.sin(i * 0.85) * 80)}px)` }} />)}
        </div>
      </>}
    </div>
  );
}

/** Nada para mostrar ainda: Gota, título curto, explicação e (opcional) o próximo passo. */
export function EstadoVazio({ titulo, texto, humor = 'pensativo', acao }: { titulo: string; texto?: ReactNode; humor?: HumorGota; acao?: { rotulo: string; href?: string; onClick?: () => void } }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center', padding: '32px 16px', borderRadius: 20, border: '2px dashed var(--border-default)' }}>
      <Gota humor={humor} size={96} decorativa />
      <h2 style={{ margin: 0, fontSize: 20, lineHeight: '26px', fontWeight: 900, color: 'var(--text-heading)', textWrap: 'balance' }}>{titulo}</h2>
      {texto && <p style={{ margin: 0, maxWidth: '40ch', fontSize: 15, lineHeight: '22px', fontWeight: 600, color: 'var(--text-secondary)' }}>{texto}</p>}
      {acao && (acao.href
        ? <Link href={acao.href} className="btn btn-primary" style={{ marginTop: 4 }}>{acao.rotulo}</Link>
        : <button type="button" className="btn btn-primary" onClick={acao.onClick} style={{ marginTop: 4 }}>{acao.rotulo}</button>)}
    </div>
  );
}

/** Algo deu errado: diz o que houve em palavras simples e oferece tentar de novo. Sem conexão, diz isso. */
export function EstadoErro({ titulo = 'Não consegui carregar', detalhe, onTentar, voltar }: { titulo?: string; detalhe?: string; onTentar?: () => void; voltar?: { rotulo: string; href: string } }) {
  const online = useOnline();
  return (
    <div role="alert" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center', padding: '32px 16px', borderRadius: 20, border: '2px solid var(--border-default)', background: 'var(--surface-card)' }}>
      <Gota humor="triste" size={96} decorativa />
      <h2 style={{ margin: 0, fontSize: 20, lineHeight: '26px', fontWeight: 900, color: 'var(--text-heading)' }}>{online ? titulo : 'Você está sem conexão'}</h2>
      <p style={{ margin: 0, maxWidth: '42ch', fontSize: 15, lineHeight: '22px', fontWeight: 600, color: 'var(--text-secondary)' }}>
        {online ? (detalhe || 'Pode ter sido uma falha rápida do servidor. Tente de novo em alguns segundos.') : 'Confira o Wi-Fi ou os dados móveis. As lições baixadas continuam disponíveis no modo offline.'}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
        {onTentar && <button type="button" className="btn btn-primary" onClick={onTentar}><Icon name="refresh-cw" size={16} />Tentar de novo</button>}
        {!online && <Link href="/offline" className="btn btn-secondary"><Icon name="cloud-off" size={16} />Modo offline</Link>}
        {voltar && <Link href={voltar.href} className="btn btn-secondary">{voltar.rotulo}</Link>}
      </div>
    </div>
  );
}

export function useOnline() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const f = () => setOn(navigator.onLine);
    f(); addEventListener('online', f); addEventListener('offline', f);
    return () => { removeEventListener('online', f); removeEventListener('offline', f); };
  }, []);
  return on;
}

/** Faixa fixa no topo do conteúdo quando o aparelho perde a conexão. */
export function AvisoOffline() {
  const online = useOnline();
  if (online) return null;
  return (
    <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', background: 'var(--yellow-50)', borderBottom: '2px solid var(--yellow-200)', color: 'var(--color-warning-text)', fontSize: 14, fontWeight: 800 }}>
      <Icon name="wifi-off" size={18} />
      <span style={{ flex: 1 }}>Sem conexão. O que você fizer agora é enviado quando a internet voltar.</span>
      <Link href="/offline" style={{ color: 'inherit', fontWeight: 900 }}>Modo offline</Link>
    </div>
  );
}
