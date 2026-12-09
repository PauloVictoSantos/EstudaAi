'use client';
// Trilha (seção 6.5.2): Matéria > Ano > Módulo > Lição. Um seletor (SeletorMateria) troca a matéria; a trilha
// escolhida é carregada sob demanda. Celular: caminho em zigue-zague. Desktop: caminho + detalhe do módulo à direita.
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell, api, useStatus } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { isMateria, MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';
import { Toast } from '@/components/motion';
import { lembrarMateria, materiaLembrada, SeletorMateria } from '@/components/trilha/SeletorMateria';
import type { ResumoTrilha } from '@/lib/trilha/resumoTrilhas';
import { LessonNode, type EstadoNoLicao } from '@/components/trilha/LessonNode';
import { Coroas } from '@/components/trilha/Resumo';

type M = Materia;
interface Licao { id: string | null; posicao: number; titulo: string; icone: string; etapas: number; status: 'bloqueada' | 'disponivel' | 'concluida' | 'dominada' | 'em_producao'; atual: boolean; rachada: boolean; coroas: number; minutos: number; precisao: number | null }
interface Modulo { id: string; ano: number; posicao: number; titulo: string; descricao: string | null; projeto: string | null; cenario: string | null; liberado: boolean; licoes: Licao[]; concluidas: number; total: number; publicadas: number; chefao: { status: 'bloqueado' | 'disponivel' | 'vencido' | 'amanha'; estrelas: number }; habilidades: { id: string; nome: string; coroas: number }[] }
const NOME = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].nome])) as Record<M, string>;
const DESC: Record<Licao['status'], string> = { bloqueada: 'bloqueada', disponivel: 'disponível', concluida: 'concluída', dominada: 'dominada', em_producao: 'em produção' };

const MSG_BLOQUEADA = 'Conclua a lição anterior para desbloquear';
type Avisar = (msg: string) => void;
const estadoDoNo = (l: Licao): EstadoNoLicao => l.status === 'em_producao' ? 'soon' : l.status === 'bloqueada' ? 'locked' : l.atual ? 'current' : l.coroas > 0 ? 'completed' : 'available';

function No({ l, m, compacto = false, avisar }: { l: Licao; m: M; compacto?: boolean; avisar: Avisar }) {
  const estado = estadoDoNo(l);
  return (
    <LessonNode icon={l.icone} completedSteps={l.etapas} crowns={l.coroas} state={estado} href={l.id ? `/licao/${l.id}` : undefined} cor={`var(--${m})`}
      label={`Lição ${l.posicao}: ${l.titulo} (${DESC[l.status]})`} title={l.titulo} compacto={compacto} memoria={l.id ?? undefined} rachada={l.rachada}
      onPress={estado === 'locked' ? () => avisar(MSG_BLOQUEADA) : estado === 'soon' ? () => avisar('Esta lição ainda está sendo preparada') : undefined} />
  );
}

/** Status curto ao lado do nó (DS PathMap): texto e cor por estado. */
function statusDaLicao(l: Licao): { texto: string; cor: string } {
  if (l.status === 'em_producao') return { texto: 'Em produção', cor: 'var(--text-secondary)' };
  if (l.status === 'bloqueada') return { texto: 'Bloqueada', cor: 'var(--text-secondary)' };
  if (l.rachada) return { texto: `Revisar · ${l.minutos} min`, cor: 'var(--color-warning-text)' };
  if (l.atual) return { texto: `Em andamento · ${l.etapas}/3`, cor: 'var(--color-info-text)' };
  if (l.coroas > 0) return { texto: l.status === 'dominada' ? 'Dominada' : 'Concluída', cor: 'var(--color-success-text)' };
  return { texto: 'Disponível', cor: 'var(--color-success-text)' };
}

/** Avaliação do módulo (chefão), no fim do caminho: cartão no estilo do DS ("Avaliação da unidade"). */
function Chefao({ md }: { md: Modulo; m: M }) {
  const ok = md.chefao.status === 'disponivel' || md.chefao.status === 'vencido';
  const raios = useStatus()?.energia ? ' · usa 3 raios' : ''; // DS: custo da avaliação do módulo
  const sub = md.chefao.status === 'vencido' ? `${'★'.repeat(md.chefao.estrelas)}${'☆'.repeat(3 - md.chefao.estrelas)} · refazer`
    : md.chefao.status === 'amanha' ? 'Nova tentativa amanhã' : md.chefao.status === 'disponivel' ? `15 questões${raios}` : `Libera com as ${md.total} lições`;
  const corpo = (
    <>
      <span style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 16, display: 'grid', placeItems: 'center', background: ok ? 'var(--yellow-50)' : 'var(--surface-sunken)', color: ok ? 'var(--yellow-800)' : 'var(--text-secondary)' }}>
        <Icon name={ok ? 'swords' : 'lock'} size={24} />
      </span>
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'left' }}>
        <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: ok ? 'var(--color-warning-text)' : 'var(--text-secondary)' }}>Avaliação do módulo</span>
        <strong style={{ fontSize: 16, color: ok ? 'var(--text-heading)' : 'var(--text-secondary)' }}>Chefão · {md.titulo}</strong>
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>{sub}</span>
      </span>
      {ok && <Icon name="chevron-right" />}
    </>
  );
  const estilo = { flexDirection: 'row' as const, alignItems: 'center', gap: 14, padding: 14, width: '100%', maxWidth: 420 };
  return ok ? <Link href={`/chefao/${md.id}`} className="card card-acao" style={{ ...estilo, borderColor: 'var(--yellow-500)', boxShadow: '0 4px 0 var(--yellow-600)' }}>{corpo}</Link>
    : <div className="card" style={{ ...estilo, background: 'var(--bg-subtle)' }} aria-disabled>{corpo}</div>;
}

function Caminho({ mods, m, aoEscolher, avisar }: { mods: Modulo[]; m: M; aoEscolher?: (id: string) => void; avisar: Avisar }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {mods.map((md, i) => (<div key={md.id} style={{ display: 'contents' }}>
        {(i === 0 || mods[i - 1].ano !== md.ano) && <h2 style={{ margin: i ? '16px 0 0' : 0, font: 'var(--text-h4)', color: 'var(--text-heading)' }}>Ano {md.ano}</h2>}
        <section aria-labelledby={`t-${md.id}`}>
          {/* DS: cabeçalho da unidade = cartão branco com borda e base verdes, texto centralizado */}
          <header style={{ position: 'sticky', top: 'var(--top-h)', zIndex: 5, padding: '12px 16px', borderRadius: 20, background: 'var(--surface-card)',
            border: `2px solid ${md.liberado ? 'var(--color-primary)' : 'var(--border-default)'}`, boxShadow: `0 4px 0 ${md.liberado ? 'var(--color-primary-edge)' : 'var(--border-default)'}`,
            display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 40, flexShrink: 0 }} aria-hidden />
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 2 }}>
              <span style={{ fontSize: 13, fontWeight: 900, letterSpacing: '0.08em', textTransform: 'uppercase', color: md.liberado ? 'var(--color-success-text)' : 'var(--text-secondary)' }}>Módulo {md.posicao} · {md.concluidas}/{md.total}</span>
              <strong id={`t-${md.id}`} style={{ fontSize: 18, lineHeight: '24px', fontWeight: 800, color: md.liberado ? 'var(--text-heading)' : 'var(--text-secondary)' }}>{md.titulo}</strong>
            </span>
            <span style={{ display: 'flex', flexShrink: 0, minWidth: 40, justifyContent: 'flex-end' }}>
              {md.publicadas > 0 && <Link href={`/praticar?ref=mod:${md.id}&rotulo=${encodeURIComponent(md.titulo)}`} className="btn btn-ghost btn-sm btn-icon" aria-label={`Só exercícios de ${md.titulo}`} title="Só exercícios"><Icon name="target" size={18} /></Link>}
              {aoEscolher && <button className="btn btn-ghost btn-sm btn-icon so-desktop" onClick={() => aoEscolher(md.id)} aria-label={`Detalhes de ${md.titulo}`}><Icon name="info" size={18} /></button>}
            </span>
          </header>
          {md.liberado || md.concluidas ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '24px 0', alignItems: 'center' }}>
              {md.licoes.map((l, i) => {
                // DS PathMap: zigue-zague, com o nome e o status do lado de fora do caminho
                const esquerda = i % 2 === 0, st = statusDaLicao(l);
                return (
                  <div key={l.posicao} style={{ display: 'flex', flexDirection: esquerda ? 'row' : 'row-reverse', alignItems: 'center', gap: 14, width: '100%', maxWidth: 420,
                    paddingLeft: esquerda ? `${16 + Math.round(Math.abs(Math.sin(i * 0.9)) * 70)}px` : 16, paddingRight: esquerda ? 16 : `${16 + Math.round(Math.abs(Math.sin(i * 0.9)) * 70)}px` }}>
                    <No l={l} m={m} avisar={avisar} />
                    <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1, textAlign: esquerda ? 'left' : 'right' }}>
                      <span style={{ fontSize: 15, lineHeight: '20px', fontWeight: 800, color: l.status === 'bloqueada' ? 'var(--text-secondary)' : 'var(--text-heading)' }}>{l.titulo}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: st.cor }}>{st.texto}</span>
                    </span>
                  </div>
                );
              })}
              <Chefao md={md} m={m} />
            </div>
          ) : <p className="text-muted" style={{ fontSize: 14, fontWeight: 600, padding: '12px 4px' }}><Icon name="lock" size={14} /> Libera com pelo menos 1 estrela no chefão do módulo anterior, ou use &quot;Liberar todas as lições&quot; lá em cima.</p>}
        </section>
      </div>))}
    </div>
  );
}

function Detalhe({ md, m }: { md: Modulo; m: M }) {
  return (
    <div className="card" style={{ position: 'sticky', top: 'calc(var(--top-h) + 8px)' }}>
      <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>{NOME[m]} · Ano {md.ano} · Módulo {md.posicao}</span>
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
      <Link href={`/praticar?ref=mod:${md.id}&rotulo=${encodeURIComponent(md.titulo)}`} className="btn btn-outline"><Icon name="target" size={16} />Treinar este módulo</Link>
      <Chefao md={md} m={m} />
    </div>
  );
}

function TrilhaConteudo() {
  const busca = useSearchParams(), router = useRouter();
  const daUrl = busca.get('m');
  const m = (isMateria(daUrl) ? daUrl : 'mat') as M;
  // cada trilha é carregada só quando aberta (cache por matéria)
  const [dados, setDados] = useState<Partial<Record<M, Modulo[]>>>({}), [livre, setLivre] = useState(false), [maratona, setMaratona] = useState(false);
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
      const d = await api<{ materias: Record<M, Modulo[]>; livre: boolean; maratona: boolean }>(`/api/trilha?m=${mat}`);
      setDados(old => ({ ...old, [mat]: d.materias[mat] })); setLivre(d.livre); setMaratona(d.maratona);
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
          <Link href={`/praticar?m=${m}`} className="btn btn-secondary btn-sm"><Icon name="target" size={16} />Só exercícios</Link>
          <button className="btn btn-secondary btn-sm" aria-pressed={maratona} onClick={async () => { await api('/api/config', { method: 'PUT', json: { prefs: { maratona: !maratona } } }); setMaratona(!maratona); }}
            title="Maratona: várias lições da mesma matéria no mesmo dia; ao terminar uma, a próxima já aparece" style={maratona ? { ['--btn-borda' as string]: 'var(--yellow-500)', ['--btn-edge' as string]: 'var(--yellow-600)', ['--btn-ink' as string]: 'var(--yellow-800)' } : undefined}>
            <Icon name="flame" size={16} fill={maratona ? 'var(--yellow-500)' : 'none'} />{maratona ? 'Maratona ligada' : 'Modo maratona'}
          </button>
          <button className="btn btn-secondary btn-sm" aria-pressed={livre} onClick={async () => { await api('/api/config', { method: 'PUT', json: { prefs: { livre: !livre } } }); setDados({}); await carregar(m); atualizarResumos(); }}
            title="Livre: abre qualquer lição, sem precisar concluir a anterior" style={livre ? { ['--btn-borda' as string]: 'var(--yellow-500)', ['--btn-edge' as string]: 'var(--yellow-600)', ['--btn-ink' as string]: 'var(--color-warning-text)' } : undefined}>
            <Icon name={livre ? 'lock' : 'zap'} size={16} />{livre ? 'Voltar à ordem da trilha' : 'Liberar todas as lições'}
          </button>
        </div>
        {erro ? <div className="card" role="alert"><strong>Não consegui carregar a trilha.</strong><span className="text-muted">{erro}</span><button className="btn btn-secondary" onClick={() => carregar(m)}>Tentar de novo</button></div>
          : !mods ? <p className="text-muted" aria-live="polite">Carregando {NOME[m]}…</p> : (
          <div className="trilha-grade">
            <Caminho key={m} mods={mods} m={m} avisar={avisar} aoEscolher={setSel} />
            <div className="so-desktop">{modSel && <Detalhe md={modSel} m={m} />}</div>
          </div>
        )}
      </main>
      <Toast message={aviso} />
    </AppShell>
  );
}

export default function TrilhaPage() { return <Suspense><TrilhaConteudo /></Suspense>; }
