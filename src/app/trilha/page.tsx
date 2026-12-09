'use client';
// Trilha (seção 6.5.2): Matéria > Módulo > Lição. Um seletor (SeletorMateria) troca a matéria; a trilha
// escolhida é carregada sob demanda. Celular: caminho em zigue-zague. Desktop: caminho + detalhe do módulo à direita.
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell, api, useStatus } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { cor, isMateria, MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';
import { Toast } from '@/components/motion';
import { lembrarMateria, materiaLembrada, SeletorMateria } from '@/components/trilha/SeletorMateria';
import type { ResumoTrilha } from '@/lib/trilha/resumoTrilhas';
import { Coroas } from '@/components/trilha/Resumo';
import { NoCaminho, type EstadoNo } from '@/components/trilha/NoCaminho';
import { CabecalhoCurso, LateralCurso } from '@/components/trilha/CursoDesktop';
import { Chefao, statusDaLicao, type Licao, type Modulo } from '@/components/trilha/partesModulo';
import { EstadoCarregando, EstadoErro } from '@/components/Estados';

type M = Materia;
const NOME = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].nome])) as Record<M, string>;

const MSG_BLOQUEADA = 'Conclua a lição anterior para desbloquear';
type Avisar = (msg: string) => void;


function Caminho({ mods, m, aoEscolher, avisar }: { mods: Modulo[]; m: M; aoEscolher?: (id: string) => void; avisar: Avisar }) {
  // só uma lição é a atual na trilha toda (a Gota fica nela): a primeira marcada como atual, na ordem dos módulos
  const modAtual = mods.find(md => md.licoes.some(l => l.atual))?.id;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, ['--cor-materia' as string]: cor(m) }}>
      {mods.map((md, i) => (<div key={md.id} style={{ display: 'contents' }}>
        <section aria-labelledby={`t-${md.id}`}>
          {/* DS: cabeçalho da unidade = cartão branco com borda e base verdes, texto centralizado */}
          <header style={{ position: 'sticky', top: 'var(--top-h)', zIndex: 5, padding: '12px 16px', borderRadius: 20, background: 'var(--surface-card)',
            border: `2px solid ${md.liberado ? 'var(--cor-materia)' : 'var(--border-default)'}`, boxShadow: `0 4px 0 ${md.liberado ? 'color-mix(in srgb, var(--cor-materia) 78%, #000)' : 'var(--border-default)'}`,
            display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 40, flexShrink: 0 }} aria-hidden />
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 2 }}>
              <span style={{ fontSize: 13, fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase', color: md.liberado ? 'var(--cor-materia)' : 'var(--text-secondary)' }}>Módulo {md.posicao} · {md.concluidas}/{md.total}</span>
              <Link href={`/trilha/modulo/${md.id}?m=${m}`} id={`t-${md.id}`} style={{ fontSize: 18, lineHeight: '24px', fontWeight: 800, color: md.liberado ? 'var(--text-heading)' : 'var(--text-secondary)', textDecoration: 'none' }}>{md.titulo} <Icon name="chevron-right" size={16} style={{ verticalAlign: '-2px' }} /></Link>
            </span>
            <span style={{ display: 'flex', flexShrink: 0, minWidth: 40, justifyContent: 'flex-end' }}>
              {aoEscolher && <button className="btn btn-ghost btn-sm btn-icon so-desktop" onClick={() => aoEscolher(md.id)} aria-label={`Detalhes de ${md.titulo}`}><Icon name="info" size={18} /></button>}
            </span>
          </header>
          {md.liberado || md.concluidas ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 36, padding: '28px 0', alignItems: 'center' }}>
              {md.licoes.map((l0, i) => {
                const l = { ...l0, atual: l0.atual && md.id === modAtual };
                // DS PathMap: o nó desliza numa onda de um lado ao outro; o texto fica do lado com mais espaço,
                // colado no nó (gap 16, até 170 px). A Gota fica sentada em cima da lição atual (dentro do nó).
                const off = Math.round(Math.sin(i * 0.85) * 80), st = statusDaLicao(l), noEsquerda = off < 0;
                const recuo = `max(8px, calc(50% - 52px - ${Math.abs(off)}px))`;
                const estado: EstadoNo = l.status === 'em_producao' ? 'embreve' : l.status === 'bloqueada' ? 'bloqueada' : l.rachada ? 'revisar' : l.atual ? 'atual' : l.coroas > 0 ? 'feita' : 'aberta';
                const fechado = estado === 'bloqueada' || estado === 'embreve';
                return (
                  <div key={l.posicao} style={{ width: '100%', maxWidth: 460, marginTop: l.atual ? 64 : 0, display: 'flex', flexDirection: noEsquerda ? 'row' : 'row-reverse', alignItems: 'center', gap: 16,
                    paddingLeft: noEsquerda ? recuo : 8, paddingRight: noEsquerda ? 8 : recuo, boxSizing: 'border-box' }}>
                    <NoCaminho estado={estado} href={l.id && !fechado ? `/licao/${l.id}` : undefined} label={`Lição ${l.posicao}: ${l.titulo} (${st.texto})`}
                      onPress={fechado ? () => avisar(estado === 'embreve' ? 'Esta lição ainda está sendo preparada' : MSG_BLOQUEADA) : undefined} />
                    <span style={{ maxWidth: 170, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, textAlign: noEsquerda ? 'left' : 'right' }}>
                      <span style={{ fontSize: 16, lineHeight: '21px', fontWeight: 800, color: fechado ? 'var(--text-secondary)' : 'var(--text-heading)', textWrap: 'balance' }}>{l.titulo}</span>
                      <span style={{ fontSize: 13, lineHeight: '18px', fontWeight: 700, color: st.cor }}>{st.texto}</span>
                      {l.coroas > 0 && !l.atual && <span style={{ display: 'flex', justifyContent: noEsquerda ? 'flex-start' : 'flex-end' }}><Coroas n={l.coroas} size={12} /></span>}
                    </span>
                  </div>
                );
              })}
              <Chefao md={md} />
            </div>
          ) : <p className="text-muted" style={{ fontSize: 14, fontWeight: 600, padding: '12px 4px' }}><Icon name="lock" size={14} /> Libera com pelo menos 1 estrela no chefão do módulo anterior.</p>}
        </section>
      </div>))}
    </div>
  );
}

function Detalhe({ md, m }: { md: Modulo; m: M }) {
  return (
    <div className="card">
      <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>{NOME[m]} · Módulo {md.posicao}</span>
      <h3 style={{ margin: 0, font: 'var(--text-h4)', color: 'var(--text-heading)' }}>{md.titulo}</h3>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ flex: 1, height: 8, borderRadius: 999, background: 'var(--border-default)', overflow: 'hidden' }}><span style={{ display: 'block', height: '100%', width: `${md.total ? (md.concluidas / md.total) * 100 : 0}%`, background: 'var(--color-primary)', borderRadius: 999 }} /></span>
        <span className="tnum" style={{ fontSize: 12, fontWeight: 800, color: 'var(--color-success-text)' }}>{md.concluidas}/{md.total}</span>
      </span>
      {md.descricao && <p style={{ margin: 0 }} className="text-muted">{md.descricao}</p>}
      {md.projeto && <p style={{ margin: 0, fontSize: 14 }}><Icon name="code" size={14} /> Projeto: <strong>{md.projeto}</strong></p>}
      {md.cenario && <p style={{ margin: 0, fontSize: 14 }}><Icon name="message-circle" size={14} /> Conversa: <strong>{md.cenario}</strong></p>}
      <strong style={{ fontSize: 14 }}>Lições ({md.concluidas}/{md.total} · {md.publicadas} publicadas)</strong>
      <ol style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 340, overflow: 'auto' }}>
        {md.licoes.map(l => (
          <li key={l.posicao} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}>
            <Icon name={l.status === 'dominada' || l.status === 'concluida' ? 'circle-check' : l.status === 'em_producao' ? 'hourglass' : l.status === 'bloqueada' ? 'lock' : 'circle'} size={16} style={{ color: l.status === 'concluida' || l.status === 'dominada' ? 'var(--ok-forte)' : 'var(--color-muted)' }} />
            {l.id && l.status !== 'bloqueada' ? <Link href={`/licao/${l.id}`} style={{ flex: 1 }}>{l.posicao}. {l.titulo}</Link> : <span style={{ flex: 1 }} className={l.status === 'em_producao' ? 'text-muted' : ''}>{l.posicao}. {l.titulo}</span>}
            {l.precisao != null && <span className="text-muted tnum" style={{ fontSize: 12 }}>{Math.round(l.precisao * 100)}%</span>}
          </li>
        ))}
      </ol>
      <strong style={{ fontSize: 14 }}>Habilidades</strong>
      {md.habilidades.map(h => (
        <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, alignItems: 'center' }}>
          <span>{h.nome}</span><span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Coroas n={h.coroas} /><Link href={`/treino/${encodeURIComponent(h.id)}`} aria-label={`Treinar ${h.nome}`} title="Treinar"><Icon name="target" size={16} /></Link></span>
        </div>
      ))}
      <Link href={`/trilha/modulo/${md.id}?m=${m}`} className="btn btn-secondary">Ver módulo</Link>
      <Link href={`/praticar?ref=mod:${md.id}&rotulo=${encodeURIComponent(md.titulo)}`} className="btn btn-outline"><Icon name="target" size={16} />Treinar este módulo</Link>
      <Chefao md={md} />
    </div>
  );
}

function TrilhaConteudo() {
  const busca = useSearchParams(), router = useRouter();
  const daUrl = busca.get('m');
  const m = (isMateria(daUrl) ? daUrl : 'mat') as M;
  // cada trilha é carregada só quando aberta (cache por matéria)
  const [dados, setDados] = useState<Partial<Record<M, Modulo[]>>>({});
  const [resumos, setResumos] = useState<Partial<Record<M, ResumoTrilha>> | null>(null);
  const [erro, setErro] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [aviso, setAviso] = useState(''), tAviso = useRef<number>(undefined);
  const avisar = useCallback((msg: string) => { setAviso(msg); clearTimeout(tAviso.current); tAviso.current = window.setTimeout(() => setAviso(''), 2800); }, []);

  // sem ?m na URL: volta para a última matéria escolhida neste aparelho
  useEffect(() => {
    if (isMateria(daUrl)) { lembrarMateria(daUrl); return; }
    const lembrada = materiaLembrada();
    if (lembrada && lembrada !== 'mat') router.replace(`/trilha?m=${lembrada}`, { scroll: false });
  }, [daUrl, router]);
  // /licao/<id> bloqueada pela URL volta para cá com ?bloqueada=1
  useEffect(() => {
    if (busca.get('bloqueada') !== '1') return;
    avisar(MSG_BLOQUEADA);
    router.replace(`/trilha?m=${m}`, { scroll: false });
  }, [busca, avisar, router, m]);

  const carregar = useCallback(async (mat: M) => {
    setErro('');
    try {
      const d = await api<{ materias: Record<M, Modulo[]>}>(`/api/trilha?m=${mat}`);
      setDados(old => ({ ...old, [mat]: d.materias[mat] }));
    } catch (e) { setErro((e as Error).message || 'Não consegui carregar a trilha.'); }
  }, []);
  useEffect(() => { if (!dados[m]) carregar(m); }, [m, dados, carregar]);
  const atualizarResumos = useCallback(() => { api<{ trilhas: Record<M, ResumoTrilha> }>('/api/trilha/resumo').then(r => setResumos(r.trilhas)).catch(() => {}); }, []);
  useEffect(() => { atualizarResumos(); }, [atualizarResumos]);

  const escolher = useCallback((x: M) => { lembrarMateria(x); setSel(null); router.replace(`/trilha?m=${x}`, { scroll: false }); window.scrollTo({ top: 0 }); }, [router]);
  const mods = dados[m];
  const modSel = useMemo(() => {
    if (!mods) return null;
    return mods.find(x => x.id === sel) ?? mods.find(md => md.licoes.some(l => l.atual)) ?? mods[0] ?? null;
  }, [mods, sel]);

  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 1100, width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
          <span style={{ flex: '1 1 auto', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 26, lineHeight: '32px', fontWeight: 900, color: 'var(--text-heading)' }}>Trilhas</h1>
            <SeletorMateria atual={m} resumos={resumos} onEscolher={escolher} onAbrir={atualizarResumos} />
          </span>
        </div>
        {erro ? <EstadoErro titulo="Não consegui carregar a trilha" detalhe={erro} onTentar={() => carregar(m)} />
          : !mods ? <EstadoCarregando rotulo={`Carregando ${NOME[m]}`} forma="caminho" itens={6} /> : (
          <>
            <CabecalhoCurso m={m} mods={mods} resumo={resumos?.[m]} />
            <div className="trilha-grade">
              <section className="trilha-caminho" aria-label={`Caminho de ${NOME[m]}`}><Caminho key={m} mods={mods} m={m} avisar={avisar} aoEscolher={setSel} /></section>
              <div className="so-desktop"><LateralCurso>{modSel && <Detalhe md={modSel} m={m} />}</LateralCurso></div>
            </div>
          </>
        )}
      </main>
      <Toast message={aviso} />
    </AppShell>
  );
}

export default function TrilhaPage() { return <Suspense><TrilhaConteudo /></Suspense>; }
