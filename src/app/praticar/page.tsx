'use client';
// Praticar: só exercícios, do que você quiser, sem bloqueio da trilha. Escolha matéria, módulo, habilidade ou lição
// e a quantidade; vai direto para os exercícios (sem a leitura da lição).
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, AppShell, FocoShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { isMateria, MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';
import { Segmented, Tabs } from '@/components/motion';
import { Player, type Resultado, type Sessao } from '@/components/trilha/Player';
import { Coroas, Resumo } from '@/components/trilha/Resumo';
import { Esqueleto, useProntoSemPiscar } from '@/components/skeletons';
import { InglesSkeleton } from '@/components/skeletons/telas';

type M = Materia;
interface Hab { id: string; nome: string; exercicios: number; infinitos: boolean; coroas: number; precisao: number | null }
interface Mod { id: string; ano: number; posicao: number; titulo: string; exercicios: number; licoes: { id: string; posicao: number; titulo: string; exercicios: number }[]; habilidades: Hab[] }
interface Catalogo { materias: { materia: M; total: number; modulos: Mod[] }[] }
const NOME = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].nome])) as Record<M, string>;
const ICONE = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].icone])) as Record<M, string>;

function Conteudo() {
  const busca = useSearchParams(), router = useRouter();
  const refInicial = busca.get('ref');
  const m = (isMateria(busca.get('m')) ? busca.get('m') : refInicial?.match(new RegExp(`^(?:\\w+:)?(${MATERIA_IDS.join('|')})(?![a-z])`))?.[1] ?? 'mat') as M;
  const [cat, setCat] = useState<Catalogo | null>(null), [qtd, setQtd] = useState('10');
  const pronto = useProntoSemPiscar(!!cat);
  const [escolha, setEscolha] = useState<{ ref: string; rotulo: string } | null>(refInicial ? { ref: refInicial, rotulo: busca.get('rotulo') ?? 'Seleção' } : null);
  const [sessao, setSessao] = useState<Sessao | null>(null), [res, setRes] = useState<Resultado | null>(null);
  const [erro, setErro] = useState(''), [carregando, setCarregando] = useState(false);
  useEffect(() => { api<Catalogo>('/api/praticar').then(setCat).catch(e => setErro(e.message)); }, []);

  const comecar = async (ref: string, rotulo: string) => {
    setEscolha({ ref, rotulo }); setCarregando(true); setErro('');
    try { setSessao(await api<Sessao>('/api/trilha/execucao', { method: 'POST', json: { tipo: 'treino', ref, qtd: Number(qtd) } })); scrollTo(0, 0); }
    catch (e) { setErro((e as Error).message); }
    setCarregando(false);
  };

  const cor = `var(--${escolha?.ref.match(/(mat|por|prog|ing)/)?.[1] ?? m})`;
  if (res) return (
    <FocoShell sair="/praticar">
      <Resumo r={res} cor={cor} titulo="Prática concluída!" acoes={<>
        <button className="btn-principal" style={{ ['--cor' as string]: cor }} onClick={() => { setRes(null); setSessao(null); comecar(escolha!.ref, escolha!.rotulo); }}>PRATICAR DE NOVO ({escolha?.rotulo})</button>
        <button className="btn btn-secondary" style={{ minHeight: 48, justifyContent: 'center' }} onClick={() => { setRes(null); setSessao(null); }}>Escolher outra coisa</button>
      </>} />
    </FocoShell>
  );
  if (sessao) return <Player sessao={sessao} sair="/praticar" titulo={`Prática · ${escolha?.rotulo}`} onFim={r => { setRes(r); scrollTo(0, 0); }} />;

  const dados = cat?.materias.find(x => x.materia === m);
  const botao = (ref: string, rotulo: string, texto: string, destaque = false) => (
    <button className={destaque ? 'btn-principal' : 'btn btn-secondary'} style={destaque ? { ['--cor' as string]: `var(--${m})`, width: 'auto', minHeight: 44, paddingInline: 16 } : { minHeight: 40 }}
      onClick={() => comecar(ref, rotulo)} disabled={carregando}><Icon name="play" size={14} />{texto}</button>
  );

  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 1000, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28 }}>Praticar</h1>
          <p className="text-muted" style={{ margin: '4px 0 0' }}>Só exercícios, do que você quiser. Sem leitura e sem bloqueio da trilha. Exercícios gerados vêm com números novos a cada vez.</p>
        </div>

        {escolha && !sessao && (
          <div className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap', borderColor: cor, borderWidth: 2 }}>
            <span style={{ flex: 1, minWidth: 200 }}><span className="text-muted" style={{ fontSize: 12 }}>Selecionado</span><br /><strong>{escolha.rotulo}</strong></span>
            <button className="btn-principal" style={{ ['--cor' as string]: cor, width: 'auto', paddingInline: 20 }} onClick={() => comecar(escolha.ref, escolha.rotulo)} disabled={carregando}>{carregando ? 'Preparando…' : `COMEÇAR (${qtd})`}</button>
          </div>
        )}
        {erro && <p role="alert" style={{ margin: 0, padding: '10px 14px', borderRadius: 12, background: 'var(--warn-100)', color: 'var(--warn)' }}>{erro}</p>}

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Quantos exercícios?</span>
          <Segmented label="Quantidade" value={qtd} onChange={setQtd} options={[{ v: '5', label: '5' }, { v: '10', label: '10' }, { v: '20', label: '20' }]} />
        </div>

        <Tabs label="Matéria" value={m} onChange={v => router.replace(`/praticar?m=${v}`)} tabs={MATERIA_IDS.map(x => ({ v: x, label: MATERIAS[x].curto, icon: <Icon name={ICONE[x]} size={15} style={{ color: `var(--${x})` }} /> }))} />

        {!pronto || !cat ? <Esqueleto rotulo="Carregando matérias…"><InglesSkeleton /></Esqueleto> : !dados?.total ? (
          <div className="cartao"><strong>Ainda não há exercícios de {NOME[m]}.</strong><span className="text-muted">Rode <code>npm run content:sync</code>, ou gere mais lições com <code>npm run content:gerar</code>.</span></div>
        ) : (
          <>
            <div className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Icon name="shuffle" size={22} style={{ color: `var(--${m})` }} />
              <span style={{ flex: 1, minWidth: 180 }}><strong>Misturar tudo de {NOME[m]}</strong><br /><span className="text-muted" style={{ fontSize: 13 }}>{dados.total} exercícios disponíveis</span></span>
              {botao(`mat:${m}`, `Tudo de ${NOME[m]}`, 'Praticar', true)}
            </div>
            {dados.modulos.map(md => (
              <section key={md.id} className="cartao" style={{ gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <span style={{ flex: 1, minWidth: 200 }}><span className="text-muted" style={{ fontSize: 12, fontWeight: 700 }}>Ano {md.ano} · Módulo {md.posicao}</span><br /><strong style={{ fontSize: 17 }}>{md.titulo}</strong></span>
                  {botao(`mod:${md.id}`, md.titulo, `Módulo inteiro (${md.exercicios})`)}
                </div>
                <div>
                  <strong style={{ fontSize: 13 }} className="text-muted">Por habilidade</strong>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8, marginTop: 6 }}>
                    {md.habilidades.map(h => (
                      <button key={h.id} className="opcao" style={{ minHeight: 0, padding: '10px 12px', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }} onClick={() => comecar(`hab:${h.id}`, h.nome)} disabled={carregando}>
                        <span style={{ display: 'flex', width: '100%', justifyContent: 'space-between', gap: 8 }}><strong style={{ fontSize: 15 }}>{h.nome}</strong><Coroas n={h.coroas} size={12} /></span>
                        <span className="text-muted" style={{ fontSize: 12 }}>{h.infinitos ? 'exercícios infinitos' : `${h.exercicios} exercícios`}{h.precisao != null ? ` · acerto ${Math.round(h.precisao * 100)}%` : ''}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {md.licoes.length > 0 && (
                  <div>
                    <strong style={{ fontSize: 13 }} className="text-muted">Por lição</strong>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
                      {md.licoes.map(l => (
                        <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, flexWrap: 'wrap' }}>
                          <span style={{ flex: 1, minWidth: 160 }}>L{l.posicao} · {l.titulo}</span>
                          <Link href={`/licao/${l.id}`} className="btn btn-ghost" style={{ minHeight: 36 }}><Icon name="book-open" size={14} />Ler</Link>
                          <button className="btn btn-secondary" style={{ minHeight: 36 }} onClick={() => comecar(`licao:${l.id}`, `L${l.posicao} · ${l.titulo}`)} disabled={carregando || !l.exercicios}><Icon name="play" size={14} />Só exercícios</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            ))}
          </>
        )}
      </main>
    </AppShell>
  );
}

export default function PraticarPage() { return <Suspense><Conteudo /></Suspense>; }
