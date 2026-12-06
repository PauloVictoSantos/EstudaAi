'use client';
// Exercício de FALAR (inglês, espanhol, francês). Microfone pré-aquecido, detector de voz com fim automático,
// texto ao vivo, várias alternativas do reconhecedor comparadas com todas as respostas aceitas (compareSpeech),
// até 3 tentativas (só a última conta como erro), "não ouvi" nunca conta, e alternativa sem microfone.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Icon } from '@/components/Icon';
import { feedback } from '@/lib/feedback';
import { ouvir, VELOCIDADE_DEVAGAR } from '@/lib/fala';
import { drawCheck, fadeUp, pop, shake, useMotionSafe } from '@/lib/ui/motion';
import { compareSpeech, dicaPronuncia, normalizarFala, type ResultadoFala } from '@/lib/speech/compare';
import { idiomaDoLang, speechConfig } from '@/lib/speech/config';
import { escutar, prepararLocal, temReconhecimentoFala, usaLocal, type AvisoVolume, type EstadoEscuta } from '@/lib/speech/escuta';
import { abrirMicrofone, codigoDoErroMidia, estadoPermissao, MENSAGEM_ERRO, nivelMicrofone, temMidia, type CodigoErroFala } from '@/lib/speech/microfone';
import { registrarTentativa } from '@/lib/speech/metricas';
import { lerPrefsFala, salvarPrefsFala } from '@/lib/speech/prefs';

export interface RespostaFala { valor: string; alternativas?: string[]; rigor?: 'tolerante' | 'normal' | 'rigido' }
type Fase = 'explicar' | 'pronto' | 'ouvindo' | 'analisando' | 'tentativa' | 'erro' | 'digitar';

const AZUL = 'var(--color-accent, #2563EB)', LARANJA = 'var(--xp)';
const COR: Record<'ok' | 'quase' | 'falta', string> = { ok: 'var(--ok-forte)', quase: 'var(--warn)', falta: 'var(--erro)' };
const MARCA: Record<'ok' | 'quase' | 'falta', string> = { ok: '✓', quase: '≈', falta: '✗' };
const NOME_IDIOMA = { en: 'inglês', es: 'espanhol', fr: 'francês' } as const;

export function Falar({ frase, aceitas, lang, dificuldade = 2, travado, onEnviar, onSemNota, naoPossoDisponivel, onUsarNaoPosso }: {
  frase: string; aceitas?: string[]; lang: string; dificuldade?: number; travado: boolean;
  onEnviar: (r: RespostaFala) => void;
  /** Ouvir e repetir sem nota: dispensa a questão (não conta erro nem acerto). */
  onSemNota: () => void;
  /** "Não posso falar agora" ainda não foi usado nesta lição. */
  naoPossoDisponivel: boolean; onUsarNaoPosso: () => void;
}) {
  const idioma = idiomaDoLang(lang);
  const prefs = useMemo(() => lerPrefsFala(), []);
  const suporte = useMemo(() => temReconhecimentoFala() && temMidia(), []);
  const respostas = useMemo(() => [frase, ...(aceitas ?? [])], [frase, aceitas]);
  // pré-calcula a forma normalizada (a comparação na hora fica instantânea; aqui também aquece o código)
  useMemo(() => respostas.map(r => normalizarFala(r, idioma)), [respostas, idioma]);

  const [fase, setFase] = useState<Fase>(() => (!suporte || prefs.modo === 'digitar' ? 'digitar' : 'pronto'));
  const [parcial, setParcial] = useState(''), [estado, setEstado] = useState<EstadoEscuta | null>(null);
  const [nivel, setNivel] = useState(0), [aviso, setAviso] = useState<AvisoVolume>(null);
  const [resultado, setResultado] = useState<ResultadoFala | null>(null), [tentativas, setTentativas] = useState(0), [errosSeguidos, setErrosSeguidos] = useState(0);
  const [mensagem, setMensagem] = useState(''), [codigoErro, setCodigoErro] = useState<CodigoErroFala | null>(null);
  const [digitado, setDigitado] = useState(''), [ajuda, setAjuda] = useState(false);
  const sessao = useRef<{ parar: () => void; cancelar: () => void } | null>(null);
  const { reduzido } = useMotionSafe();

  // primeira vez numa atividade de fala: explica antes de pedir a permissão; depois, pré-aquece o microfone
  useEffect(() => {
    if (!suporte || fase === 'digitar') return;
    let vivo = true;
    prepararLocal(lang).catch(() => {});
    estadoPermissao().then(p => {
      if (!vivo) return;
      if (p === 'granted') abrirMicrofone().catch(() => {});
      else if (p === 'prompt' && !prefs.permissaoExplicada) setFase('explicar');
      else if (p === 'denied') { setCodigoErro('permissao'); setFase('erro'); }
    });
    return () => { vivo = false; sessao.current?.cancelar(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const permitir = async () => {
    salvarPrefsFala({ permissaoExplicada: true });
    try { await abrirMicrofone(); setFase('pronto'); }
    catch (e) { setCodigoErro(codigoDoErroMidia(e)); setFase('erro'); registrarTentativa({ tipo: 'erro', codigo: codigoDoErroMidia(e) }, idioma); }
  };

  const avaliar = useCallback((alts: string[]) => compareSpeech(alts, respostas, { idioma, rigor: prefs.rigor, dificuldade }), [respostas, idioma, prefs.rigor, dificuldade]);

  const gravar = async () => {
    if (travado) return;
    if (fase === 'ouvindo') { sessao.current?.parar(); return; }
    setMensagem(''); setParcial(''); setResultado(null); setAviso(null); setCodigoErro(null);
    try { await abrirMicrofone(); }
    catch (e) {
      const c = codigoDoErroMidia(e);
      registrarTentativa({ tipo: 'erro', codigo: c }, idioma);
      setCodigoErro(c); setFase('erro'); return;
    }
    feedback.trigger('mic-on');
    setFase('ouvindo');
    let analisando: ReturnType<typeof setTimeout> | null = null, desistir: ReturnType<typeof setTimeout> | null = null;
    const s = escutar({
      lang, sensMic: prefs.sensMic, local: usaLocal(lang), nivel: nivelMicrofone,
      aoParcial: setParcial,
      aoNivel: (n, a) => { setNivel(n); setAviso(a); },
      aoEstado: e => {
        setEstado(e);
        if (e === 'finalizando') {
          feedback.trigger('mic-off');
          analisando = setTimeout(() => setFase('analisando'), speechConfig.tempos.analisandoMs);
          desistir = setTimeout(() => s.cancelar(), speechConfig.tempos.timeoutMs);
        }
      },
    });
    sessao.current = s;
    const r = await s.promessa;
    if (analisando) clearTimeout(analisando);
    if (desistir) clearTimeout(desistir);
    sessao.current = null; setEstado(null); setNivel(0);
    if (r.tipo === 'cancelado') { setMensagem('A análise demorou demais. Toque no microfone para tentar de novo.'); setFase('pronto'); return; }
    if (r.tipo === 'nada') {
      registrarTentativa(r, idioma);
      feedback.trigger('nao-ouvi');
      setMensagem('Não ouvi nada. Tente de novo (isso não conta como erro).'); setFase('pronto'); return;
    }
    if (r.tipo === 'erro') { registrarTentativa(r, idioma); setCodigoErro(r.codigo); setFase('erro'); return; }
    const av = avaliar(r.alternativas);
    registrarTentativa(r, idioma, av.accepted);
    setParcial(av.bestAlternative); setResultado(av);
    const n = tentativas + 1;
    setTentativas(n);
    if (av.accepted) { setErrosSeguidos(0); setFase('tentativa'); onEnviar({ valor: av.bestAlternative, alternativas: r.alternativas.slice(0, 5), rigor: prefs.rigor }); return; }
    setErrosSeguidos(x => x + 1);
    if (n >= speechConfig.tentativas) { setFase('tentativa'); onEnviar({ valor: av.bestAlternative, alternativas: r.alternativas.slice(0, 5), rigor: prefs.rigor }); return; }
    feedback.trigger('quase');
    setFase('tentativa');
  };

  const enviarDigitado = () => {
    const t = digitado.trim();
    if (!t || travado) return;
    setResultado(avaliar([t]));
    onEnviar({ valor: t, rigor: prefs.rigor });
  };

  // teclado: espaço ou Enter no microfone já funcionam pelo <button>
  const restam = speechConfig.tentativas - tentativas;
  const mostrarNaoPosso = naoPossoDisponivel && errosSeguidos >= speechConfig.errosParaAlternativa && !travado && fase === 'tentativa';
  const ouvindo = fase === 'ouvindo';

  return (
    <div className="cartao" style={{ alignItems: 'center', textAlign: 'center', gap: 12, borderColor: ouvindo ? AZUL : 'var(--line)' }}>
      {/* frase esperada, marcada palavra por palavra depois da tentativa */}
      <motion.p lang={idioma} style={{ margin: 0, fontSize: 22, fontWeight: 700, lineHeight: 1.5, display: 'flex', flexWrap: 'wrap', gap: '4px 8px', justifyContent: 'center' }}
        variants={reduzido ? undefined : shake} animate={resultado && !resultado.accepted && !reduzido ? 'shake' : 'rest'}>
        {(resultado?.words ?? frase.split(/\s+/).map(p => ({ palavra: p, estado: null as null | 'ok' | 'quase' | 'falta' }))).map((w, i) => (
          <motion.span key={`${i}-${w.estado}`} variants={reduzido || !w.estado ? undefined : pop} initial={w.estado ? 'hidden' : false} animate="show"
            style={w.estado ? { color: COR[w.estado], textDecoration: w.estado === 'ok' ? 'none' : `underline ${w.estado === 'quase' ? 'wavy' : 'solid'} 2px`, textUnderlineOffset: 5 } : undefined}
            aria-label={w.estado ? `${w.palavra}: ${w.estado === 'ok' ? 'certa' : w.estado === 'quase' ? 'quase' : 'errada ou faltando'}` : undefined}>
            {w.palavra}{w.estado && <sup aria-hidden style={{ fontSize: 11, marginLeft: 1 }}>{MARCA[w.estado]}</sup>}
          </motion.span>
        ))}
      </motion.p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn btn-ghost" onClick={() => ouvir(frase, lang)}><Icon name="volume" size={16} />Ouvir</button>
        <button className="btn btn-ghost" onClick={() => ouvir(frase, lang, VELOCIDADE_DEVAGAR)}><Icon name="turtle" size={16} />Devagar</button>
      </div>

      {fase === 'explicar' && (
        <motion.div variants={fadeUp} initial="hidden" animate="show" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
          <Icon name="mic" size={32} style={{ color: AZUL }} />
          <strong>Vamos usar o microfone</strong>
          <p className="text-muted" style={{ margin: 0, fontSize: 14, maxWidth: 360 }}>Nas atividades de fala, o app ouve você ler a frase em {NOME_IDIOMA[idioma]} e mostra o que acertou. O áudio não é gravado nem guardado. O navegador vai pedir permissão agora, uma vez só.</p>
          <button className="btn-principal" style={{ ['--cor' as string]: LARANJA }} onClick={permitir}>PERMITIR MICROFONE</button>
          <button className="btn btn-ghost" onClick={() => setFase('digitar')}><Icon name="keyboard" size={16} />Prefiro digitar</button>
        </motion.div>
      )}

      {(fase === 'pronto' || fase === 'ouvindo' || fase === 'analisando' || fase === 'tentativa') && (
        <>
          <div style={{ position: 'relative', width: 96, height: 96, display: 'grid', placeItems: 'center' }}>
            {ouvindo && !reduzido && (
              <motion.span aria-hidden style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `3px solid ${AZUL}` }}
                animate={{ scale: [1, 1.3], opacity: [0.6, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }} />
            )}
            <button onClick={gravar} disabled={travado || fase === 'analisando' || (fase === 'tentativa' && (resultado?.accepted || restam <= 0))}
              aria-pressed={ouvindo} aria-label={ouvindo ? 'Parar de gravar' : 'Falar no microfone'}
              style={{ width: 84, height: 84, borderRadius: '50%', border: 0, cursor: 'pointer', display: 'grid', placeItems: 'center', color: '#fff',
                background: ouvindo ? AZUL : LARANJA, boxShadow: ouvindo ? `0 0 0 ${Math.round(4 + nivel * 60)}px color-mix(in srgb, ${AZUL} 25%, transparent)` : 'var(--shadow-md)', transition: 'box-shadow 80ms linear' }}>
              <Icon name={ouvindo ? 'square' : 'mic'} size={34} />
            </button>
          </div>
          {ouvindo && <OndaVolume nivel={nivel} reduzido={reduzido} />}
          <div aria-live="polite" style={{ minHeight: 26, fontSize: 16 }}>
            <AnimatePresence mode="wait">
              {fase === 'analisando' ? (
                <motion.span key="an" variants={fadeUp} initial="hidden" animate="show" className="text-muted">Analisando…</motion.span>
              ) : parcial ? (
                <motion.span key="tx" variants={reduzido ? undefined : fadeUp} initial="hidden" animate="show" lang={idioma}>“{parcial}”</motion.span>
              ) : (
                <motion.span key="ins" className="text-muted">{ouvindo ? (estado === 'iniciando' ? 'Preparando o microfone…' : `Ouvindo… leia a frase em ${NOME_IDIOMA[idioma]}`) : 'Toque no microfone e leia a frase em voz alta'}</motion.span>
              )}
            </AnimatePresence>
          </div>
          {ouvindo && aviso && <p role="status" style={{ margin: 0, fontSize: 14, color: 'var(--warn)' }}>{aviso === 'alto' ? 'Fale um pouco mais baixo.' : 'Fale um pouco mais alto ou aproxime-se do microfone.'}</p>}
        </>
      )}

      {fase === 'tentativa' && resultado && (
        <motion.div variants={fadeUp} initial="hidden" animate="show" role="status" style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
          {resultado.accepted ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--ok-forte)', fontWeight: 800 }}>
              <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden><motion.path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" variants={drawCheck} initial={reduzido ? 'show' : 'hidden'} animate="show" /></svg>
              {dicaPronuncia(resultado, idioma)}
            </span>
          ) : (
            <>
              <span style={{ fontWeight: 700 }}>{dicaPronuncia(resultado, idioma)}</span>
              {!travado && restam > 0 && <span className="text-muted" style={{ fontSize: 13 }}>Você tem mais {restam} {restam === 1 ? 'tentativa' : 'tentativas'}. Só conta erro se a última não passar.</span>}
            </>
          )}
        </motion.div>
      )}

      {mensagem && <p role="status" style={{ margin: 0, fontSize: 14, color: 'var(--warn)' }}>{mensagem}</p>}

      {fase === 'erro' && codigoErro && (
        <div role="alert" className="cartao" style={{ background: 'var(--warn-100)', borderColor: 'transparent', gap: 6, textAlign: 'left' }}>
          <strong style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Icon name="mic-off" size={16} />{MENSAGEM_ERRO[codigoErro].titulo}</strong>
          <span style={{ fontSize: 14 }}>{MENSAGEM_ERRO[codigoErro].acao}</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {codigoErro !== 'sem-suporte' && <button className="btn btn-secondary" onClick={() => { setCodigoErro(null); setFase('pronto'); }}><Icon name="rotate-ccw" size={16} />Tentar de novo</button>}
            <button className="btn btn-secondary" onClick={() => setFase('digitar')}><Icon name="keyboard" size={16} />Digitar a resposta</button>
            <button className="btn btn-ghost" onClick={onSemNota} disabled={travado}>Ouvir e repetir sem nota</button>
          </div>
        </div>
      )}

      {fase === 'digitar' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
          {!suporte && <p className="text-muted" style={{ margin: 0, fontSize: 14 }}>{MENSAGEM_ERRO['sem-suporte'].acao}</p>}
          <input className="input" value={digitado} onChange={e => setDigitado(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') enviarDigitado(); }} disabled={travado}
            lang={idioma} placeholder="Escreva a frase" aria-label="Escreva a frase" autoComplete="off" autoCapitalize="off" spellCheck={false} style={{ fontSize: 18, minHeight: 52 }} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn-principal" style={{ ['--cor' as string]: LARANJA, flex: 1 }} onClick={enviarDigitado} disabled={travado || !digitado.trim()}>VERIFICAR</button>
            <button className="btn btn-ghost" onClick={onSemNota} disabled={travado}>Ouvir e repetir sem nota</button>
            {suporte && <button className="btn btn-ghost" onClick={() => setFase('pronto')} disabled={travado}><Icon name="mic" size={16} />Usar o microfone</button>}
          </div>
        </div>
      )}

      {mostrarNaoPosso && (
        <div className="cartao" style={{ gap: 6, background: 'color-mix(in srgb, var(--xp) 10%, transparent)', borderColor: 'transparent' }}>
          <strong style={{ fontSize: 14 }}>Não pode falar agora?</strong>
          <span style={{ fontSize: 13 }}>Sem perder XP nem a ofensiva (uma vez por lição).</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-secondary" onClick={() => { onUsarNaoPosso(); setFase('digitar'); }}><Icon name="keyboard" size={16} />Digitar</button>
            <button className="btn btn-ghost" onClick={() => { onUsarNaoPosso(); onSemNota(); }}><Icon name="skip-forward" size={16} />Pular sem nota</button>
          </div>
        </div>
      )}

      {fase !== 'digitar' && fase !== 'explicar' && (
        <button className="btn btn-ghost" style={{ fontSize: 13 }} onClick={() => setAjuda(a => !a)} aria-expanded={ajuda}><Icon name="circle-help" size={14} />Não está me ouvindo?</button>
      )}
      {ajuda && <ChecklistMicrofone />}
    </div>
  );
}

/** Barras de volume ao vivo (o aluno vê que o app está ouvindo). */
function OndaVolume({ nivel, reduzido }: { nivel: number; reduzido: boolean }) {
  const barras = 9, alt = Math.min(1, nivel * 8);
  return (
    <div aria-hidden style={{ display: 'flex', gap: 3, alignItems: 'center', height: 28 }}>
      {Array.from({ length: barras }, (_, i) => {
        const f = 1 - Math.abs(i - (barras - 1) / 2) / barras;
        const h = 4 + alt * 24 * f;
        return <span key={i} style={{ width: 4, height: reduzido ? 4 + alt * 24 * 0.6 : h, borderRadius: 2, background: AZUL, transition: 'height 70ms linear' }} />;
      })}
    </div>
  );
}

/** "Não está me ouvindo?": checklist rápido. */
export function ChecklistMicrofone() {
  const itens = [
    'O navegador tem permissão para o microfone (cadeado ao lado do endereço).',
    'O microfone certo está escolhido em Configurações → Testar microfone.',
    'O volume do sistema e do microfone não está no mudo.',
    'O ambiente está silencioso e você está perto do microfone.',
    'Você usa o Chrome ou o Edge (o Firefox e alguns iPhones não reconhecem fala).',
    'Nenhuma outra aba ou chamada está usando o microfone.',
  ];
  return (
    <ul style={{ margin: 0, paddingLeft: 18, textAlign: 'left', fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
      {itens.map(t => <li key={t}>{t}</li>)}
      <li><a href="/config#microfone">Testar o microfone agora</a></li>
    </ul>
  );
}
