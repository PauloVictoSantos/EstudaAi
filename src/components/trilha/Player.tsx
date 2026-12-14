'use client';
// Executa uma sessão (lição, revisão, chefão, treino, vocabulário) como uma fila (src/lib/trilha/fila.ts):
// acertou sai; errou mostra a resposta certa e volta no fim da fila; pular manda para o fim. A correção é feita
// no aparelho na hora e salva no servidor em segundo plano (src/lib/trilha/motorOnline.ts).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'motion/react';
import { api, FocoShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { spring } from '@/components/motion';
import { Markdown } from './Markdown';
import { Tutor } from './Tutor';
import { celebrar, type Novidades } from './Celebracoes';
import { GotaComFala } from '@/components/gota/Gota';
import { useDiretor } from '@/components/gota/useDiretor';
import { feedback } from '@/lib/feedback';
import { executar, preaquecer } from '@/lib/execucao/cliente';
import type { MotorSessao } from '@/lib/offline-trilha';
import { aplicar, atual, criarFila, progresso as progressoFila, terminou, type Fila } from '@/lib/trilha/fila';
import { criarMotorOnline, type CorrecaoLocalDados } from '@/lib/trilha/motorOnline';
import { ouvir, temVoz, temVozPara, VELOCIDADE_DEVAGAR, vozesProntas } from '@/lib/fala';
import { avaliarPronuncia } from '@/lib/trilha/pronuncia';
import { liberarMicrofone } from '@/lib/speech/microfone';
import { Falar } from './Falar';
import { idiomaDe, ttsLangDe } from '@/lib/trilha/materias';
import type { ImagemBloco } from '@/lib/trilha/explicacao';
import type { ResultadoExecucao } from '@/lib/execucao/harness';
import type { ExercicioPublico } from '@/lib/trilha/publico';
import { paraLatex } from '@/lib/trilha/expressao';

const EditorCodigo = dynamic(() => import('./EditorCodigo').then(m => m.EditorCodigo), { ssr: false, loading: () => <div className="cartao" style={{ minHeight: 220, display: 'grid', placeItems: 'center' }}><span className="text-muted">Carregando editor…</span></div> });

/** Exercício como chega na tela (mesmo formato do servidor e do modo offline). */
export type ItemPublico = ExercicioPublico;
export interface Sessao { execucaoId: string; tipo: 'licao' | 'revisao' | 'chefao' | 'treino' | 'vocabulario'; itens: ItemPublico[]; licao?: { id: string; titulo: string } | null; modulo?: { id: string; titulo: string } | null; correcaoLocal?: CorrecaoLocalDados }
interface Correcao { correto: boolean | null; final: boolean; tentativa: number; xp: number; combo: number; bonusCombo: number; explicacao: string | null; certa: string | null; erroComum: string | null; feedbackIA?: Record<string, unknown>; novidades?: Novidades; pendente?: boolean }
export type Resultado = Record<string, unknown> & { xp: number; acertos: number; total: number; precisao: number; minutos: number; tipo: string; novidades?: Novidades };

const cor = (m: string) => `var(--${m})`;

async function reduzirImagem(f: File): Promise<{ base64: string; mime: 'image/jpeg' }> {
  const url = URL.createObjectURL(f);
  try {
    const img = await new Promise<HTMLImageElement>((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
    return { base64: c.toDataURL('image/jpeg', 0.85).split(',')[1], mime: 'image/jpeg' };
  } finally { URL.revokeObjectURL(url); }
}

/** `motor`: corrige no próprio aparelho (modo offline). Sem ele, corrige no servidor. */
/** `motor`: corrige no próprio aparelho sem internet (modo offline). Sem ele, o motor online corrige na hora e salva em segundo plano. */
export function Player({ sessao, onFim, sair, titulo, motor }: { sessao: Sessao; onFim: (r: Resultado) => void; sair: string; titulo?: string; motor?: MotorSessao }) {
  const offline = !!motor?.offline;
  const itens = sessao.itens;
  const chefao = sessao.tipo === 'chefao';
  const [fila, setFila] = useState<Fila>(() => criarFila(itens.map(i => i.slot)));
  const [correcoes, setCorrecoes] = useState<Record<string, Correcao>>({});
  const [dicas, setDicas] = useState(0);
  const [sel, setSel] = useState<number | null>(null), [marcadas, setMarcadas] = useState<number[]>([]), [grupos, setGrupos] = useState<Record<string, number>>({}), [pontos, setPontos] = useState<[number, number][]>([]), [barras, setBarras] = useState<number[]>([]), [valor, setValor] = useState(''), [ordem, setOrdem] = useState<string[]>([]), [paresSel, setParesSel] = useState<string[]>([]);
  const [texto, setTexto] = useState(''), [imagem, setImagem] = useState<{ base64: string; mime: 'image/jpeg' } | null>(null);
  const [codigo, setCodigo] = useState(''), [execucao, setExecucao] = useState<ResultadoExecucao | null>(null), [rodando, setRodando] = useState<string | null>(null);
  const [revisaoIA, setRevisaoIA] = useState<Record<string, unknown> | null>(null);
  const [virado, setVirado] = useState(false), [fala, setFala] = useState('');
  const [enviando, setEnviando] = useState(false), [erro, setErro] = useState(''), [semIA, setSemIA] = useState(false);
  const [combo, setCombo] = useState(0), [xpFlut, setXpFlut] = useState<{ n: number; k: number } | null>(null);
  const [tutor, setTutor] = useState(false), [aviso, setAviso] = useState('');
  const [concluindo, setConcluindo] = useState(false);
  const pulados = useRef(new Set<number>());
  const mostradaEm = useRef(Date.now()); // início da questão na tela: tempo até responder // vão para o servidor no fim: contam no fator de repetição do XP
  const [naoPossoUsado, setNaoPossoUsado] = useState(false); // fala: "Não posso falar agora", uma vez por lição
  useEffect(() => liberarMicrofone, []);
  const gota = useDiretor(); // mascote: o diretor decide, a marionete executa
  const errosSeguidos = useRef(0); // saiu da lição: solta o microfone pré-aquecido

  // Motor online: corrige no aparelho e salva em segundo plano; quando o servidor confirma, chegam XP e conquistas.
  const m = useMemo<MotorSessao>(() => motor ?? criarMotorOnline(sessao, {
    aoConfirmar: (slot, rodada, r) => {
      setCorrecoes(cs => { const k = `${slot}:${rodada}`; return cs[k] ? { ...cs, [k]: { ...cs[k], xp: r.xp, pendente: false } } : cs; });
      setCombo(r.combo);
      if (r.xp) { setXpFlut({ n: r.xp, k: Date.now() }); setTimeout(() => setXpFlut(null), 700); }
      celebrar(r.novidades as Novidades | undefined);
    },
    aoFalhar: msg => { setAviso(msg); setTimeout(() => setAviso(''), 6000); },
  }), [motor, sessao]);

  const entrada = atual(fila);
  const chave = entrada ? `${entrada.slot}:${entrada.rodada}` : '';
  const it = useMemo(() => {
    if (!entrada) return undefined;
    const base = itens.find(i => i.slot === entrada.slot);
    return (entrada.rodada > 1 ? (m.itemDaRodada?.(entrada.slot, entrada.rodada) as ItemPublico | null) : null) ?? base;
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  const c = chave ? correcoes[chave] : undefined;
  const mostrarFeedback = !!c;
  const respondendo = !mostrarFeedback;
  const permiteDica = !chefao && it?.tipo !== 'cartao';
  const dicasVistas = dicas;
  // trilhas de língua (inglês, espanhol, francês): idioma do texto, voz e atributo lang
  const idiomaItem = it ? idiomaDe(it.materia) : 'pt';
  const inglesItem = idiomaItem !== 'pt';
  const vozItem = (it && ttsLangDe(it.materia)) || 'en-US';
  const langItem = inglesItem ? idiomaItem : undefined;
  const repeticao = (entrada?.rodada ?? 1) > 1;

  // entrou na lição: som curto de início e vibração leve (uma vez por sessão)
  useEffect(() => { feedback.trigger('inicio'); }, []);

  // nova questão ou nova rodada da mesma questão: limpa o rascunho
  useEffect(() => {
    if (!it) return;
    mostradaEm.current = Date.now();
    setSel(null); setMarcadas([]); setGrupos({}); setPontos([]); setBarras(it.grafico ? it.grafico.rotulos.map(() => 0) : []); setValor(''); setOrdem([]); setParesSel([]); setTexto(''); setImagem(null); setExecucao(null); setRevisaoIA(null); setVirado(false); setFala(''); setDicas(0); setErro(''); setSemIA(false);
    setCodigo(it.codigoInicial ?? '');
    if (it.tipo === 'codigo') preaquecer((it.linguagem as 'python') ?? 'python');
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps

  const respostaAtual = useCallback(() => {
    if (!it) return null;
    if (it.tipo === 'grafico') return it.grafico && barras.length === it.grafico.rotulos.length && barras.some(v => v > 0) ? { valores: barras } : null;
    if (it.tipo === 'ponto') return it.plano && pontos.length === it.plano.quantos ? { pontos } : null;
    if (it.tipo === 'escolha' && it.multipla) return marcadas.length ? { indices: marcadas } : null;
    if (it.tipo === 'escolha') return sel == null ? null : { indice: sel };
    if (it.tipo === 'classificar') return it.classificar && it.classificar.itens.every(t => grupos[t] != null) ? { classificacao: it.classificar.itens.map(t => [t, grupos[t]] as [string, number]) } : null;
    if (it.tipo === 'numerica' || it.tipo === 'lacuna') return valor.trim() ? { valor: valor.trim() } : null;
    if (it.tipo === 'ordenar') return ordem.length === it.blocos!.length ? { ordem } : null;
    if (it.tipo === 'pares') return it.pares && paresSel.length === it.pares.esquerda.length && paresSel.every(Boolean) ? { pares: paresSel } : null;
    if (it.tipo === 'falar') return null; // o componente Falar envia sozinho (sem toque extra em Verificar)
    if (it.tipo === 'dissertativa') return texto.trim() || imagem ? { texto: texto.trim(), ...(imagem ? { imagem } : {}) } : null;
    return null;
  }, [it, sel, marcadas, grupos, pontos, barras, valor, ordem, paresSel, texto, imagem, fala]);

  const enviar = useCallback(async (resposta: unknown) => {
    if (!it || !entrada || enviando || c) return;
    setEnviando(true); setErro('');
    try {
      const k = `${entrada.slot}:${entrada.rodada}`;
      const r = await m.responder(entrada.slot, resposta, dicasVistas, entrada.rodada, { tempoMs: Math.min(3_600_000, Date.now() - mostradaEm.current) }) as Correcao;
      setCorrecoes(cs => ({ ...cs, [k]: { ...r, marcada: resposta } as Correcao }));
      setCombo(r.combo);
      if (r.correto !== null) {
        errosSeguidos.current = r.correto ? 0 : errosSeguidos.current + 1;
        gota.emitir({ tipo: 'RESPOSTA', certa: r.correto, combo: r.combo, dificil: it.dificuldade >= 4, errosSeguidos: errosSeguidos.current });
      }
      if (r.correto) feedback.trigger('acerto'); else if (r.correto === false) feedback.trigger('erro');
      if (r.xp) { setXpFlut({ n: r.xp, k: Date.now() }); setTimeout(() => setXpFlut(null), 700); }
      celebrar(r.novidades);
      if (it.tipo === 'cartao') avancarCom(r);
    } catch (e) {
      const err = e as Error & { code?: string };
      if (err.code === 'SEM_IA' || err.code === 'LIMITE_IA') setSemIA(true);
      setErro(err.message);
    }
    setEnviando(false);
  }, [it, entrada, enviando, c, m, dicasVistas, fila]); // eslint-disable-line react-hooks/exhaustive-deps

  const verificar = useCallback(() => { const r = respostaAtual(); if (r) enviar(r); }, [respostaAtual, enviar]);

  const concluir = useCallback(async () => {
    setConcluindo(true);
    const extra = { pulados: [...pulados.current] };
    // lição online: mostra o resultado na hora (prévia com a fórmula da economia) e salva em segundo plano
    const previa = m.previa?.(extra) as Resultado | null | undefined;
    if (previa) { feedback.trigger(previa.concluida === false ? 'erro' : 'conclusao'); onFim(previa); }
    try {
      const r = (await m.concluir(extra)) as Resultado;
      if (!previa) feedback.trigger(r.concluida === false ? 'erro' : 'conclusao');
      celebrar(r.novidades); onFim(r);
    } catch (e) {
      if (previa) onFim({ ...previa, erroSalvar: (e as Error).message });
      else { setErro((e as Error).message); setConcluindo(false); }
    }
  }, [m, onFim]);

  /** Sai do feedback: acertou sai da fila; errou volta no fim (no chefão, não volta); dispensada sai. */
  const avancarCom = useCallback((r: Correcao | undefined = c) => {
    if (!r) return;
    const nova = aplicar(fila, r.correto === true ? 'acerto' : r.correto === false ? 'erro' : 'dispensa', !chefao);
    if (terminou(nova)) { setFila(nova); concluir(); } else setFila(nova);
  }, [c, fila, chefao, concluir]);
  const avancar = useCallback(() => avancarCom(), [avancarCom]);

  /** Pular: vai para o fim da fila, sem contar como erro nem acerto. */
  const pular = useCallback(() => {
    if (!respondendo || fila.pendentes.length <= 1) return;
    if (entrada) pulados.current.add(entrada.slot);
    setFila(f => aplicar(f, 'pulo'));
  }, [respondendo, fila.pendentes.length, entrada]);

  const rodarCodigo = async (comOcultos: boolean) => {
    if (!it || rodando) return;
    const ling = (it.linguagem as 'python' | 'javascript') ?? 'python';
    const testes = comOcultos ? `${it.testesVisiveis ?? ''}\n${it.testesOcultos ?? ''}` : it.testesVisiveis ?? '';
    setRodando('Preparando…');
    const r = await executar(ling, codigo, testes, e => setRodando(e === 'carregando' ? 'Baixando o Python (só na 1ª vez)…' : 'Executando…'));
    setRodando(null); setExecucao(r);
    if (comOcultos) await enviar({ codigo, resultado: { testes: r.testes.map(t => ({ ok: t.ok })), erro: r.erro, tempoEsgotado: r.tempoEsgotado } });
  };
  const pedirRevisaoIA = async () => {
    if (!it || !execucao) return;
    setEnviando(true);
    try { setRevisaoIA(await api('/api/trilha/codigo', { method: 'POST', json: { exercicioId: it.id, codigo, tentativa: entrada?.rodada ?? 1, resultado: execucao } })); }
    catch (e) { setErro((e as Error).message); }
    setEnviando(false);
  };
  const reportar = async () => {
    if (!it) return;
    const msg = prompt('O que está errado neste exercício? (ele sai de circulação até ser revisado)');
    if (msg == null) return;
    try { await api('/api/trilha/reportar', { method: 'POST', json: { exercicioId: it.tipo === 'cartao' ? null : it.id, licaoId: sessao.licao?.id ?? null, mensagem: msg } }); setAviso('Obrigado! O exercício saiu de circulação até ser revisado.'); setTimeout(() => setAviso(''), 3000); }
    catch (e) { setErro((e as Error).message); }
  };

  // atalhos (seção 6.7)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!it || tutor) return;
      const alvo = e.target as HTMLElement;
      const digitando = alvo.tagName === 'INPUT' || alvo.tagName === 'TEXTAREA' || alvo.isContentEditable;
      if (e.key === 'Enter' && !e.shiftKey && !(alvo.tagName === 'TEXTAREA') && !alvo.closest('.cm-editor')) {
        if (alvo.tagName === 'BUTTON' && !digitando) return; // Enter num botão já aciona o botão
        e.preventDefault();
        if (mostrarFeedback) { if (!concluindo) avancar(); }
        else if (it.tipo !== 'codigo' && it.tipo !== 'cartao') verificar();
        return;
      }
      if (digitando) return;
      if (it.tipo === 'escolha' && respondendo && /^[1-6]$/.test(e.key)) { const i = Number(e.key) - 1; if (i < (it.alternativas?.length ?? 0)) { if (it.multipla) setMarcadas(ms => ms.includes(i) ? ms.filter(x => x !== i) : [...ms, i]); else setSel(i); } }
      if (it.tipo === 'cartao') { if (e.key === ' ') { e.preventDefault(); setVirado(true); } if (virado && (e.key === '1' || e.key === '2')) enviar({ lembrou: e.key === '2' }); }
      if ((e.key === 'h' || e.key === 'H') && permiteDica && respondendo) setDicas(d => Math.min(it.dicas.length, d + 1));
      if ((e.key === 'n' || e.key === 'N') && it.tipo !== 'cartao' && !offline) setTutor(true);
      if ((e.key === 'p' || e.key === 'P') && respondendo && it.tipo !== 'cartao') pular();
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [it, c, mostrarFeedback, respondendo, avancar, verificar, enviar, virado, permiteDica, tutor, pular, concluindo]);

  // eventos da Gota: questão aberta (some com a troca de chave), dicas e 60 s parado
  useEffect(() => { if (it && respondendo) gota.emitir({ tipo: 'QUESTAO_ABERTA', dificil: it.dificuldade >= 4 && it.dificuldade > (itens[0]?.dificuldade ?? 0) }); }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (dicas > 0) gota.emitir({ tipo: 'DICA', n: dicas }); }, [dicas]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!respondendo) return;
    const t = setTimeout(() => gota.emitir({ tipo: 'PARADO', segundos: 60 }), 60_000);
    return () => clearTimeout(t);
  }, [chave, respondendo]); // eslint-disable-line react-hooks/exhaustive-deps
  const progresso = progressoFila(fila);
  const vida = chefao ? 1 - fila.acertos / Math.max(1, itens.length) : 0;
  const restantes = new Set(fila.pendentes.map(p => p.slot)).size;
  const ultimaDaFila = !!c && (c.correto !== false || chefao) && fila.pendentes.length === 1;
  const corItem = it ? cor(it.materia) : 'var(--color-accent)';

  // o que o aluno respondeu, em texto, para o feedback
  const marcada = (c as (Correcao & { marcada?: unknown }) | undefined)?.marcada as Record<string, unknown> | undefined;
  const suaResposta = !it || !marcada ? null
    : 'indice' in marcada ? it.alternativas?.[marcada.indice as number] ?? null
      : 'valores' in marcada && it.grafico ? it.grafico.rotulos.map((t, i) => `${t}: ${(marcada.valores as number[])[i]}`).join(' · ')
      : 'pontos' in marcada ? (marcada.pontos as [number, number][]).map(([x, y]) => `(${x}, ${y})`).join(' · ')
      : 'indices' in marcada ? (marcada.indices as number[]).map(i => it.alternativas?.[i]).join(' · ')
      : 'classificacao' in marcada && it.classificar ? it.classificar.categorias.map((cat, k) => `${cat}: ${(marcada.classificacao as [string, number][]).filter(x => x[1] === k).map(x => x[0]).join(', ') || '—'}`).join(' · ')
      : 'valor' in marcada ? String(marcada.valor)
        : 'ordem' in marcada ? (marcada.ordem as string[]).join(' → ')
          : 'pares' in marcada && it.pares ? it.pares.esquerda.map((e, i) => `${e} = ${(marcada.pares as string[])[i]}`).join(' · ')
          : null;
  const errou = c?.correto === false;

  const rodape = !it ? null : mostrarFeedback ? (
    <motion.div role="status" aria-live="polite" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.2 }} className={errou ? 'folha tremer' : 'folha'} data-tipo={c!.correto ? 'ok' : 'erro'}
      style={{ borderTop: `4px solid ${c!.correto ? 'var(--ok-forte)' : c!.correto === false ? 'var(--erro)' : 'var(--line)'}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: '50%', background: c!.correto ? 'var(--ok-forte)' : c!.correto === false ? 'var(--erro)' : 'var(--color-muted)', color: '#fff', flex: 'none' }}><Icon name={c!.correto ? 'check' : c!.correto === false ? 'x' : 'skip-forward'} size={20} /></span>
        <strong style={{ fontSize: 20, flex: 1, color: c!.correto ? 'var(--ok-forte)' : c!.correto === false ? 'var(--erro)' : undefined }}>
          {c!.correto ? (combo >= 3 && !repeticao ? `Correto! Combo ×${combo}` : 'Correto!') : c!.correto === false ? 'Quase! Veja a resposta certa' : 'Dispensada'}
        </strong>
        {c!.xp > 0 && <span className="pilula" style={{ background: 'color-mix(in srgb, var(--xp) 20%, transparent)', color: 'var(--xp-texto)' }}>+{c!.xp} XP</span>}
      </div>
      {errou && suaResposta && it.tipo !== 'escolha' && <p style={{ margin: 0, fontSize: 15 }}>Você respondeu: <strong style={{ color: 'var(--erro)', textDecoration: 'line-through' }}>{suaResposta}</strong></p>}
      {errou && it.tipo === 'escolha' && suaResposta && <p style={{ margin: 0, fontSize: 15, display: 'flex', gap: 6, alignItems: 'baseline' }}>Você marcou: <span style={{ color: 'var(--erro)', fontWeight: 700 }}><Markdown>{suaResposta}</Markdown></span></p>}
      {errou && c!.certa && <p style={{ margin: 0, fontSize: 15, display: 'flex', gap: 6, alignItems: 'baseline', flexWrap: 'wrap' }}>Resposta correta: <span style={{ color: 'var(--ok-forte)', fontWeight: 800 }}><Markdown>{c!.certa}</Markdown></span></p>}
      {errou && c!.erroComum && <p style={{ margin: 0, fontSize: 14 }}>Parece que você {c!.erroComum}.</p>}
      {it.audio && <p style={{ margin: 0, fontSize: 14 }} lang={langItem}><strong lang="pt-BR">Transcrição:</strong> “{it.audio}” <button className="btn btn-ghost" style={{ minHeight: 32, paddingInline: 6 }} onClick={() => ouvir(it.audio!, vozItem)}><Icon name="volume" size={14} />Ouvir de novo</button></p>}
      {it.tipo === 'falar' && fala && <p style={{ margin: 0, fontSize: 14 }}><strong>Você disse:</strong> <span lang={langItem}>“{fala}”</span></p>}
      {it.tipo === 'falar' && fala && it.frase && <Pronuncia dito={fala} frase={it.frase} lang={langItem} voz={vozItem} />}
      {c!.explicacao && it.tipo !== 'cartao' && <div><strong style={{ fontSize: 14 }}>Por quê:</strong><Markdown className="md-feedback" ingles={false}>{c!.explicacao}</Markdown></div>}
      {c!.feedbackIA && (typeof c!.feedbackIA.motivo === 'string'
        ? <p style={{ margin: 0, fontSize: 14, display: 'flex', gap: 6, alignItems: 'baseline' }}><Icon name="sparkles" size={14} aria-hidden /><span><strong>Correção pelo sentido:</strong> {c!.feedbackIA.motivo}</span></p>
        : <FeedbackDissertativa f={c!.feedbackIA} />)}
      {errou && !chefao && <p className="text-muted" style={{ margin: 0, fontSize: 13, display: 'flex', gap: 6, alignItems: 'center' }}><Icon name="rotate-ccw" size={14} />Essa questão volta no fim da fila{it.gerado ? ', com números novos' : ''}.</p>}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', fontSize: 13 }}>
        {!chefao && !offline && <button className="btn btn-ghost" onClick={() => setTutor(true)} style={{ paddingInline: 4 }}><Icon name="lightbulb" size={14} />Não entendi</button>}
        {!offline && <button className="btn btn-ghost" onClick={reportar} style={{ paddingInline: 4 }}><Icon name="flag" size={14} />Reportar erro</button>}
      </div>
      <button className="btn-principal" style={{ ['--cor' as string]: c!.correto ? 'var(--ok-forte)' : corItem }} onClick={avancar} disabled={concluindo} autoFocus>
        {concluindo ? 'Fechando…' : ultimaDaFila ? 'VER RESULTADO' : 'PRÓXIMA'}
      </button>
    </motion.div>
  ) : it.tipo === 'codigo' ? (
    <div style={{ display: 'flex', gap: 8 }}>
      <button className="btn btn-secondary" style={{ minHeight: 56, flex: 1, borderRadius: 12, justifyContent: 'center' }} onClick={() => rodarCodigo(false)} disabled={!!rodando || enviando} title="Ctrl+Enter"><Icon name="play" size={16} />Executar</button>
      <button className="btn-principal" style={{ ['--cor' as string]: corItem, flex: 2 }} onClick={() => rodarCodigo(true)} disabled={!!rodando || enviando} title="Ctrl+Shift+Enter">{enviando ? 'Corrigindo…' : 'ENVIAR'}</button>
    </div>
  ) : it.tipo === 'cartao' ? (
    virado ? (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button className="btn-principal" style={{ ['--cor' as string]: 'var(--erro)' }} onClick={() => enviar({ lembrou: false })} disabled={enviando}><span className="tecla so-desktop" style={{ color: 'inherit', borderColor: 'currentColor' }}>1</span>NÃO LEMBREI</button>
        <button className="btn-principal" style={{ ['--cor' as string]: 'var(--ok-forte)' }} onClick={() => enviar({ lembrou: true })} disabled={enviando}><span className="tecla so-desktop" style={{ color: 'inherit', borderColor: 'currentColor' }}>2</span>LEMBREI</button>
      </div>
    ) : <button className="btn-principal" style={{ ['--cor' as string]: corItem }} onClick={() => setVirado(true)}>MOSTRAR SIGNIFICADO</button>
  ) : it.tipo === 'falar' ? null : (
    <button className="btn-principal" style={{ ['--cor' as string]: corItem }} onClick={verificar} disabled={!respostaAtual() || enviando}>{enviando ? 'Corrigindo…' : 'VERIFICAR'}</button>
  );

  return (
    <FocoShell sair={sair} confirmarSaida={Object.keys(correcoes).length > 0 && !concluindo} rodape={rodape}
      topo={<>
        <div className="bar" style={{ flex: 1, height: 10 }} role="progressbar" aria-valuenow={Math.round(progresso * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso da sessão">
          <motion.div animate={{ width: `${progresso * 100}%` }} transition={{ duration: 0.4 }} style={{ background: corItem }} />
        </div>
        <span className="tnum" style={{ display: 'flex', gap: 10, fontSize: 13, fontWeight: 700 }} aria-label={`${restantes} restantes, ${fila.acertos} acertos, ${fila.erros} erros, ${fila.puladas} puladas`}>
          <span className="text-muted" title="Restantes">{restantes} rest.</span>
          <span title="Acertos" style={{ color: 'var(--ok-forte)', display: 'inline-flex', alignItems: 'center', gap: 2 }}><Icon name="check" size={14} />{fila.acertos}</span>
          <span title="Erros" style={{ color: 'var(--erro)', display: 'inline-flex', alignItems: 'center', gap: 2 }}><Icon name="x" size={14} />{fila.erros}</span>
          <span title="Puladas" className="text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}><Icon name="skip-forward" size={14} />{fila.puladas}</span>
        </span>
        <AnimatePresence>{combo >= 3 && <motion.span key={combo} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: [1.15, 1], opacity: 1 }} exit={{ opacity: 0 }} className="pilula" style={{ background: 'color-mix(in srgb, var(--xp) 22%, transparent)', color: 'var(--xp-texto)' }}>combo ×{combo}</motion.span>}</AnimatePresence>
      </>}>
      {titulo && <p className="text-muted" style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>{titulo}</p>}
      {chefao && (
        <div className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <span style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, borderRadius: 12, background: corItem, color: 'var(--texto-sobre-materia)' }}><Icon name="swords" size={22} /></span>
          <div style={{ flex: 1 }}><strong style={{ fontSize: 14 }}>Chefão · {sessao.modulo?.titulo}</strong>
            <div className="bar" style={{ height: 10, marginTop: 6 }} aria-label={`Vida do chefão: ${Math.round(vida * 100)}%`}><motion.div animate={{ width: `${vida * 100}%` }} transition={{ duration: 0.5 }} style={{ background: 'var(--erro)' }} /></div>
          </div>
          <span className="tnum" style={{ fontWeight: 800 }}>{fila.acertos}/{itens.length}</span>
        </div>
      )}
      {it && (
        <AnimatePresence mode="wait">
          <motion.section key={chave} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }} style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 14, ['--cor' as string]: corItem }}>
            <AnimatePresence>{xpFlut && <motion.span key={xpFlut.k} initial={{ y: 0, opacity: 1 }} animate={{ y: -36, opacity: 0 }} transition={{ duration: 0.6 }} style={{ position: 'absolute', right: 0, top: -4, fontWeight: 800, color: 'var(--xp-texto)', zIndex: 2 }}>+{xpFlut.n} XP</motion.span>}</AnimatePresence>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {repeticao && <span className="pilula" style={{ background: 'color-mix(in srgb, var(--erro) 14%, transparent)', color: 'var(--erro)' }}><Icon name="rotate-ccw" size={13} />De novo</span>}
              {it.revisao && <span className="pilula" style={{ background: 'var(--ice-100)', color: 'var(--ice)' }}><Icon name="rotate-ccw" size={13} />Revisão</span>}
              {it.gerado && <span className="pilula" style={{ background: 'var(--color-bg)' }} title="Números sorteados: cada tentativa traz números novos"><Icon name="shuffle" size={13} />Gerado</span>}
              <span className="pilula" style={{ background: 'var(--color-bg)' }}>{'●'.repeat(Math.min(5, it.dificuldade))}<span className="sr-only">dificuldade {it.dificuldade}</span></span>
              <span style={{ marginLeft: 'auto', marginTop: -8 }}><GotaComFala decisao={gota.decisao} tamanho={44} lado="esquerda" /></span>
            </div>

            {it.tipo === 'cartao' && it.palavra ? (
              <CartaoPalavra p={it.palavra} virado={virado} />
            ) : (
              <Markdown className="enunciado" ouvir={inglesItem && !it.audio ? idiomaItem : false}>{it.enunciado}</Markdown>
            )}
            {it.imagem && !it.regioes && <ImagemQuestao img={it.imagem} grande />}
            {(it.audio || it.audioUrl) && <Ouvir key={chave} texto={it.audio ?? ''} lang={vozItem} audioUrl={it.audioUrl} />}
            {it.tipo === 'falar' && it.frase && <Falar key={chave} lang={vozItem} frase={it.frase} aceitas={it.aceitas} dificuldade={it.dificuldade} travado={mostrarFeedback || enviando}
              onEnviar={r => { setFala(r.valor); enviar(r); }} onSemNota={() => enviar({ pular: true })} naoPossoDisponivel={!naoPossoUsado} onUsarNaoPosso={() => setNaoPossoUsado(true)} />}

            {it.tipo === 'escolha' && it.regioes && it.imagem && (
              <Diagrama img={it.imagem} regioes={it.regioes} rotulos={it.alternativas!} multipla={it.multipla} sel={sel} setSel={setSel} marcadas={marcadas} setMarcadas={setMarcadas} travado={mostrarFeedback} certa={c?.final ? c.certa : null} />
            )}
            {it.tipo === 'grafico' && it.grafico && <GraficoBarras key={chave} {...it.grafico} valor={barras} setValor={setBarras} travado={mostrarFeedback} certa={c?.final && !c.correto ? c.certa : null} />}
            {it.tipo === 'escolha' && it.multipla && !it.regioes && (
              <div role="group" aria-label={`Alternativas: marque ${it.multipla}`} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="text-muted" style={{ fontSize: 14 }}>Marque as {it.multipla} alternativas corretas.</span>
                {it.alternativas!.map((a, i) => {
                  const final = !!c, certas = final && c?.certa ? c.certa.split(' · ') : [], on = marcadas.includes(i);
                  const estado = final && certas.includes(a) ? 'certa' : final && on ? 'errada' : on ? 'sel' : undefined;
                  return (
                    <button key={i} role="checkbox" aria-checked={on} className="opcao" data-estado={estado} aria-disabled={mostrarFeedback} lang={langItem}
                      onClick={() => !mostrarFeedback && setMarcadas(ms => on ? ms.filter(x => x !== i) : [...ms, i])}>
                      <span className="tecla so-desktop">{i + 1}</span>
                      <Icon name={on ? 'square-check' : 'square'} size={18} aria-hidden />
                      <span style={{ flex: 1 }}><Markdown>{a}</Markdown></span>
                      {estado === 'certa' && <Icon name="circle-check" style={{ color: 'var(--ok-forte)' }} />}
                      {estado === 'errada' && <Icon name="x" style={{ color: 'var(--erro)' }} />}
                    </button>
                  );
                })}
              </div>
            )}
            {it.tipo === 'classificar' && it.classificar && <Classificar key={chave} {...it.classificar} valor={grupos} setValor={setGrupos} travado={mostrarFeedback} lang={langItem} />}
            {it.tipo === 'escolha' && !it.multipla && !it.regioes && (
              <div role="radiogroup" aria-label="Alternativas" className={it.alternativas!.every(a => a.length < 28) ? 'opcoes-2col' : ''} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {it.alternativas!.map((a, i) => {
                  const final = !!c, certaTexto = final ? c?.certa : null;
                  const estado = final && certaTexto === a ? 'certa' : final && sel === i && !c?.correto ? 'errada' : sel === i ? 'sel' : undefined;
                  return (
                    <button key={i} role="radio" aria-checked={sel === i} className="opcao" data-estado={estado} aria-disabled={mostrarFeedback} onClick={() => !mostrarFeedback && setSel(i)} lang={langItem}>
                      <span className="tecla so-desktop">{i + 1}</span>
                      {it.imagens?.[i] && <ImagemQuestao img={it.imagens[i]} />}
                      <span style={{ flex: 1 }}><Markdown>{a}</Markdown></span>
                      {estado === 'certa' && <Icon name="circle-check" style={{ color: 'var(--ok-forte)' }} />}
                      {estado === 'errada' && <Icon name="x" style={{ color: 'var(--erro)' }} />}
                    </button>
                  );
                })}
              </div>
            )}
            {it.tipo === 'ponto' && it.plano && <Plano key={chave} {...it.plano} valor={pontos} setValor={setPontos} travado={mostrarFeedback} certos={c?.final && !c.correto && c.certa ? c.certa : null} />}
            {it.tipo === 'lacuna' && it.formato === 'expressao' && <EditorMatematico valor={valor} setValor={setValor} travado={mostrarFeedback} estado={c?.final ? (c.correto ? 'ok' : 'erro') : undefined} />}
            {(it.tipo === 'numerica' || (it.tipo === 'lacuna' && it.formato !== 'expressao')) && (
              <input className="input" autoFocus value={valor} onChange={e => setValor(e.target.value)} disabled={mostrarFeedback} inputMode={it.tipo === 'numerica' ? 'decimal' : 'text'} autoComplete="off" autoCapitalize="off" spellCheck={false}
                placeholder={it.tipo === 'numerica' ? 'Sua resposta (aceita 3,5 · 3.5 · 7/2)' : 'Digite a resposta'} aria-label="Sua resposta" lang={langItem}
                style={{ fontSize: 20, minHeight: 56, fontWeight: 600, borderColor: c?.final ? (c.correto ? 'var(--ok-forte)' : 'var(--erro)') : undefined }} />
            )}
            {it.tipo === 'ordenar' && <Ordenar blocos={it.blocos!} ordem={ordem} setOrdem={setOrdem} travado={mostrarFeedback} lang={langItem} />}
            {it.tipo === 'pares' && it.pares && <Pares key={chave} esquerda={it.pares.esquerda} direita={it.pares.direita} valor={paresSel} setValor={setParesSel} travado={mostrarFeedback} lang={langItem} />}
            {it.tipo === 'dissertativa' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <textarea className="input" rows={6} value={texto} onChange={e => setTexto(e.target.value)} disabled={mostrarFeedback} placeholder="Escreva sua resposta…" aria-label="Sua resposta" maxLength={5000} />
                <label className="btn btn-secondary" style={{ alignSelf: 'flex-start', cursor: 'pointer' }}>
                  <Icon name="camera" size={16} />{imagem ? 'Foto anexada ✓' : 'Foto do caderno'}
                  <input type="file" accept="image/*" capture="environment" hidden onChange={async e => { const f = e.target.files?.[0]; if (f) setImagem(await reduzirImagem(f)); }} />
                </label>
                {semIA && <div className="cartao" style={{ background: 'var(--warn-100)', borderColor: 'transparent' }}><span style={{ fontSize: 14 }}>{erro}</span><button className="btn btn-secondary" onClick={() => enviar({ pular: true })}>Dispensar este exercício</button></div>}
              </div>
            )}
            {it.tipo === 'codigo' && (
              <div className="codigo-split" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="cartao" style={{ gap: 8 }}>
                  <strong style={{ fontSize: 13 }}>Testes visíveis</strong>
                  <pre className="console" style={{ minHeight: 0 }}>{it.testesVisiveis}</pre>
                  <span className="text-muted" style={{ fontSize: 12 }}>+ {(it.testesOcultos ?? '').split('\n').filter(l => l.trim()).length} testes ocultos no Enviar. Use <code>saida</code> para o que o programa imprimiu.</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
                  <EditorCodigo valor={codigo} onChange={setCodigo} linguagem={(it.linguagem as 'python') ?? 'python'} onExecutar={() => rodarCodigo(false)} onEnviar={() => rodarCodigo(true)} />
                  {(rodando || execucao) && <ResultadoCodigo r={execucao} rodando={rodando} visiveis={it.testesVisiveis ?? ''} />}
                  {execucao && c && !revisaoIA && !offline && <button className="btn btn-secondary" style={{ alignSelf: 'flex-start' }} onClick={pedirRevisaoIA} disabled={enviando}><Icon name="sparkles" size={16} />Pedir revisão do professor (IA)</button>}
                  {revisaoIA && <RevisaoIA r={revisaoIA} />}
                </div>
              </div>
            )}

            {permiteDica && respondendo && it.dicas.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {it.dicas.slice(0, dicasVistas).map((d, i) => <p key={i} style={{ margin: 0, padding: '8px 12px', borderRadius: 10, background: 'color-mix(in srgb, var(--xp) 12%, transparent)', fontSize: 14 }}><strong>Dica {i + 1}:</strong> {d}</p>)}
              </div>
            )}
            {respondendo && it.tipo !== 'cartao' && (
              <div style={{ display: 'flex', gap: 16, fontSize: 14 }}>
                {permiteDica && dicasVistas < it.dicas.length && <button className="btn btn-ghost" style={{ paddingInline: 0 }} onClick={() => setDicas(d => d + 1)}><Icon name="lightbulb" size={16} />Dica <span className="tecla so-desktop">H</span></button>}
                {!chefao && !offline && <button className="btn btn-ghost" style={{ paddingInline: 0 }} onClick={() => setTutor(true)}><Icon name="circle-help" size={16} />Não entendi <span className="tecla so-desktop">N</span></button>}
                {fila.pendentes.length > 1 && <button className="btn btn-ghost" style={{ paddingInline: 0, marginLeft: 'auto' }} onClick={pular} title="Vai para o fim da fila, sem contar como erro"><Icon name="skip-forward" size={16} />Pular <span className="tecla so-desktop">P</span></button>}
              </div>
            )}
            {erro && !semIA && <p role="alert" style={{ margin: 0, padding: '8px 12px', borderRadius: 10, background: 'var(--warn-100)', color: 'var(--warn)', fontSize: 14 }}>{erro}</p>}
            {aviso && <p role="status" style={{ margin: 0, fontSize: 14, color: 'var(--ok-forte)' }}>{aviso}</p>}
          </motion.section>
        </AnimatePresence>
      )}
      {it && <Tutor aberto={tutor} onFechar={() => setTutor(false)} licaoId={sessao.licao?.id ?? null} exercicioId={it.tipo === 'cartao' ? null : it.id} enunciado={it.enunciado} ingles={it.materia === 'ing'} />}
    </FocoShell>
  );
}

const TECLAS_MAT: [string, string][] = [['x²', '²'], ['xⁿ', '^'], ['√', '√('], ['a/b', '/'], ['(', '('], [')', ')'], ['π', 'π'], ['×', '×'], ['÷', '÷'], ['−', '−'], ['±', '±'], ['≤', '≤'], ['≥', '≥'], ['≠', '≠'], ['x', 'x'], ['y', 'y']];

/** Editor matemático: campo de texto + teclas de símbolos (inserem no cursor) + prévia em LaTeX. A correção aceita x² = x^2, 2·x = 2x. */
function EditorMatematico({ valor, setValor, travado, estado }: { valor: string; setValor: (v: string) => void; travado: boolean; estado?: 'ok' | 'erro' }) {
  const ref = useRef<HTMLInputElement>(null);
  const inserir = (t: string) => {
    const el = ref.current, ini = el?.selectionStart ?? valor.length, fim = el?.selectionEnd ?? valor.length;
    setValor(valor.slice(0, ini) + t + valor.slice(fim));
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(ini + t.length, ini + t.length); });
  };
  const previa = valor.trim() ? `$${paraLatex(valor)}$` : '';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <input ref={ref} className="input" autoFocus value={valor} onChange={e => setValor(e.target.value)} disabled={travado} autoComplete="off" autoCapitalize="off" spellCheck={false}
        placeholder="Digite a expressão (ex.: x^2 + 3x, √(2), 3/4)" aria-label="Sua resposta (expressão matemática)" aria-describedby="previa-mat"
        style={{ fontSize: 20, minHeight: 56, fontWeight: 600, fontFamily: 'var(--font-mono)', borderColor: estado ? (estado === 'ok' ? 'var(--ok-forte)' : 'var(--erro)') : undefined }} />
      {!travado && (
        <div role="toolbar" aria-label="Símbolos matemáticos" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {TECLAS_MAT.map(([rotulo, t]) => (
            <button key={rotulo} type="button" className="btn btn-secondary" style={{ minWidth: 44, minHeight: 40, padding: '4px 10px', fontWeight: 700 }}
              aria-label={`Inserir ${rotulo}`} onMouseDown={e => e.preventDefault()} onClick={() => inserir(t)}>{rotulo}</button>
          ))}
        </div>
      )}
      <div id="previa-mat" aria-live="polite" style={{ minHeight: 32, padding: '4px 10px', borderRadius: 10, background: 'var(--color-bg)' }}>
        {previa ? <Markdown>{previa}</Markdown> : <span className="text-muted" style={{ fontSize: 13 }}>A prévia da expressão aparece aqui.</span>}
      </div>
    </div>
  );
}

/** Plano cartesiano: toque perto de uma interseção para marcar (encaixa no inteiro mais próximo); toque de novo para tirar. Também dá para digitar x e y. */
function Plano({ min, max, quantos, referencias, valor, setValor, travado, certos }: { min: number; max: number; quantos: number; referencias: [number, number, string][]; valor: [number, number][]; setValor: (v: [number, number][]) => void; travado: boolean; certos: string | null }) {
  const [px, setPx] = useState(''), [py, setPy] = useState('');
  const n = max - min, T = 320, u = T / n, X = (x: number) => (x - min) * u, Y = (y: number) => (max - y) * u;
  const tem = (x: number, y: number) => valor.some(p => p[0] === x && p[1] === y);
  const alternar = (x: number, y: number) => {
    if (travado || x < min || x > max || y < min || y > max) return;
    if (tem(x, y)) setValor(valor.filter(p => !(p[0] === x && p[1] === y)));
    else if (valor.length < quantos) setValor([...valor, [x, y]]);
    else setValor([...valor.slice(1), [x, y]]); // cheio: troca o mais antigo
  };
  const clique = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), k = (T + 28) / r.width;
    alternar(Math.round(((e.clientX - r.left) * k - 14) / u + min), Math.round(max - ((e.clientY - r.top) * k - 14) / u));
  };
  const linhas = Array.from({ length: n + 1 }, (_, i) => min + i);
  const certosPts = (certos ?? '').match(/\((-?\d+), (-?\d+)\)/g)?.map(m => m.match(/-?\d+/g)!.map(Number) as [number, number]) ?? [];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
      <span className="text-muted" style={{ fontSize: 14, alignSelf: 'flex-start' }}>Marque {quantos === 1 ? 'o ponto' : `os ${quantos} pontos`} no plano ({valor.length}/{quantos}). Toque de novo para tirar.</span>
      <svg viewBox={`-14 -14 ${T + 28} ${T + 28}`} role="img" aria-label={`Plano cartesiano de ${min} a ${max}. Pontos marcados: ${valor.map(p => `(${p[0]}, ${p[1]})`).join(', ') || 'nenhum'}`}
        onClick={clique} style={{ width: '100%', maxWidth: 380, touchAction: 'manipulation', cursor: travado ? 'default' : 'crosshair', background: 'var(--color-surface)', borderRadius: 14 }}>
        {linhas.map(v => (
          <g key={v}>
            <line x1={X(v)} y1={0} x2={X(v)} y2={T} stroke="var(--line)" strokeWidth={1} />
            <line x1={0} y1={Y(v)} x2={T} y2={Y(v)} stroke="var(--line)" strokeWidth={1} />
          </g>
        ))}
        {min <= 0 && max >= 0 && <line x1={X(0)} y1={0} x2={X(0)} y2={T} stroke="var(--color-text)" strokeWidth={2} />}
        {min <= 0 && max >= 0 && <line x1={0} y1={Y(0)} x2={T} y2={Y(0)} stroke="var(--color-text)" strokeWidth={2} />}
        {linhas.filter(v => v !== 0 && (n <= 12 || v % 2 === 0)).map(v => (
          <g key={`r${v}`} fontSize={10} fill="currentColor" opacity={0.7} style={{ pointerEvents: 'none' }}>
            <text x={X(v)} y={Y(0) + 12} textAnchor="middle">{v}</text>
            <text x={X(0) - 4} y={Y(v) + 3} textAnchor="end">{v}</text>
          </g>
        ))}
        {referencias.map(([x, y, r]) => (
          <g key={`ref${x},${y}`} style={{ pointerEvents: 'none' }}>
            <circle cx={X(x)} cy={Y(y)} r={5} fill="var(--ice)" />
            <text x={X(x) + 7} y={Y(y) - 7} fontSize={12} fontWeight={700} fill="var(--ice)">{r}</text>
          </g>
        ))}
        {certosPts.map(([x, y]) => <circle key={`c${x},${y}`} cx={X(x)} cy={Y(y)} r={9} fill="none" stroke="var(--ok-forte)" strokeWidth={3} strokeDasharray="4 3" />)}
        {valor.map(([x, y]) => <motion.circle key={`p${x},${y}`} initial={{ r: 0 }} animate={{ r: 7 }} cx={X(x)} cy={Y(y)} fill="var(--cor, var(--color-accent))" stroke="#fff" strokeWidth={2} />)}
      </svg>
      {!travado && (
        <form style={{ display: 'flex', gap: 6, alignItems: 'center', alignSelf: 'flex-start', flexWrap: 'wrap' }}
          onSubmit={e => { e.preventDefault(); const x = Number(px), y = Number(py); if (px.trim() && py.trim() && Number.isInteger(x) && Number.isInteger(y)) { alternar(x, y); setPx(''); setPy(''); } }}>
          <span style={{ fontSize: 14 }}>ou digite:</span>
          (<input className="input" value={px} onChange={e => setPx(e.target.value)} inputMode="numeric" aria-label="Coordenada x" style={{ width: 64, minHeight: 40 }} />,
          <input className="input" value={py} onChange={e => setPy(e.target.value)} inputMode="numeric" aria-label="Coordenada y" style={{ width: 64, minHeight: 40 }} />)
          <button className="btn btn-secondary" type="submit" style={{ minHeight: 40 }}>Marcar</button>
        </form>
      )}
    </div>
  );
}

/** Diagrama clicável: a imagem inteira com regiões tocáveis por cima. Uma certa (rádio) ou várias (caixas). Depois de responder, mostra o nome de cada região. */
function Diagrama({ img, regioes, rotulos, multipla, sel, setSel, marcadas, setMarcadas, travado, certa }: {
  img: ImagemBloco; regioes: [number, number, number, number][]; rotulos: string[]; multipla?: number; sel: number | null; setSel: (i: number) => void;
  marcadas: number[]; setMarcadas: (f: (m: number[]) => number[]) => void; travado: boolean; certa: string | null;
}) {
  const certas = certa ? certa.split(' · ') : [];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span className="text-muted" style={{ fontSize: 14 }}>{multipla ? `Toque nas ${multipla} partes corretas da imagem.` : 'Toque na parte correta da imagem.'}</span>
      <div role={multipla ? 'group' : 'radiogroup'} aria-label="Regiões do diagrama" style={{ position: 'relative', width: '100%', maxWidth: 520, alignSelf: 'center' }}>
        {img.src ? <img src={img.src} alt={img.alt} style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 14 }} /> : <span role="img" aria-label={img.alt} style={{ fontSize: 120 }}>{img.emoji}</span>}
        {regioes.map(([x, y, w, h], i) => {
          const on = multipla ? marcadas.includes(i) : sel === i;
          const estado = travado && certas.includes(rotulos[i]) ? 'certa' : travado && on ? 'errada' : on ? 'sel' : undefined;
          const corBorda = estado === 'certa' ? 'var(--ok-forte)' : estado === 'errada' ? 'var(--erro)' : on ? 'var(--cor, var(--color-accent))' : 'color-mix(in srgb, var(--color-text) 35%, transparent)';
          return (
            <button key={i} type="button" role={multipla ? 'checkbox' : 'radio'} aria-checked={on} aria-label={travado ? rotulos[i] : `Região ${i + 1}`} aria-disabled={travado}
              onClick={() => { if (travado) return; if (multipla) setMarcadas(m => (m.includes(i) ? m.filter(k => k !== i) : [...m, i])); else setSel(i); }}
              style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, minWidth: 28, minHeight: 28, borderRadius: 10, cursor: travado ? 'default' : 'pointer',
                border: `${on || estado ? 3 : 2}px ${on || estado ? 'solid' : 'dashed'} ${corBorda}`, background: on ? 'color-mix(in srgb, var(--cor, var(--color-accent)) 22%, transparent)' : 'transparent', padding: 0 }}>
              {travado && <span style={{ position: 'absolute', left: 2, top: 2, fontSize: 11, fontWeight: 800, padding: '1px 5px', borderRadius: 6, background: 'var(--color-surface)' }}>{rotulos[i]}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Construir gráfico de barras: cada barra sobe e desce em passos da escala (botões + controle deslizante, acessível pelo teclado). */
function GraficoBarras({ rotulos, max, passo, valor, setValor, travado, certa }: { rotulos: string[]; max: number; passo: number; valor: number[]; setValor: (v: number[]) => void; travado: boolean; certa: string | null }) {
  const H = 200, marcas = Array.from({ length: Math.floor(max / passo) + 1 }, (_, i) => i * passo).filter((_, i, a) => a.length <= 11 || i % Math.ceil(a.length / 10) === 0);
  const certos = certa ? rotulos.map(t => Number((certa.split(' · ').find(p => p.startsWith(`${t}: `)) ?? '').slice(t.length + 2).replace(/\./g, '').replace(',', '.'))) : null;
  const mudar = (i: number, v: number) => { if (travado) return; const n = [...valor]; n[i] = Math.min(max, Math.max(0, Math.round(v / passo) * passo)); setValor(n); };
  const fmt = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'stretch' }}>
        <div aria-hidden style={{ position: 'relative', width: 36, height: H, fontSize: 11, opacity: 0.7 }}>
          {marcas.map(m => <span key={m} style={{ position: 'absolute', right: 4, bottom: (m / max) * H - 6 }}>{fmt(m)}</span>)}
        </div>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: `repeat(${rotulos.length}, 1fr)`, gap: 8, height: H, borderLeft: '2px solid var(--color-text)', borderBottom: '2px solid var(--color-text)', padding: '0 6px' }}>
          {rotulos.map((t, i) => {
            const v = valor[i] ?? 0, errada = certos && Math.abs(certos[i] - v) > 1e-9;
            return (
              <div key={t} style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                {certos && errada && <div aria-hidden style={{ position: 'absolute', bottom: 0, width: '70%', height: `${(certos[i] / max) * 100}%`, border: '3px dashed var(--ok-forte)', borderRadius: '8px 8px 0 0' }} />}
                <motion.div animate={{ height: `${(v / max) * 100}%` }} transition={{ duration: 0.15 }} style={{ width: '70%', minHeight: 2, borderRadius: '8px 8px 0 0', background: errada ? 'var(--erro)' : 'var(--cor, var(--color-accent))' }} />
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(140px, 1fr))`, gap: 8 }}>
        {rotulos.map((t, i) => (
          <div key={t} className="cartao" style={{ gap: 4, padding: 8 }}>
            <strong style={{ fontSize: 14 }}>{t}: <span className="tnum">{fmt(valor[i] ?? 0)}</span></strong>
            {!travado && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button type="button" className="btn btn-secondary btn-icon" aria-label={`Diminuir ${t}`} onClick={() => mudar(i, (valor[i] ?? 0) - passo)}>−</button>
                <input type="range" min={0} max={max} step={passo} value={valor[i] ?? 0} onChange={e => mudar(i, Number(e.target.value))} aria-label={`Valor de ${t}`} style={{ flex: 1, minWidth: 0 }} />
                <button type="button" className="btn btn-secondary btn-icon" aria-label={`Aumentar ${t}`} onClick={() => mudar(i, (valor[i] ?? 0) + passo)}>+</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Classificar: toque num item e depois no grupo (ou arraste, no computador). Tocar num item já colocado o devolve. */
function Classificar({ categorias, itens, valor, setValor, travado, lang }: { categorias: string[]; itens: string[]; valor: Record<string, number>; setValor: (v: Record<string, number>) => void; travado: boolean; lang?: string }) {
  const [ativo, setAtivo] = useState<string | null>(null);
  const soltos = itens.filter(t => valor[t] == null);
  const por = (t: string, k: number) => { if (travado) return; setValor({ ...valor, [t]: k }); const prox = soltos.find(x => x !== t); setAtivo(prox ?? null); };
  const tirar = (t: string) => { if (travado) return; const v = { ...valor }; delete v[t]; setValor(v); setAtivo(t); };
  const chip = (t: string, colocado: boolean) => (
    <button key={t} type="button" className="opcao" draggable={!travado} onDragStart={e => { e.dataTransfer.setData('text/plain', t); setAtivo(t); }}
      aria-pressed={!colocado && ativo === t} data-estado={!colocado && ativo === t ? 'sel' : undefined} aria-disabled={travado}
      aria-label={colocado ? `${t}: toque para tirar do grupo` : `${t}${ativo === t ? ', selecionado' : ''}`}
      onClick={() => (colocado ? tirar(t) : !travado && setAtivo(ativo === t ? null : t))} style={{ width: 'auto', minHeight: 44, padding: '8px 14px' }}>
      <Markdown>{t}</Markdown>
    </button>
  );
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} lang={lang}>
      <span className="text-muted" style={{ fontSize: 14 }}>{soltos.length ? 'Toque num item e depois no grupo dele (ou arraste).' : 'Tudo no lugar. Toque num item para mudar.'}</span>
      {soltos.length > 0 && <div role="group" aria-label="Itens para classificar" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{soltos.map(t => chip(t, false))}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${categorias.length > 2 ? 140 : 160}px, 1fr))`, gap: 10 }}>
        {categorias.map((cat, k) => (
          <div key={cat} role="group" aria-label={`Grupo ${cat}`} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const t = e.dataTransfer.getData('text/plain'); if (itens.includes(t)) por(t, k); }}
            style={{ border: '2px dashed var(--line)', borderRadius: 14, padding: 10, minHeight: 96, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button type="button" className="btn btn-ghost" disabled={travado || !ativo || valor[ativo] != null} onClick={() => ativo && por(ativo, k)}
              aria-label={ativo ? `Pôr ${ativo} em ${cat}` : cat} style={{ justifyContent: 'flex-start', paddingInline: 4, fontWeight: 800 }}>{cat}</button>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{itens.filter(t => valor[t] === k).map(t => chip(t, true))}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Ordenar({ blocos, ordem, setOrdem, travado, lang }: { blocos: string[]; ordem: string[]; setOrdem: (o: string[]) => void; travado: boolean; lang?: string }) {
  const restantes = useMemo(() => { const usados = [...ordem]; return blocos.filter(b => { const i = usados.indexOf(b); if (i >= 0) { usados.splice(i, 1); return false; } return true; }); }, [blocos, ordem]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }} lang={lang}>
      <div aria-label="Sua ordem" style={{ minHeight: 64, padding: 10, borderRadius: 14, border: '2px dashed var(--line)', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {!ordem.length && <span className="text-muted" style={{ fontSize: 14 }}>Toque nos blocos abaixo, na ordem certa.</span>}
        {ordem.map((b, i) => (
          <motion.div layout key={`${b}-${i}`} transition={spring} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span className="tecla">{i + 1}</span>
            <button className="opcao" style={{ minHeight: 44, padding: '8px 12px' }} aria-disabled={travado} onClick={() => !travado && setOrdem(ordem.filter((_, j) => j !== i))} aria-label={`${b}: remover`}><Markdown>{b}</Markdown></button>
            {!travado && i > 0 && <button className="btn btn-ghost btn-icon" aria-label="Subir" onClick={() => { const o = [...ordem]; [o[i - 1], o[i]] = [o[i], o[i - 1]]; setOrdem(o); }}><Icon name="arrow-up" size={16} /></button>}
          </motion.div>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {restantes.map((b, i) => <motion.button layout key={`${b}-${i}`} className="opcao" style={{ width: 'auto', minHeight: 44, padding: '8px 14px' }} aria-disabled={travado} onClick={() => !travado && setOrdem([...ordem, b])}><Markdown>{b}</Markdown></motion.button>)}
      </div>
    </div>
  );
}

function CartaoPalavra({ p, virado }: { p: NonNullable<ItemPublico['palavra']>; virado: boolean }) {
  return (
    <div className="cartao" style={{ alignItems: 'center', textAlign: 'center', padding: '28px 16px', gap: 10, borderWidth: 2 }}>
      {p.nova && <span className="pilula" style={{ background: 'var(--ice-100)', color: 'var(--ice)' }}>palavra nova</span>}
      <strong lang="en" style={{ font: '700 34px/1.1 var(--font-heading)' }}>{p.word}</strong>
      {p.pos && <span className="text-muted" style={{ fontSize: 13 }}>{p.pos}</span>}
      {p.exampleEn && <p lang="en" style={{ margin: 0, fontSize: 16, fontStyle: 'italic' }}>“{p.exampleEn}”</p>}
      <button className="btn btn-ghost" onClick={() => { try { const u = new SpeechSynthesisUtterance(`${p.word}. ${p.exampleEn}`); u.lang = 'en-US'; u.rate = 0.9; speechSynthesis.speak(u); } catch { /* sem voz */ } }}><Icon name="volume" size={16} />Ouvir</button>
      <AnimatePresence>{virado && (
        <motion.div initial={{ opacity: 0, rotateX: 80 }} animate={{ opacity: 1, rotateX: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 10, borderTop: '1px solid var(--line)', width: '100%' }}>
          <strong style={{ fontSize: 20 }}>{p.meaningPt || '(sem tradução cadastrada)'}</strong>
          {p.examplePt && <span className="text-muted" style={{ fontSize: 14 }}>{p.examplePt}</span>}
        </motion.div>
      )}</AnimatePresence>
      {!virado && <span className="text-muted so-desktop" style={{ fontSize: 12 }}>Espaço mostra o significado · 1 não lembrei · 2 lembrei</span>}
    </div>
  );
}

function ResultadoCodigo({ r, rodando, visiveis }: { r: ResultadoExecucao | null; rodando: string | null; visiveis: string }) {
  const vis = new Set(visiveis.split('\n').map(s => s.trim()));
  if (rodando) return <pre className="console" aria-live="polite">{rodando}</pre>;
  if (!r) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} aria-live="polite">
      <pre className="console">{r.saida || (r.erro ? '' : '(o programa não imprimiu nada)')}{r.erro && <span style={{ color: '#fca5a5' }}>{`${r.saida ? '\n' : ''}${r.erro.tipo}: ${r.erro.msg}${r.erro.linha ? ` (linha ${r.erro.linha})` : ''}`}</span>}</pre>
      {r.testes.length > 0 && (
        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
          {r.testes.map((t, i) => (
            <li key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <Icon name={t.ok ? 'circle-check' : 'x'} size={16} style={{ color: t.ok ? 'var(--ok-forte)' : 'var(--erro)', marginTop: 2 }} />
              <span><code style={{ fontFamily: 'var(--font-mono)' }}>{vis.has(t.teste.trim()) ? t.teste : `teste oculto ${i + 1}`}</code>{!t.ok && t.msg && <span className="text-muted"> — {t.msg}</span>}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RevisaoIA({ r }: { r: Record<string, unknown> }) {
  const s = (k: string) => (typeof r[k] === 'string' ? (r[k] as string) : '');
  const boas = Array.isArray(r.boas_praticas) ? (r.boas_praticas as string[]) : [];
  return (
    <div className="cartao" style={{ gap: 8, borderColor: 'var(--prog)' }}>
      <strong style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Icon name="sparkles" size={16} style={{ color: 'var(--prog)' }} />Revisão do professor · nota {String(r.nota ?? '—')}/10</strong>
      {s('explicacao_do_erro') && <Markdown>{s('explicacao_do_erro')}</Markdown>}
      {s('dica') && <p style={{ margin: 0, fontSize: 14 }}><strong>Dica:</strong> {s('dica')}</p>}
      {boas.length > 0 && <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>{boas.map((b, i) => <li key={i}>{b}</li>)}</ul>}
      {s('solucao_sugerida') && <Markdown>{'```python\n' + s('solucao_sugerida') + '\n```'}</Markdown>}
      {s('proximo_passo') && <p className="text-muted" style={{ margin: 0, fontSize: 13 }}>Próximo passo: {s('proximo_passo')}</p>}
    </div>
  );
}

function FeedbackDissertativa({ f }: { f: Record<string, unknown> }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14 }}>
      {typeof f.transcricao === 'string' && f.transcricao && <details><summary style={{ cursor: 'pointer' }}>O que a IA leu</summary><p style={{ whiteSpace: 'pre-wrap' }}>{f.transcricao}</p></details>}
      {typeof f.primeiro_passo_errado === 'number' && <p style={{ margin: 0 }}><strong>Primeiro passo com problema:</strong> {f.primeiro_passo_errado}</p>}
      {typeof f.explicacao === 'string' && <Markdown>{f.explicacao}</Markdown>}
      {typeof f.dica === 'string' && f.dica && <p style={{ margin: 0 }}><strong>Dica:</strong> {f.dica}</p>}
      <span className="text-muted" style={{ fontSize: 12 }}>Nota da IA: {String(f.nota ?? '—')}/10 (estimativa)</span>
    </div>
  );
}

/** Listening: ouve a frase (normal ou devagar, 0,7×); a transcrição só aparece depois da resposta.
 *  Usa o áudio gravado (`audioUrl`) se houver; senão, a voz do navegador no idioma da trilha. Nunca toca sozinho. */
function Ouvir({ texto, lang, audioUrl }: { texto: string; lang: string; audioUrl?: string }) {
  const [tocando, setTocando] = useState(false), [vezes, setVezes] = useState(0), [semVoz, setSemVoz] = useState(false);
  const arquivo = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => arquivo.current?.pause(), []);
  const tocar = async (v: number) => {
    setTocando(true); setVezes(n => n + 1);
    let ok = false;
    if (audioUrl) {
      ok = await new Promise<boolean>(res => {
        arquivo.current?.pause();
        const a = new Audio(audioUrl); arquivo.current = a; a.playbackRate = v;
        a.onended = () => res(true); a.onerror = () => res(false); a.play().catch(() => res(false));
      });
    }
    if (!ok) {
      await vozesProntas();
      if (temVozPara(lang) === false) setSemVoz(true);
      else await ouvir(texto, lang, v);
    }
    setTocando(false);
  };
  if (!audioUrl && (!temVoz() || semVoz)) return <p className="cartao" role="status" style={{ margin: 0 }}>Este aparelho não tem voz para ler o áudio neste idioma. Transcrição: <span lang={lang.slice(0, 2)}>“{texto}”</span></p>;
  return (
    <div className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap', borderColor: 'var(--cor)' }}>
      <button onClick={() => tocar(1)} disabled={tocando} aria-label="Ouvir o áudio" autoFocus
        style={{ width: 64, height: 64, borderRadius: '50%', border: 0, cursor: 'pointer', display: 'grid', placeItems: 'center', background: 'var(--cor)', color: 'var(--texto-sobre-materia)', animation: tocando ? 'pulse 1s infinite' : 'none' }}>
        <Icon name="volume" size={30} />
      </button>
      <div style={{ flex: 1, minWidth: 160, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <strong aria-live="polite">{tocando ? 'Tocando…' : vezes ? 'Ouvir de novo' : 'Toque para ouvir'}</strong>
        <button className="btn btn-ghost" style={{ alignSelf: 'flex-start', paddingInline: 0, minHeight: 32 }} onClick={() => tocar(VELOCIDADE_DEVAGAR)} disabled={tocando}><Icon name="turtle" size={14} />Ouvir devagar (0,7×)</button>
      </div>
      {vezes > 0 && <span className="text-muted" style={{ fontSize: 12 }}>{vezes}× ouvido</span>}
    </div>
  );
}

/** Imagem do enunciado ou de uma alternativa: arquivo próprio em public/ (carregado sob demanda) ou emoji, sempre com alt. */
function ImagemQuestao({ img, grande = false }: { img: ImagemBloco; grande?: boolean }) {
  const t = grande ? 120 : 44;
  if (img.src) return <img src={img.src} alt={img.alt} loading="lazy" decoding="async" width={t} height={t} style={{ width: t, height: t, objectFit: 'contain', alignSelf: grande ? 'center' : undefined, flex: 'none' }} />;
  return <span role="img" aria-label={img.alt} style={{ fontSize: Math.round(t * 0.75), lineHeight: 1, alignSelf: grande ? 'center' : undefined, flex: 'none' }}>{img.emoji}</span>;
}

/** Associar pares: toque num item da esquerda e depois no par dele à direita. Tocar num item já ligado desfaz o par. */
function Pares({ esquerda, direita, valor, setValor, travado, lang }: { esquerda: string[]; direita: string[]; valor: string[]; setValor: (v: string[]) => void; travado: boolean; lang?: string }) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const atual = esquerda.map((_, i) => valor[i] ?? '');
  const parDe = (d: string) => atual.indexOf(d);
  const CORES = ['var(--mat)', 'var(--por)', 'var(--prog)', 'var(--esp)', 'var(--bio)', 'var(--qui)'];
  const tocarEsq = (i: number) => {
    if (travado) return;
    if (atual[i]) { const v = [...atual]; v[i] = ''; setValor(v); setAtivo(i); return; }
    setAtivo(ativo === i ? null : i);
  };
  const tocarDir = (d: string) => {
    if (travado) return;
    const j = parDe(d);
    if (j >= 0) { const v = [...atual]; v[j] = ''; setValor(v); return; }
    const i = ativo ?? atual.findIndex(x => !x);
    if (i < 0) return;
    const v = [...atual]; v[i] = d; setValor(v);
    const prox = v.findIndex(x => !x);
    setAtivo(prox >= 0 ? prox : null);
  };
  return (
    <div className="pares" lang={lang}>
      <span className="text-muted" style={{ gridColumn: '1 / -1', fontSize: 14 }}>Toque num item da esquerda e depois no par dele.</span>
      <div role="group" aria-label="Itens" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {esquerda.map((e, i) => (
          <button key={e} type="button" className="opcao" aria-pressed={ativo === i} aria-disabled={travado} onClick={() => tocarEsq(i)}
            aria-label={atual[i] ? `${e}, ligado a ${atual[i]}. Toque para desfazer` : `${e}${ativo === i ? ', selecionado' : ''}`}
            data-estado={ativo === i ? 'sel' : undefined} style={{ minHeight: 48, borderColor: atual[i] ? CORES[i % CORES.length] : undefined, borderWidth: atual[i] ? 2 : undefined }}>
            <span style={{ flex: 1 }}><Markdown>{e}</Markdown></span>
            {atual[i] && <span aria-hidden className="pares-marca" style={{ background: CORES[i % CORES.length] }}>{i + 1}</span>}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Pares" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {direita.map(d => {
          const j = parDe(d);
          return (
            <button key={d} type="button" className="opcao" aria-pressed={j >= 0} aria-disabled={travado} onClick={() => tocarDir(d)}
              aria-label={j >= 0 ? `${d}, ligado a ${esquerda[j]}. Toque para desfazer` : d}
              style={{ minHeight: 48, borderColor: j >= 0 ? CORES[j % CORES.length] : undefined, borderWidth: j >= 0 ? 2 : undefined, opacity: j >= 0 ? 0.85 : 1 }}>
              {j >= 0 && <span aria-hidden className="pares-marca" style={{ background: CORES[j % CORES.length] }}>{j + 1}</span>}
              <span style={{ flex: 1 }}><Markdown>{d}</Markdown></span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Pronúncia palavra a palavra (sem IA): verde = o reconhecimento entendeu; vermelho = treinar (toque para ouvir). */
function Pronuncia({ dito, frase, lang, voz }: { dito: string; frase: string; lang?: string; voz: string }) {
  const a = avaliarPronuncia(dito, frase);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <p style={{ margin: 0, fontSize: 14 }}><strong>Pronúncia:</strong> <span className="tnum">{a.nota}%</span> das palavras reconhecidas{a.treinar.length ? '. Toque nas vermelhas para ouvir.' : '. 👏'}</p>
      <p style={{ margin: 0, display: 'flex', flexWrap: 'wrap', gap: 6 }} lang={lang} aria-label="Palavras da frase e se foram reconhecidas">
        {a.palavras.map((p, i) => p.ok
          ? <span key={i} style={{ color: 'var(--ok-forte)', fontWeight: 700 }}>{p.palavra}</span>
          : <button key={i} type="button" className="btn btn-ghost" onClick={() => ouvir(p.palavra, voz, VELOCIDADE_DEVAGAR)} aria-label={`Ouvir ${p.palavra}: não reconhecida`}
            style={{ minHeight: 32, paddingInline: 6, color: 'var(--erro)', fontWeight: 700, textDecoration: 'underline dotted' }}>{p.palavra}</button>)}
      </p>
    </div>
  );
}
