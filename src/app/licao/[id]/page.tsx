'use client';
// Lição (seção 6.5.3): leitura → exercícios → resumo. A leitura desenha a explicação estruturada (Explicacao.tsx),
// com navegação por seções e o botão "Começar etapa" sempre visível. Celular: coluna única, "Não entendi" flutuante.
// Desktop: coluna de ~68 caracteres, índice à esquerda e o tutor num painel lateral.
import { use, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, atualizarStatus, FocoShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { Gota } from '@/components/jogo/Gota';
import { AvisoSemEnergia } from '@/components/jogo/Raio';
import type { Materia } from '@/lib/trilha/materias';
import { Markdown } from '@/components/trilha/Markdown';
import { Player, type Resultado, type Sessao } from '@/components/trilha/Player';
import { Resumo } from '@/components/trilha/Resumo';
import { Tutor } from '@/components/trilha/Tutor';
import { Explicacao, secoesDosBlocos } from '@/components/trilha/Explicacao';
import { blocosDeCampos, type BlocoExplicacao } from '@/lib/trilha/explicacao';
import { idiomaDe, MATERIAS } from '@/lib/trilha/materias';

interface Licao { id: string; moduloId: string; materia: Materia; ano: number; posicao: number; titulo: string; objetivos: string[]; porQueImporta: string; explicacao: string; exemplo: string; resumo: string[]; minutos: number; fonte: string | null; licenca: string | null; blocos?: BlocoExplicacao[] }

export default function LicaoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [s, setS] = useState<(Sessao & { licao: Licao }) | null>(null), [erro, setErro] = useState('');
  const [semEnergia, setSemEnergia] = useState<{ mensagem: string; proximaRecarga: string | null } | null>(null);
  const [fase, setFase] = useState<'leitura' | 'exercicios' | 'fim'>('leitura');
  const [res, setRes] = useState<Resultado | null>(null), [tutor, setTutor] = useState(false), [lido, setLido] = useState(0);
  const router = useRouter(), jaTerminou = useRef(false);
  // próxima da mesma matéria, para emendar uma lição na outra
  const [prox, setProx] = useState<{ licao: { id: string; titulo: string; posicao: number } | null; chefao: { moduloId: string; titulo: string } | null } | null>(null);

  const iniciar = useCallback(() => {
    setS(null); setRes(null); setFase('leitura'); setErro(''); setSemEnergia(null); setProx(null); jaTerminou.current = false;
    api<Sessao & { licao: Licao }>('/api/trilha/execucao', { method: 'POST', json: { tipo: 'licao', ref: id } }).then(s => { setS(s); atualizarStatus(); }).catch((e: Error & { code?: string; details?: { proximaRecarga?: string | null; motivo?: string } }) => {
      // aberta pela URL sem ter liberado: volta para a trilha, que mostra o aviso certo (lição anterior ou chefão)
      if (e.code === 'BLOQUEADA') { router.replace(`/trilha?m=${id.split('-')[0]}&bloqueada=${e.details?.motivo === 'chefao' ? 'chefao' : '1'}`); return; }
      if (e.code === 'ENERGIA_INSUFICIENTE') { setSemEnergia({ mensagem: e.message, proximaRecarga: e.details?.proximaRecarga ?? null }); atualizarStatus(); return; }
      setErro(e.message);
    });
  }, [id, router]);
  useEffect(() => { iniciar(); }, [iniciar]);
  useEffect(() => {
    if (fase !== 'leitura') return;
    const rolar = () => setLido(Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
    addEventListener('scroll', rolar, { passive: true });
    return () => removeEventListener('scroll', rolar);
  }, [fase, s]);

  const irParaExercicios = async () => {
    if (!s) return;
    if (!s.itens.length) { const r = await api<Resultado>('/api/trilha/concluir', { method: 'POST', json: { execucaoId: s.execucaoId } }); setRes(r); setFase('fim'); atualizarStatus(); return; }
    scrollTo(0, 0); setFase('exercicios');
  };

  // a prévia aparece antes do servidor gravar a conclusão: enquanto salva, sair da página perderia o progresso
  const salvando = fase === 'fim' && !!res?.previa && !res?.erroSalvar;
  useEffect(() => {
    if (!salvando) return;
    const avisar = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    addEventListener('beforeunload', avisar);
    return () => removeEventListener('beforeunload', avisar);
  }, [salvando]);
  useEffect(() => {
    // só depois de salvo: antes disso o servidor ainda devolve esta mesma lição como a próxima
    if (fase !== 'fim' || !res || res.previa || res.concluida === false || !s) return;
    api<NonNullable<typeof prox>>(`/api/trilha/proxima?m=${s.licao.materia}`).then(setProx).catch(() => {});
  }, [fase, res, s]);

  if (semEnergia) return <FocoShell sair="/trilha"><AvisoSemEnergia mensagem={semEnergia.mensagem} proximaRecarga={semEnergia.proximaRecarga} voltar={`/trilha?m=${id.split('-')[0]}`} /></FocoShell>;
  if (erro) return <FocoShell sair="/trilha"><div className="cartao" role="alert"><strong>Não deu para abrir esta lição</strong><span>{erro}</span><Link className="btn btn-secondary" href="/trilha">Ver a trilha</Link></div></FocoShell>;
  if (!s) return <FocoShell sair="/trilha"><p className="text-muted">Abrindo a lição…</p></FocoShell>;
  const l = s.licao, cor = `var(--${l.materia})`, ingles = l.materia === 'ing', idioma = idiomaDe(l.materia);
  const blocos = l.blocos?.length ? l.blocos : blocosDeCampos(l), secoes = secoesDosBlocos(blocos);

  if (fase === 'exercicios') return <Player sessao={s} sair={`/trilha?m=${l.materia}`} onFim={r => {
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
      <Resumo r={res} cor={cor} titulo={res.concluida === false ? 'Quase lá!' : 'Lição concluída!'} subtitulo={`${l.titulo} · ${MATERIAS[l.materia].nome}`} acoes={salvando ? <p role="status" className="text-muted" style={{ margin: 0, textAlign: 'center', fontWeight: 700 }}>Salvando seu progresso…</p> : <>
        {prox?.licao && prox.licao.id !== l.id
          ? <Link href={`/licao/${prox.licao.id}`} className="btn-principal" style={{ ['--cor' as string]: cor }}>PRÓXIMA LIÇÃO · L{prox.licao.posicao} {prox.licao.titulo}</Link>
          : prox?.chefao && <Link href={`/chefao/${prox.chefao.moduloId}`} className="btn-principal" style={{ ['--cor' as string]: cor }}>ENFRENTAR O CHEFÃO</Link>}
        <Link href="/hoje" className={prox?.licao || prox?.chefao ? 'btn btn-secondary' : 'btn-principal'} style={{ ['--cor' as string]: cor, ...(prox?.licao || prox?.chefao ? { minHeight: 48, justifyContent: 'center' } : {}) }}>{prox?.licao || prox?.chefao ? 'Voltar ao plano de hoje' : 'CONTINUAR O PLANO'}</Link>
        {res.concluida === false ? <button className="btn btn-secondary" onClick={iniciar} style={{ minHeight: 48, justifyContent: 'center' }}><Icon name="rotate-ccw" size={16} />Refazer a lição</button>
          : <Link href={`/trilha?m=${l.materia}`} className="btn btn-secondary" style={{ minHeight: 48, justifyContent: 'center' }}>Ver a trilha</Link>}
      </>} />
    </FocoShell>
  );

  const nQ = s.itens.length;
  return (
    <FocoShell sair={`/trilha?m=${l.materia}`}
      topo={<><div className="bar" style={{ flex: 1, height: 12, borderRadius: 999, background: 'var(--border-default)' }} aria-hidden><div style={{ width: `${lido * 100}%`, borderRadius: 999, background: 'var(--color-primary)', transition: 'width .2s' }} /></div><span className="text-muted" style={{ fontSize: 13, fontWeight: 800 }}>{l.minutos} min</span></>}
      rodape={<button className="btn-principal" onClick={irParaExercicios}>{nQ ? `COMEÇAR ETAPA 1 · ${nQ} QUESTÕES` : 'CONCLUIR LIÇÃO'}</button>}>
      <style>{`@media(min-width:1024px){.foco-corpo:has(.licao-grade){max-width:980px}.licao-grade{display:grid!important;grid-template-columns:180px minmax(0,68ch);gap:32px;justify-content:center}}`}</style>
      <div className="licao-grade" style={{ display: 'block', ['--cor' as string]: cor }}>
        <nav aria-label="Seções da lição" className="so-desktop" style={{ position: 'sticky', top: 72, alignSelf: 'start', display: 'flex', flexDirection: 'column', gap: 2, fontSize: 14 }}>
          {secoes.map(x => <a key={x.id} href={`#${x.id}`} className="exp-nav-link">{x.titulo}</a>)}
          <button className="btn btn-secondary" onClick={() => setTutor(true)} style={{ marginTop: 12 }}><Icon name="lightbulb" size={16} />Não entendi</button>
        </nav>
        <article style={{ display: 'flex', flexDirection: 'column', gap: 18 }} lang="pt-BR">
          {/* DS Tela de aula: rótulo azul em caixa alta, título 22/900 */}
          <header style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-info-text)' }}>{MATERIAS[l.materia].nome} · Aula {l.posicao} · Explicação</span>
            <h1 style={{ margin: 0, fontSize: 'clamp(22px, 3.4vw, 28px)', lineHeight: 1.25, fontWeight: 900, color: 'var(--text-heading)' }} lang={idioma === 'pt' ? undefined : idioma}>{l.titulo}</h1>
          </header>
          {secoes.length > 2 && (
            <nav aria-label="Seções da lição" className="so-celular exp-nav-chips">
              {secoes.map(x => <a key={x.id} href={`#${x.id}`} className="chip">{x.titulo}</a>)}
            </nav>
          )}
          <Explicacao blocos={blocos} materia={l.materia} />
          {ingles && (
            <section className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Icon name="volume" size={22} style={{ color: 'var(--ing)' }} />
              <span style={{ flex: '1 1 200px' }}><strong>Ouça e fale</strong><br /><span className="text-muted" style={{ fontSize: 13 }}>Toque no alto-falante ao lado das frases em inglês. Depois, grave você falando e receba correção.</span></span>
              <Link href={`/ingles/audio?tarefa=${encodeURIComponent(`Use what you learned in the lesson "${l.titulo}". Speak for about 30 seconds.`)}`} className="btn btn-secondary"><Icon name="mic" size={16} />Gravar minha fala</Link>
            </section>
          )}
          {/* DS: a Gota fecha a explicação com um balão de dica */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <Gota humor="explicando" size={60} decorativa />
            <p style={{ flex: 1, margin: 0, padding: '12px 14px', borderRadius: '16px 16px 16px 4px', background: 'var(--color-info-surface)', fontSize: 15, lineHeight: '21px', fontWeight: 700, color: 'var(--color-info-text)' }}>
              {nQ ? `Agora é com você: ${nQ} ${nQ === 1 ? 'questão' : 'questões'} para praticar. Errar não custa nada.` : 'Pronto! Conclua a lição quando quiser.'}{' '}
              <button type="button" onClick={() => setTutor(true)} style={{ all: 'unset', cursor: 'pointer', textDecoration: 'underline', fontWeight: 800 }}>Ficou alguma dúvida?</button>
            </p>
          </div>
          {l.fonte && <p className="text-muted" style={{ margin: 0, fontSize: 12 }}>Fonte: {l.fonte}{l.licenca ? ` · ${l.licenca}` : ''}</p>}
        </article>
      </div>
      <button className="so-celular btn btn-secondary" onClick={() => setTutor(true)} aria-label="Não entendi"
        style={{ position: 'fixed', right: 16, bottom: 96, zIndex: 16, minHeight: 48, boxShadow: 'var(--shadow-md)' }}><Icon name="lightbulb" size={18} />Não entendi</button>
      <Tutor aberto={tutor} onFechar={() => setTutor(false)} licaoId={l.id} ingles={ingles} />
    </FocoShell>
  );
}
