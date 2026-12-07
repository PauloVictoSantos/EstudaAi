'use client';
// Esqueletos de carregamento reutilizáveis: o MESMO formato do conteúdo real (sem "pulo" de layout).
// Cor e pulso vêm do Skeleton base (src/components/ui/skeleton.tsx): claro #E3E3E8, escuro #2C2C2E, estático com
// "Reduzir animações". `Carregando` marca aria-busy, anuncia "Carregando…" uma vez e esconde os blocos.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const B = ({ w, h, r, style, className }: { w?: number | string; h: number | string; r?: number | string; style?: CSSProperties; className?: string }) =>
  <Skeleton aria-hidden className={className} style={{ width: w ?? '100%', height: h, borderRadius: r ?? 6, flex: 'none', ...style }} />;
export { B as Bloco };

/** Contêiner que carrega: aria-busy, texto só para leitor de tela e os blocos escondidos dele. */
export function Carregando({ children, rotulo = 'Carregando…', style, className }: { children: ReactNode; rotulo?: string; style?: CSSProperties; className?: string }) {
  return (
    <div aria-busy="true" className={className} style={style}>
      <span className="sr-only" role="status">{rotulo}</span>
      <div aria-hidden style={{ display: 'contents' }}>{children}</div>
    </div>
  );
}

// ---------- estilo iOS (Configurações) ----------
export function RowSkeleton({ icone = false, alta = false, valor = true }: { icone?: boolean; alta?: boolean; valor?: boolean }) {
  return (
    <div className="ios-row" data-alta={alta || undefined} style={{ '--ios-inset': alta ? '92px' : icone ? '60px' : '16px' } as CSSProperties} aria-hidden>
      {alta ? <B w={60} h={60} r="50%" /> : icone && <B w={29} h={29} r={6.5} />}
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 0' }}>
        <B w={alta ? 140 : '45%'} h={alta ? 18 : 14} />
        {alta && <B w={110} h={12} />}
      </span>
      {valor && !alta && <B w={56} h={12} />}
    </div>
  );
}
export function GroupSkeleton({ linhas = 3, header = false, footer = false, icone = false }: { linhas?: number; header?: boolean; footer?: boolean; icone?: boolean }) {
  return (
    <div className="ios-group" aria-hidden>
      {header && <div style={{ padding: '0 16px 8px' }}><B w={90} h={10} /></div>}
      <div className="ios-group-card">{Array.from({ length: linhas }, (_, i) => <RowSkeleton key={i} icone={icone} />)}</div>
      {footer && <div style={{ padding: '8px 16px 0', display: 'flex', flexDirection: 'column', gap: 6 }}><B w="90%" h={10} /><B w="60%" h={10} /></div>}
    </div>
  );
}
export function ProfileCardSkeleton() {
  return <div className="ios-group" aria-hidden><div className="ios-group-card"><RowSkeleton alta /></div></div>;
}

// ---------- genéricos (resto do app) ----------
export function CardSkeleton({ botao = true, style }: { botao?: boolean; style?: CSSProperties }) {
  return (
    <div className="cartao" style={{ gap: 10, ...style }} aria-hidden>
      <B w="50%" h={18} /><B h={12} /><B w="80%" h={12} />
      {botao && <B w={120} h={40} r={12} style={{ marginTop: 4 }} />}
    </div>
  );
}
export function ListSkeleton({ itens = 5, avatar = 36 }: { itens?: number; avatar?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }} aria-hidden>
      {Array.from({ length: itens }, (_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px' }}>
          <B w={avatar} h={avatar} r="50%" />
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}><B w={`${55 + ((i * 17) % 30)}%`} h={13} /><B w="35%" h={10} /></span>
          <B w={48} h={13} />
        </div>
      ))}
    </div>
  );
}
export function GridSkeleton({ itens = 8, colunas = 'tw:grid-cols-3 tw:sm:grid-cols-4', tamanho = 72, legenda = true }: { itens?: number; colunas?: string; tamanho?: number; legenda?: boolean }) {
  return (
    <div className={`tw:grid tw:gap-3 ${colunas}`} aria-hidden>
      {Array.from({ length: itens }, (_, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: 8 }}>
          <B w={tamanho} h={tamanho} r={16} />{legenda && <B w="70%" h={11} />}
        </div>
      ))}
    </div>
  );
}
const ALTURAS = [45, 70, 35, 90, 60, 80, 50, 65, 40, 75, 55, 85];
export function ChartSkeleton({ altura = 180, barras = 12 }: { altura?: number; barras?: number }) {
  return (
    <div style={{ height: altura, display: 'flex', alignItems: 'flex-end', gap: 6, padding: '8px 0' }} aria-hidden>
      {Array.from({ length: barras }, (_, i) => <B key={i} h={`${ALTURAS[i % ALTURAS.length]}%`} r={4} style={{ flex: 1, width: 'auto' }} />)}
    </div>
  );
}
export function TextSkeleton({ linhas = 3, altura = 14 }: { linhas?: number; altura?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: Math.round(altura * 0.6) }} aria-hidden>
      {Array.from({ length: linhas }, (_, i) => <B key={i} w={i === linhas - 1 ? '60%' : '100%'} h={altura} />)}
    </div>
  );
}
/** Cartões de números (barra grande + barra pequena). */
export function StatsSkeleton({ itens = 4 }: { itens?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }} aria-hidden>
      {Array.from({ length: itens }, (_, i) => <div key={i} className="cartao" style={{ gap: 8 }}><B w="60%" h={26} /><B w="40%" h={11} /></div>)}
    </div>
  );
}
/** Questão: enunciado, figura opcional e alternativas (altura de botão). */
export function QuestaoSkeleton({ figura = false, alternativas = 4 }: { figura?: boolean; alternativas?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} aria-hidden>
      <TextSkeleton linhas={3} altura={16} />
      {figura && <B h={0} r={12} style={{ aspectRatio: '16 / 9', height: 'auto' }} />}
      {Array.from({ length: alternativas }, (_, i) => <B key={i} h={52} r={14} />)}
    </div>
  );
}

/**
 * Atraso anti-flash: só mostra o esqueleto se o carregamento passar de 150 ms e, se mostrou, mantém por 300 ms.
 * Depois de 15 s sem resposta, `esgotou` vira true (mostre o erro com "Tentar de novo").
 */
export function useCarregamento(carregando: boolean, { atraso = 150, minimo = 300, limite = 15000 } = {}) {
  const [mostrar, setMostrar] = useState(false), [esgotou, setEsgotou] = useState(false);
  const desde = useRef(0);
  useEffect(() => {
    if (carregando) {
      setEsgotou(false);
      const a = setTimeout(() => { desde.current = Date.now(); setMostrar(true); }, atraso);
      const l = setTimeout(() => setEsgotou(true), limite);
      return () => { clearTimeout(a); clearTimeout(l); };
    }
    if (!mostrar) return;
    const t = setTimeout(() => setMostrar(false), Math.max(0, minimo - (Date.now() - desde.current)));
    return () => clearTimeout(t);
  }, [carregando]); // eslint-disable-line react-hooks/exhaustive-deps
  return { mostrarEsqueleto: carregando ? mostrar : mostrar, segurando: !carregando && mostrar, esgotou };
}

/**
 * Troca conteúdo por esqueleto com as regras do app: nada nos primeiros 150 ms (sem piscar), esqueleto no mínimo
 * 300 ms, erro com "Tentar de novo" se falhar ou passar de 15 s.
 */
export function ComEsqueleto({ carregando, erro, tentar, esqueleto, children, rotulo }: {
  carregando: boolean; erro?: string | null; tentar?: () => void; esqueleto: ReactNode; children: ReactNode; rotulo?: string;
}) {
  const { mostrarEsqueleto, segurando, esgotou } = useCarregamento(carregando && !erro);
  if (erro || (carregando && esgotou)) return <ErroCarregar mensagem={erro ?? 'Está demorando mais que o normal.'} tentar={tentar} />;
  if (carregando || segurando) return mostrarEsqueleto || segurando ? <Carregando rotulo={rotulo}>{esqueleto}</Carregando> : <div aria-busy="true" style={{ minHeight: 1 }} />;
  return <>{children}</>;
}

export function ErroCarregar({ mensagem, tentar }: { mensagem: string; tentar?: () => void }) {
  return (
    <div role="alert" className="cartao" style={{ alignItems: 'center', textAlign: 'center', gap: 10 }}>
      <strong>Não deu para carregar</strong>
      <span className="text-muted" style={{ fontSize: 14 }}>{mensagem}</span>
      {tentar && <button type="button" className="btn btn-primary" onClick={tentar}>Tentar de novo</button>}
    </div>
  );
}

/**
 * Para telas que trocam "sem dados → conteúdo": devolve true só quando pode mostrar o conteúdo sem piscar
 * (se o esqueleto chegou a aparecer, ele fica pelo menos 300 ms). Use com <Esqueleto>.
 */
export function useProntoSemPiscar(ok: boolean, { atraso = 150, minimo = 300 } = {}) {
  const inicio = useRef(Date.now()), [pronto, setPronto] = useState(ok);
  useEffect(() => {
    if (!ok) { inicio.current = Date.now(); setPronto(false); return; }
    const passou = Date.now() - inicio.current;
    if (passou < atraso) { setPronto(true); return; }
    const t = setTimeout(() => setPronto(true), Math.max(0, atraso + minimo - passou));
    return () => clearTimeout(t);
  }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps
  return ok && pronto;
}

/** Esqueleto de conteúdo: nada nos primeiros 150 ms, depois o esqueleto; após 15 s, erro com "Tentar de novo". */
export function Esqueleto({ children, rotulo, tentar, erro }: { children: ReactNode; rotulo?: string; tentar?: () => void; erro?: string | null }) {
  const [fase, setFase] = useState<'espera' | 'mostra' | 'esgotou'>('espera');
  useEffect(() => {
    const a = setTimeout(() => setFase('mostra'), 150), b = setTimeout(() => setFase('esgotou'), 15000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  if (erro || fase === 'esgotou') return <ErroCarregar mensagem={erro || 'Está demorando mais que o normal. Confira a internet.'} tentar={tentar ?? (() => location.reload())} />;
  if (fase === 'espera') return <div aria-busy="true"><span className="sr-only" role="status">{rotulo ?? 'Carregando…'}</span></div>;
  return <Carregando rotulo={rotulo}>{children}</Carregando>;
}
