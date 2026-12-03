'use client';
// Áudio para correção (seções 3.6, 6.5.7 e 10.5): grava até 90 s e recebe transcrição, gramática,
// pronúncia e uma versão melhorada (lida em voz alta para comparar).
import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FocoShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { celebrar, type Novidades } from '@/components/trilha/Celebracoes';
import { gravarWav, type Gravador } from '@/lib/execucao/gravadorWav';

const TAREFAS = ['Introduce yourself: your name, where you live and what you do.', 'Describe your daily routine, from morning to night.', 'Talk about your family.', 'Describe your favorite food and how to make it.', 'Tell me about your last weekend.'];
interface Correcao {
  transcript: string; grammar_errors: { said: string; correct: string; why_pt: string }[]; vocabulary_tips: string[];
  pronunciation_notes: { word: string; issue_pt: string; tip_pt: string }[]; improved_version: string;
  scores: { fluency: number; grammar: number; vocabulary: number; pronunciation: number }; next_exercise: string;
}
const falar = (t: string) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.92; speechSynthesis.speak(u); } catch { /* sem voz */ } };

export default function AudioPage() { return <Suspense><Audio /></Suspense>; }

function Audio() {
  // a lição de inglês pode mandar uma tarefa própria (?tarefa=…)
  const pedida = useSearchParams().get('tarefa');
  const [tarefa, setTarefa] = useState(pedida?.slice(0, 280) || TAREFAS[new Date().getDay() % TAREFAS.length]);
  const [estado, setEstado] = useState<'pronto' | 'gravando' | 'enviando' | 'analisado'>('pronto');
  const [seg, setSeg] = useState(0), [nivel, setNivel] = useState(0), [erro, setErro] = useState('');
  const [audio, setAudio] = useState<string | null>(null), [r, setR] = useState<Correcao | null>(null), [xp, setXp] = useState(0);
  const grav = useRef<Gravador | null>(null), t0 = useRef(0);

  useEffect(() => {
    if (estado !== 'gravando') return;
    const t = setInterval(() => { setSeg(Math.floor((Date.now() - t0.current) / 1000)); setNivel(grav.current?.nivel() ?? 0); }, 100);
    return () => clearInterval(t);
  }, [estado]);
  useEffect(() => () => grav.current?.cancelar(), []);

  const enviar = async (b: Blob) => {
    setEstado('enviando'); setAudio(URL.createObjectURL(b));
    const f = new FormData(); f.append('audio', b, 'fala.wav'); f.append('tarefa', tarefa);
    try {
      const res = await fetch('/api/ingles/audio', { method: 'POST', body: f });
      const d = await res.json();
      if (!res.ok) throw new Error(d.message || `HTTP ${res.status}`);
      setR(d.correcao as Correcao); setXp(d.xp); celebrar(d.novidades as Novidades); setEstado('analisado');
    } catch (e) { setErro((e as Error).message); setEstado('pronto'); }
  };
  const alternar = async () => {
    setErro('');
    if (estado === 'gravando') { const b = await grav.current!.parar(); grav.current = null; if (seg < 3) { setErro('Fale por pelo menos 3 segundos.'); setEstado('pronto'); return; } enviar(b); return; }
    try { grav.current = await gravarWav(90, b => { grav.current = null; enviar(b); }); t0.current = Date.now(); setSeg(0); setEstado('gravando'); setR(null); }
    catch { setErro('Não consegui acessar o microfone. Permita o acesso nas configurações do navegador.'); }
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.code === 'Space' && !(e.target instanceof HTMLInputElement) && !e.repeat && (estado === 'pronto' || estado === 'gravando')) { e.preventDefault(); alternar(); } };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  });

  const notas = r ? Object.entries(r.scores) as [string, number][] : [];
  const nomes: Record<string, string> = { fluency: 'Fluência', grammar: 'Gramática', vocabulary: 'Vocabulário', pronunciation: 'Pronúncia' };
  return (
    <FocoShell sair="/ingles" topo={<strong>Áudio para correção</strong>}>
      <style>{`@media(min-width:1024px){.foco-corpo:has(.audio-grade){max-width:1040px}.audio-grade{display:grid!important;grid-template-columns:340px minmax(0,1fr);gap:24px;align-items:start}}`}</style>
      <div className="audio-grade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <section className="cartao" style={{ alignItems: 'center', textAlign: 'center', gap: 14 }}>
          <span className="text-muted" style={{ fontSize: 13, fontWeight: 600 }}>Sua tarefa</span>
          <strong lang="en" style={{ fontSize: 18 }}>{tarefa}</strong>
          <button className="btn btn-ghost" onClick={() => setTarefa(TAREFAS[(TAREFAS.indexOf(tarefa) + 1) % TAREFAS.length])} disabled={estado === 'gravando'}><Icon name="shuffle" size={14} />Outra tarefa</button>
          <button onClick={alternar} disabled={estado === 'enviando'} aria-label={estado === 'gravando' ? 'Parar e enviar' : 'Gravar'} aria-pressed={estado === 'gravando'}
            style={{ width: 96, height: 96, borderRadius: '50%', border: 0, cursor: 'pointer', display: 'grid', placeItems: 'center', color: '#fff', background: estado === 'gravando' ? 'var(--erro)' : 'var(--ing)', boxShadow: estado === 'gravando' ? `0 0 0 ${6 + nivel * 26}px color-mix(in srgb, var(--erro) 25%, transparent)` : 'var(--shadow-md)', transition: 'box-shadow .1s' }}>
            <Icon name={estado === 'gravando' ? 'square' : 'mic'} size={38} />
          </button>
          <span className="tnum" style={{ fontWeight: 800, fontSize: 20 }} aria-live="polite">{estado === 'enviando' ? 'Analisando…' : estado === 'gravando' ? `${seg}s / 90s` : estado === 'analisado' ? 'Pronto!' : 'Toque para gravar'}</span>
          <span className="text-muted so-desktop" style={{ fontSize: 12 }}>Atalho: Espaço grava/para</span>
          {audio && <audio controls src={audio} style={{ width: '100%' }} aria-label="Sua gravação" />}
          {erro && <p role="alert" style={{ margin: 0, padding: '8px 12px', borderRadius: 10, background: 'var(--warn-100)', color: 'var(--warn)', fontSize: 14 }}>{erro}</p>}
          <span className="text-muted" style={{ fontSize: 12 }}>O áudio vai para a correção e não fica guardado. Limite: 5 por dia.</span>
        </section>
        {r && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }} aria-live="polite">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8 }}>
              {notas.map(([k, v]) => <div key={k} className="cartao" style={{ padding: 10, gap: 2, alignItems: 'center' }}><span className="text-muted" style={{ fontSize: 11 }}>{nomes[k]}</span><strong style={{ fontSize: 22 }}>{v}</strong></div>)}
            </div>
            {xp > 0 && <span className="pilula" style={{ alignSelf: 'flex-start', color: 'var(--xp-texto)', background: 'color-mix(in srgb, var(--xp) 18%, transparent)' }}>+{xp} XP</span>}
            <details open className="cartao"><summary style={{ cursor: 'pointer', fontWeight: 700 }}>Transcrição</summary><p lang="en" style={{ margin: 0 }}>{r.transcript}</p></details>
            {r.grammar_errors.length > 0 && <details open className="cartao"><summary style={{ cursor: 'pointer', fontWeight: 700 }}>Gramática ({r.grammar_errors.length})</summary>
              {r.grammar_errors.map((g, i) => <div key={i} style={{ fontSize: 14 }}><span lang="en"><s style={{ color: 'var(--erro)' }}>{g.said}</s> → <strong style={{ color: 'var(--ok-forte)' }}>{g.correct}</strong></span><div className="text-muted">{g.why_pt}</div></div>)}</details>}
            {r.pronunciation_notes.length > 0 && <details className="cartao"><summary style={{ cursor: 'pointer', fontWeight: 700 }}>Pronúncia ({r.pronunciation_notes.length})</summary>
              {r.pronunciation_notes.map((p, i) => <div key={i} style={{ fontSize: 14 }}><button className="btn btn-ghost" style={{ paddingInline: 0 }} onClick={() => falar(p.word)}><Icon name="volume" size={14} /><strong lang="en">{p.word}</strong></button> — {p.issue_pt} <span className="text-muted">{p.tip_pt}</span></div>)}
              <span className="text-muted" style={{ fontSize: 12 }}>Notas de pronúncia de IA são aproximadas: use como direção, não como diagnóstico.</span></details>}
            {r.vocabulary_tips.length > 0 && <details className="cartao"><summary style={{ cursor: 'pointer', fontWeight: 700 }}>Vocabulário</summary><ul style={{ margin: 0, paddingLeft: 18 }}>{r.vocabulary_tips.map((v, i) => <li key={i}>{v}</li>)}</ul></details>}
            <div className="cartao" style={{ borderColor: 'var(--ing)' }}>
              <strong>Versão melhorada</strong><p lang="en" style={{ margin: 0 }}>{r.improved_version}</p>
              <button className="btn btn-secondary" style={{ alignSelf: 'flex-start' }} onClick={() => falar(r.improved_version)}><Icon name="volume" size={16} />Ouvir e comparar</button>
            </div>
            <p className="text-muted" style={{ margin: 0, fontSize: 14 }}>Próximo exercício: {r.next_exercise}</p>
            <button className="btn-principal" style={{ ['--cor' as string]: 'var(--ing)' }} onClick={() => { setR(null); setAudio(null); setEstado('pronto'); }}>GRAVAR DE NOVO</button>
          </section>
        )}
      </div>
    </FocoShell>
  );
}
