'use client';
// Lição (seção 6.5.3): leitura → exercícios → resumo. Celular: coluna única, "Não entendi" flutuante.
// Desktop: coluna de ~68 caracteres, índice à esquerda e o tutor num painel lateral.
import { use, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, atualizarStatus, FocoShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import type { Materia } from '@/lib/trilha/materias';
import { Markdown } from '@/components/trilha/Markdown';
import { Player, type Resultado, type Sessao } from '@/components/trilha/Player';
import { Resumo } from '@/components/trilha/Resumo';
import { Tutor } from '@/components/trilha/Tutor';

interface Licao { id: string; moduloId: string; materia: Materia; ano: number; posicao: number; titulo: string; objetivos: string[]; porQueImporta: string; explicacao: string; exemplo: string; resumo: string[]; minutos: number; fonte: string | null; licenca: string | null }
const SECOES = [['porque', 'Por que isso importa'], ['explicacao', 'Explicação'], ['exemplo', 'Exemplo resolvido'], ['resumo', 'Resumo']] as const;

export default function LicaoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [s, setS] = useState<(Sessao & { licao: Licao }) | null>(null), [erro, setErro] = useState('');
  const [fase, setFase] = useState<'leitura' | 'exercicios' | 'fim'>('leitura');
  const [res, setRes] = useState<Resultado | null>(null), [tutor, setTutor] = useState(false), [fimTexto, setFimTexto] = useState(false), [lido, setLido] = useState(0);
  const sentinela = useRef<HTMLDivElement>(null), router = useRouter(), jaTerminou = useRef(false);
  // próxima da mesma matéria, para emendar uma lição na outra
  const [prox, setProx] = useState<{ licao: { id: string; titulo: string; posicao: number } | null; chefao: { moduloId: string; titulo: string } | null } | null>(null);

  const iniciar = useCallback(() => {
    setS(null); setRes(null); setFase('leitura'); setErro(''); setProx(null); jaTerminou.current = false;
    api<Sessao & { licao: Licao }>('/api/trilha/execucao', { method: 'POST', json: { tipo: 'licao', ref: id } }).then(setS).catch((e: Error & { code?: string }) => {
      // aberta pela URL sem ter concluído a anterior: volta para a trilha, que mostra o aviso
      if (e.code === 'BLOQUEADA') { router.replace(`/trilha?m=${id.split('-')[0]}&bloqueada=1`); return; }
      setErro(e.message);
    });
  }, [id, router]);
  useEffect(() => { iniciar(); }, [iniciar]);
  useEffect(() => {
    if (fase !== 'leitura' || !sentinela.current) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setFimTexto(true); }, { rootMargin: '0px 0px 120px 0px' });
    o.observe(sentinela.current);
    const rolar = () => setLido(Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
    addEventListener('scroll', rolar, { passive: true });
    return () => { o.disconnect(); removeEventListener('scroll', rolar); };
  }, [fase, s]);

  const irParaExercicios = async () => {
    if (!s) return;
    if (!s.itens.length) { const r = await api<Resultado>('/api/trilha/concluir', { method: 'POST', json: { execucaoId: s.execucaoId } }); setRes(r); setFase('fim'); atualizarStatus(); return; }
    scrollTo(0, 0); setFase('exercicios');
  };

  useEffect(() => {
    if (fase !== 'fim' || !res || res.concluida === false || !s) return;
    api<NonNullable<typeof prox>>(`/api/trilha/proxima?m=${s.licao.materia}`).then(setProx).catch(() => {});
  }, [fase, res, s]);

  if (erro) return <FocoShell sair="/trilha"><div className="cartao" role="alert"><strong>Não deu para abrir esta lição</strong><span>{erro}</span><Link className="btn btn-secondary" href="/trilha">Ver a trilha</Link></div></FocoShell>;
  if (!s) return <FocoShell sair="/trilha"><p className="text-muted">Abrindo a lição…</p></FocoShell>;
  const l = s.licao, cor = `var(--${l.materia})`, ingles = l.materia === 'ing';

  if (fase === 'exercicios') return <Player sessao={s} sair={`/trilha?m=${l.materia}`} titulo={`L${l.posicao} · ${l.titulo}`} onFim={r => {
    // chega duas vezes numa lição online: a prévia (na hora) e o resultado salvo pelo servidor
    const previa = !!r.previa;
    setRes(r);
    setFase('fim');
    if (previa || !jaTerminou.current) scrollTo(0, 0);
    jaTerminou.current = true;
    if (!previa) { atualizarStatus(); if (r.concluida !== false) import('@/lib/offline-trilha').then(m => m.aposConcluir(l.id)).catch(() => {}); }
  }} />;
  if (fase === 'fim' && res) return (
    <FocoShell sair="/hoje">
      <Resumo r={res} cor={cor} titulo={res.concluida === false ? 'Quase lá!' : 'Lição concluída!'} acoes={<>
        {prox?.licao && prox.licao.id !== l.id
          ? <Link href={`/licao/${prox.licao.id}`} className="btn-principal" style={{ ['--cor' as string]: cor }}>PRÓXIMA LIÇÃO · L{prox.licao.posicao} {prox.licao.titulo}</Link>
          : prox?.chefao && <Link href={`/chefao/${prox.chefao.moduloId}`} className="btn-principal" style={{ ['--cor' as string]: cor }}>ENFRENTAR O CHEFÃO</Link>}
        <Link href="/hoje" className={prox?.licao || prox?.chefao ? 'btn btn-secondary' : 'btn-principal'} style={{ ['--cor' as string]: cor, ...(prox?.licao || prox?.chefao ? { minHeight: 48, justifyContent: 'center' } : {}) }}>{prox?.licao || prox?.chefao ? 'Voltar ao plano de hoje' : 'CONTINUAR O PLANO'}</Link>
        {res.concluida === false ? <button className="btn btn-secondary" onClick={iniciar} style={{ minHeight: 48, justifyContent: 'center' }}><Icon name="rotate-ccw" size={16} />Refazer a lição</button>
          : <Link href={`/trilha?m=${l.materia}`} className="btn btn-secondary" style={{ minHeight: 48, justifyContent: 'center' }}>Ver a trilha</Link>}
      </>} />
    </FocoShell>
  );

  return (
    <FocoShell sair={`/trilha?m=${l.materia}`}
      topo={<><div className="bar" style={{ flex: 1, height: 6 }} aria-hidden><div style={{ width: `${lido * 100}%`, background: cor, transition: 'width .2s' }} /></div><span className="text-muted" style={{ fontSize: 13, fontWeight: 700 }}>{l.minutos} min</span></>}
      rodape={fimTexto ? <button className="btn-principal" style={{ ['--cor' as string]: cor }} onClick={irParaExercicios}>{s.itens.length ? `IR PARA OS EXERCÍCIOS (${s.itens.length})` : 'CONCLUIR LIÇÃO'}</button> : undefined}>
      <style>{`@media(min-width:1024px){.foco-corpo:has(.licao-grade){max-width:980px}.licao-grade{display:grid!important;grid-template-columns:180px minmax(0,68ch);gap:32px;justify-content:center}}`}</style>
      <div className="licao-grade" style={{ display: 'block', ['--cor' as string]: cor }}>
        <nav aria-label="Seções da lição" className="so-desktop" style={{ position: 'sticky', top: 72, alignSelf: 'start', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14 }}>
          {SECOES.map(([k, t]) => <a key={k} href={`#${k}`} style={{ color: 'var(--color-muted)', textDecoration: 'none', padding: '4px 0' }}>{t}</a>)}
          <button className="btn btn-secondary" onClick={() => setTutor(true)} style={{ marginTop: 12 }}><Icon name="lightbulb" size={16} />Não entendi</button>
        </nav>
        <article style={{ display: 'flex', flexDirection: 'column', gap: 18 }} lang="pt-BR">
          <header>
            <span className="pilula" style={{ background: cor, color: 'var(--texto-sobre-materia)' }}>Ano {l.ano} · Lição {l.posicao}</span>
            <h1 style={{ margin: '10px 0 6px', fontSize: 'clamp(26px, 4vw, 32px)' }}>{l.titulo}</h1>
            <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--color-muted)', fontSize: 14 }}>{l.objetivos.map(o => <li key={o}>{o}</li>)}</ul>
          </header>
          {l.porQueImporta && <section id="porque" style={{ padding: '12px 16px', borderRadius: 14, background: `color-mix(in srgb, ${cor} 10%, var(--color-surface))` }}><strong style={{ fontSize: 14 }}>Por que isso importa</strong><Markdown ouvir={ingles}>{l.porQueImporta}</Markdown></section>}
          <section id="explicacao"><Markdown className="md-leitura" ouvir={ingles}>{l.explicacao}</Markdown></section>
          {l.exemplo && <section id="exemplo" className="cartao"><h2 style={{ margin: 0, fontSize: 20 }}>Exemplo resolvido</h2><Markdown className="md-leitura" ouvir={ingles}>{l.exemplo}</Markdown></section>}
          {l.resumo.length > 0 && <section id="resumo" className="cartao" style={{ borderColor: cor }}><h2 style={{ margin: 0, fontSize: 20 }}>Resumo</h2><ul style={{ margin: 0, paddingLeft: 18 }}>{l.resumo.map(r => <li key={r}><Markdown ouvir={ingles}>{r}</Markdown></li>)}</ul></section>}
          {ingles && (
            <section className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Icon name="volume" size={22} style={{ color: 'var(--ing)' }} />
              <span style={{ flex: '1 1 200px' }}><strong>Ouça e fale</strong><br /><span className="text-muted" style={{ fontSize: 13 }}>Toque no alto-falante ao lado das frases em inglês. Depois, grave você falando e receba correção.</span></span>
              <Link href={`/ingles/audio?tarefa=${encodeURIComponent(`Use what you learned in the lesson "${l.titulo}". Speak for about 30 seconds.`)}`} className="btn btn-secondary"><Icon name="mic" size={16} />Gravar minha fala</Link>
            </section>
          )}
          {l.fonte && <p className="text-muted" style={{ margin: 0, fontSize: 12 }}>Fonte: {l.fonte}{l.licenca ? ` · ${l.licenca}` : ''}</p>}
          <div ref={sentinela} style={{ height: 1 }} />
          {!fimTexto && <button className="btn btn-secondary" onClick={irParaExercicios} style={{ alignSelf: 'center' }}>Pular para os exercícios</button>}
        </article>
      </div>
      <button className="so-celular btn btn-secondary" onClick={() => setTutor(true)} aria-label="Não entendi"
        style={{ position: 'fixed', right: 16, bottom: fimTexto ? 96 : 24, zIndex: 16, minHeight: 48, boxShadow: 'var(--shadow-md)', transition: 'bottom .2s' }}><Icon name="lightbulb" size={18} />Não entendi</button>
      <Tutor aberto={tutor} onFechar={() => setTutor(false)} licaoId={l.id} ingles={ingles} />
    </FocoShell>
  );
}
