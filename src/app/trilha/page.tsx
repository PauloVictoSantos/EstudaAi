'use client';
// Trilha (seção 6.5.2): Matéria > Ano > Módulo > Lição. Um seletor (SeletorMateria) troca a matéria; a trilha
// escolhida é carregada sob demanda. Celular: caminho em zigue-zague. Desktop: caminho + detalhe do módulo à direita.
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppShell, api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { isMateria, MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';
import { Toast } from '@/components/motion';
import { lembrarMateria, materiaLembrada, SeletorMateria } from '@/components/trilha/SeletorMateria';
import type { ResumoTrilha } from '@/lib/trilha/resumoTrilhas';
import { LessonNode, type EstadoNoLicao } from '@/components/trilha/LessonNode';
import { Coroas } from '@/components/trilha/Resumo';
import { Esqueleto, useProntoSemPiscar } from '@/components/skeletons';
import { TrilhaSkeleton } from '@/components/skeletons/telas';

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

function Chefao({ md, m }: { md: Modulo; m: M }) {
  const ok = md.chefao.status === 'disponivel' || md.chefao.status === 'vencido';
  const corpo = (
    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <Icon name="swords" size={22} />
      <span style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}><strong>Chefão · {md.titulo}</strong>
        <span style={{ fontSize: 12, opacity: 0.85 }}>{md.chefao.status === 'vencido' ? `${'★'.repeat(md.chefao.estrelas)}${'☆'.repeat(3 - md.chefao.estrelas)} · refazer` : md.chefao.status === 'amanha' ? 'nova tentativa amanhã' : md.chefao.status === 'disponivel' ? '15 questões' : `libera com as ${md.total} lições`}</span></span>
    </span>
  );
  return ok ? <Link href={`/chefao/${md.id}`} className="btn-principal" style={{ ['--cor' as string]: `var(--${m})`, width: 'auto', paddingInline: 18 }}>{corpo}</Link>
    : <span className="btn-principal" style={{ ['--cor' as string]: 'var(--line)', color: 'var(--color-muted)', width: 'auto', paddingInline: 18, cursor: 'default' }}>{corpo}</span>;
}

function Caminho({ mods, m, aoEscolher, avisar }: { mods: Modulo[]; m: M; aoEscolher?: (id: string) => void; avisar: Avisar }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {mods.map((md, i) => (<div key={md.id} style={{ display: 'contents' }}>
        {(i === 0 || mods[i - 1].ano !== md.ano) && <h2 style={{ margin: i ? '16px 0 0' : 0, fontSize: 20 }}>Ano {md.ano}</h2>}
        <section aria-labelledby={`t-${md.id}`} style={{ opacity: md.liberado ? 1 : 0.6 }}>
          <header style={{ position: 'sticky', top: 'var(--top-h)', zIndex: 5, padding: '10px 12px', borderRadius: 14, background: md.liberado ? `var(--${m})` : 'var(--line)', color: md.liberado ? 'var(--texto-sobre-materia)' : 'inherit', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ flex: 1, minWidth: 0 }}><span style={{ fontSize: 12, fontWeight: 700, opacity: 0.85 }}>Ano {md.ano} · Módulo {md.posicao}</span><strong id={`t-${md.id}`} style={{ display: 'block' }}>{md.titulo}</strong></span>
            <span className="tnum" style={{ fontSize: 13, fontWeight: 700 }}>{md.concluidas}/{md.total}</span>
            {md.publicadas > 0 && <Link href={`/praticar?ref=mod:${md.id}&rotulo=${encodeURIComponent(md.titulo)}`} className="btn btn-ghost btn-icon" style={{ color: 'inherit' }} aria-label={`Só exercícios de ${md.titulo}`} title="Só exercícios"><Icon name="target" /></Link>}
            {aoEscolher && <button className="btn btn-ghost btn-icon so-desktop" style={{ color: 'inherit' }} onClick={() => aoEscolher(md.id)} aria-label={`Detalhes de ${md.titulo}`}><Icon name="info" /></button>}
          </header>
          {md.liberado || md.concluidas ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '18px 0', alignItems: 'center' }}>
              {md.licoes.map((l, i) => (
                <div key={l.posicao} style={{ display: 'flex', alignItems: 'center', gap: 12, transform: `translateX(${Math.round(Math.sin(i * 0.9) * 60)}px)` }}>
                  <No l={l} m={m} avisar={avisar} />
                  <span style={{ display: 'flex', flexDirection: 'column', width: 140, fontSize: 13 }}>
                    <span style={{ fontWeight: l.atual ? 800 : 600 }}>{l.titulo}{l.atual && <span style={{ color: `var(--${m})` }}> ◀ você</span>}</span>
                  </span>
                </div>
              ))}
              <Chefao md={md} m={m} />
            </div>
          ) : <p className="text-muted" style={{ fontSize: 14, padding: '8px 12px' }}><Icon name="lock" size={14} /> Libera com pelo menos 1 estrela no chefão do módulo anterior, ou use &quot;Liberar todas as lições&quot; lá em cima.</p>}
        </section>
      </div>))}
    </div>
  );
}

function Detalhe({ md, m }: { md: Modulo; m: M }) {
  return (
    <div className="cartao" style={{ position: 'sticky', top: 'calc(var(--top-h) + 8px)' }}>
      <span className="text-muted" style={{ fontSize: 12, fontWeight: 700 }}>{NOME[m]} · Ano {md.ano} · Módulo {md.posicao}</span>
      <h3 style={{ margin: 0, fontSize: 22 }}>{md.titulo}</h3>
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
      <Link href={`/praticar?ref=mod:${md.id}&rotulo=${encodeURIComponent(md.titulo)}`} className="btn btn-secondary" style={{ justifyContent: 'center' }}><Icon name="target" size={16} />Treinar este módulo (só exercícios)</Link>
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
  const prontoMods = useProntoSemPiscar(!!mods);
  const modSel = useMemo(() => {
    if (!mods) return null;
    return mods.find(x => x.id === sel) ?? mods.find(md => md.licoes.some(l => l.atual)) ?? mods[0] ?? null;
  }, [mods, sel]);

  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 1100, width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          <span style={{ flex: '1 1 auto', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h1 className="sr-only">Trilha</h1>
            <SeletorMateria atual={m} resumos={resumos} onEscolher={escolher} onAbrir={atualizarResumos} />
          </span>
          <Link href={`/praticar?m=${m}`} className="btn btn-secondary"><Icon name="target" size={16} />Só exercícios</Link>
          <button className="btn btn-secondary" aria-pressed={maratona} onClick={async () => { await api('/api/config', { method: 'PUT', json: { prefs: { maratona: !maratona } } }); setMaratona(!maratona); }}
            title="Maratona: várias lições da mesma matéria no mesmo dia; ao terminar uma, a próxima já aparece" style={{ borderColor: maratona ? 'var(--xp)' : undefined }}>
            <Icon name="flame" size={16} fill={maratona ? 'var(--xp)' : 'none'} style={{ color: maratona ? 'var(--xp)' : undefined }} />{maratona ? 'Maratona ligada' : 'Modo maratona'}
          </button>
          <button className="btn btn-secondary" aria-pressed={livre} onClick={async () => { await api('/api/config', { method: 'PUT', json: { prefs: { livre: !livre } } }); setDados({}); await carregar(m); atualizarResumos(); }}
            title="Livre: abre qualquer lição, sem precisar concluir a anterior" style={{ borderColor: livre ? 'var(--warn)' : undefined, color: livre ? 'var(--warn)' : undefined }}>
            <Icon name={livre ? 'lock' : 'zap'} size={16} />{livre ? 'Voltar à ordem da trilha' : 'Liberar todas as lições'}
          </button>
        </div>
        {erro ? <div className="cartao" role="alert"><strong>Não consegui carregar a trilha.</strong><span className="text-muted">{erro}</span><button className="btn btn-secondary" onClick={() => carregar(m)}>Tentar de novo</button></div>
          : !prontoMods || !mods ? <Esqueleto rotulo={`Carregando ${NOME[m]}…`}><TrilhaSkeleton /></Esqueleto> : (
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
