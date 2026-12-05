'use client';
// Seletor de matéria da trilha: um botão com a matéria atual que abre um painel (bottom sheet no celular,
// modal centralizado no desktop) com as 7 áreas; Linguagens mostra Inglês, Espanhol e Francês com progresso próprio.
// Acessível: role=dialog, foco preso dentro, Esc, clique fora, botão X e o "voltar" do celular fecham; o foco
// volta para o botão. A escolha é salva no aparelho (ver lembrarMateria).
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@/components/Icon';
import { AREAS, isMateria, MATERIAS, type Materia } from '@/lib/trilha/materias';

type Area = (typeof AREAS)[number];
import type { ResumoTrilha } from '@/lib/trilha/resumoTrilhas';

const CHAVE = 'estudaai.trilha.materia';
/** Última matéria escolhida na trilha (neste aparelho). */
export function materiaLembrada(): Materia | null {
  try { const v = localStorage.getItem(CHAVE); return isMateria(v) ? v : null; } catch { return null; }
}
export function lembrarMateria(m: Materia) { try { localStorage.setItem(CHAVE, m); } catch { /* modo privado */ } }

type Resumos = Partial<Record<Materia, ResumoTrilha>> | null;
const pctTxt = (r?: ResumoTrilha) => (r ? `${Math.round(r.pct * 100)}%` : '…');

/** Bolinha colorida com o ícone da matéria (ou a bandeira, nas línguas). */
export function SeloMateria({ m, size = 36 }: { m: Materia; size?: number }) {
  const t = MATERIAS[m];
  return (
    <span aria-hidden style={{ position: 'relative', display: 'grid', placeItems: 'center', width: size, height: size, borderRadius: '50%', flex: 'none', background: `var(--${m})`, color: 'var(--texto-sobre-materia)' }}>
      <Icon name={t.icone} size={Math.round(size * 0.5)} />
      {'bandeira' in t && <span style={{ position: 'absolute', right: -4, bottom: -4, fontSize: Math.round(size * 0.42), lineHeight: 1 }}>{t.bandeira}</span>}
    </span>
  );
}

function Barra({ m, pct }: { m: Materia; pct: number }) {
  return <span style={{ display: 'block', height: 6, borderRadius: 99, background: 'var(--line)', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: `${Math.round(pct * 1000) / 10}%`, background: `var(--${m})`, borderRadius: 99 }} /></span>;
}

function CartaoTrilha({ m, atual, r, escolher, sub = false }: { m: Materia; atual: boolean; r?: ResumoTrilha; escolher: (m: Materia) => void; sub?: boolean }) {
  const t = MATERIAS[m];
  return (
    <button type="button" className="sm-cartao" data-sub={sub || undefined} aria-current={atual ? 'true' : undefined} onClick={() => escolher(m)}
      style={{ ['--c' as string]: `var(--${m})` }} data-materia={m}>
      <SeloMateria m={m} size={sub ? 32 : 40} />
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <strong style={{ fontSize: sub ? 15 : 16 }}>{t.nome}</strong>
          {atual && <span className="sm-atual">atual</span>}
          <span className="tnum" style={{ marginLeft: 'auto', fontWeight: 800, fontSize: 14, color: `var(--${m})` }}>{pctTxt(r)}</span>
        </span>
        <Barra m={m} pct={r?.pct ?? 0} />
        <span className="text-muted tnum" style={{ fontSize: 12 }}>
          {r ? `${r.concluidas}/${r.licoes} lições · ${r.etapas} etapas` : 'carregando…'}
        </span>
      </span>
    </button>
  );
}

function GrupoArea({ a, atual, resumos, escolher }: { a: Area; atual: Materia; resumos: Resumos; escolher: (m: Materia) => void }) {
  const trilhas = a.trilhas as readonly Materia[];
  if (trilhas.length === 1) return <CartaoTrilha m={trilhas[0]} atual={atual === trilhas[0]} r={resumos?.[trilhas[0]]} escolher={escolher} />;
  const doGrupo = trilhas.map(t => resumos?.[t]).filter(Boolean) as ResumoTrilha[];
  const etapas = doGrupo.reduce((s, r) => s + r.etapas, 0), total = doGrupo.reduce((s, r) => s + r.etapasTotal, 0);
  return (
    <div className="sm-grupo" role="group" aria-labelledby={`sm-area-${a.id}`} style={{ ['--c' as string]: `var(--${a.id})` }} data-ativo={trilhas.includes(atual) || undefined}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span aria-hidden style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: '50%', background: `var(--${a.id})`, color: 'var(--texto-sobre-materia)' }}><Icon name={a.icone} size={20} /></span>
        <strong id={`sm-area-${a.id}`} style={{ fontSize: 16, flex: 1 }}>{a.nome}</strong>
        {total > 0 && <span className="text-muted tnum" style={{ fontSize: 12 }}>{Math.round((etapas / total) * 100)}% no total</span>}
      </span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {trilhas.map(t => <CartaoTrilha key={t} m={t} sub atual={atual === t} r={resumos?.[t]} escolher={escolher} />)}
      </div>
    </div>
  );
}

/** As 7 áreas (Linguagens com as 3 línguas), com o progresso de cada trilha. */
export function ListaMaterias({ atual, resumos, escolher }: { atual: Materia; resumos: Resumos; escolher: (m: Materia) => void }) {
  return <>{AREAS.map(a => <GrupoArea key={a.id} a={a} atual={atual} resumos={resumos} escolher={escolher} />)}</>;
}

const FOCAVEIS = 'button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])';

export function SeletorMateria({ atual, resumos, onEscolher, onAbrir }: { atual: Materia; resumos: Resumos; onEscolher: (m: Materia) => void; onAbrir?: () => void }) {
  const [aberto, setAberto] = useState(false), [saindo, setSaindo] = useState(false);
  const gatilho = useRef<HTMLButtonElement>(null), painel = useRef<HTMLDivElement>(null);
  const escolha = useRef<Materia | null>(null), comHistorico = useRef(false);
  const tituloId = useId();
  const t = MATERIAS[atual];

  // fecha com animação; aplica a escolha (se houver) e devolve o foco ao botão
  const terminar = useCallback(() => {
    const reduzido = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSaindo(true);
    window.setTimeout(() => {
      setAberto(false); setSaindo(false);
      const m = escolha.current; escolha.current = null;
      if (m && m !== atual) onEscolher(m);
      gatilho.current?.focus();
    }, reduzido ? 0 : 180);
  }, [atual, onEscolher]);

  // o "voltar" do celular fecha o painel: uma entrada no histórico ao abrir
  const fechar = useCallback(() => {
    if (comHistorico.current) { comHistorico.current = false; history.back(); } // o popstate chama terminar()
    else terminar();
  }, [terminar]);

  const abrir = () => {
    onAbrir?.();
    setAberto(true);
    try { history.pushState({ ...(history.state ?? {}), seletorMateria: true }, ''); comHistorico.current = true; } catch { comHistorico.current = false; }
  };

  useEffect(() => {
    if (!aberto) return;
    const aoVoltar = () => { if (saindo) return; comHistorico.current = false; terminar(); };
    window.addEventListener('popstate', aoVoltar);
    return () => window.removeEventListener('popstate', aoVoltar);
  }, [aberto, saindo, terminar]);

  // foco inicial no cartão da matéria atual, trava a rolagem do fundo e prende o Tab dentro do painel
  useEffect(() => {
    if (!aberto) return;
    const p = painel.current;
    (p?.querySelector<HTMLElement>('[aria-current="true"]') ?? p?.querySelector<HTMLElement>(FOCAVEIS))?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
      if (e.key !== 'Tab' || !p) return;
      const f = [...p.querySelectorAll<HTMLElement>(FOCAVEIS)];
      if (!f.length) return;
      const [ini, fim] = [f[0], f[f.length - 1]];
      if (e.shiftKey && document.activeElement === ini) { e.preventDefault(); fim.focus(); }
      else if (!e.shiftKey && document.activeElement === fim) { e.preventDefault(); ini.focus(); }
    };
    document.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('keydown', tecla); document.body.style.overflow = overflow; };
  }, [aberto, fechar]);

  const escolher = (m: Materia) => { escolha.current = m; fechar(); };

  return (
    <>
      <button ref={gatilho} type="button" className="sm-gatilho" onClick={abrir} aria-haspopup="dialog" aria-expanded={aberto}
        aria-label={`Matéria: ${t.nome}. Trocar matéria`} style={{ ['--c' as string]: `var(--${atual})` }}>
        <SeloMateria m={atual} size={34} />
        <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }}>
          <span className="text-muted" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase' }}>Matéria</span>
          <strong style={{ fontSize: 17, lineHeight: 1.2 }}>{t.nome}</strong>
        </span>
        <Icon name="chevron-down" size={18} style={{ marginLeft: 4 }} />
      </button>
      {aberto && createPortal(
        <div className="sm-fundo" data-saindo={saindo || undefined} onMouseDown={e => { if (e.target === e.currentTarget) fechar(); }}>
          <div ref={painel} className="sm-painel" role="dialog" aria-modal="true" aria-labelledby={tituloId}>
            <span className="sm-alca" aria-hidden />
            <header style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 id={tituloId} style={{ margin: 0, fontSize: 20, flex: 1 }}>Escolha a matéria</h2>
              <button type="button" className="btn btn-ghost btn-icon" onClick={fechar} aria-label="Fechar"><Icon name="x" /></button>
            </header>
            <div className="sm-lista">
              <ListaMaterias atual={atual} resumos={resumos} escolher={escolher} />
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
