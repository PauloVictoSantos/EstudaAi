'use client';
// Conversa em inglês por texto (seção 6.5.6): sem correção durante a conversa; tudo no resumo final.
// "Segurar para falar" usa o reconhecimento de voz do navegador (quando existe) para ditar em inglês.
import { use, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { api, FocoShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { celebrar, type Novidades } from '@/components/trilha/Celebracoes';
import { Esqueleto } from '@/components/skeletons';
import { ConversaSkeleton } from '@/components/skeletons/telas';

interface Turno { papel: 'user' | 'ai'; texto: string }
interface Resumo { erros_frequentes: { disse: string; correto: string; por_que: string }[]; vocabulario_novo: { word: string; meaning_pt: string; example_en: string }[]; nota: number; ponto_forte: string; meta_proxima: string }
interface Conversa { id: string; cenario: { titulo: string; objetivo: string; palavras: string[] }; nivel: string; turnos: Turno[]; iniciadaEm: string; terminadaEm: string | null; resumo: Resumo | null }

const falar = (t: string) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.95; speechSynthesis.speak(u); } catch { /* sem voz */ } };
type SR = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null };

export default function ConversaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [c, setC] = useState<Conversa | null>(null), [texto, setTexto] = useState(''), [enviando, setEnviando] = useState(false), [erro, setErro] = useState('');
  const [terminando, setTerminando] = useState(false), [xp, setXp] = useState<number | null>(null), [ouvindo, setOuvindo] = useState(false), [agora, setAgora] = useState(Date.now());
  const fim = useRef<HTMLDivElement>(null), rec = useRef<SR | null>(null);
  useEffect(() => { api<Conversa>(`/api/ingles/conversa/${id}`).then(setC).catch(e => setErro(e.message)); }, [id]);
  useEffect(() => { fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [c?.turnos.length, c?.turnos[c.turnos.length - 1]?.texto]);
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);

  const enviar = async (t = texto) => {
    if (!c || !t.trim() || enviando) return;
    setEnviando(true); setErro(''); setTexto('');
    setC({ ...c, turnos: [...c.turnos, { papel: 'user', texto: t.trim() }, { papel: 'ai', texto: '' }] });
    try {
      const r = await fetch(`/api/ingles/conversa/${id}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ texto: t.trim() }) });
      if (!r.ok || !r.body) { const d = await r.json().catch(() => ({})); throw new Error(d.message || `HTTP ${r.status}`); }
      const leitor = r.body.getReader(), dec = new TextDecoder();
      let acc = '';
      for (;;) {
        const { value, done } = await leitor.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setC(cv => cv && { ...cv, turnos: [...cv.turnos.slice(0, -1), { papel: 'ai', texto: acc }] });
      }
    } catch (e) { setErro((e as Error).message); setC(cv => cv && { ...cv, turnos: cv.turnos.slice(0, -1) }); }
    setEnviando(false);
  };
  const terminar = async () => {
    setTerminando(true); setErro('');
    try {
      const r = await api<{ resumo: Resumo; xp: number; novidades: Novidades; minimo?: { falas: number; minutos: number } }>(`/api/ingles/conversa/${id}/fim`, { method: 'POST' });
      setC(cv => cv && { ...cv, resumo: r.resumo, terminadaEm: new Date().toISOString() }); setXp(r.xp); celebrar(r.novidades); scrollTo(0, 0);
    } catch (e) { setErro((e as Error).message); }
    setTerminando(false);
  };
  const ditar = () => {
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const C = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!C) { setErro('Seu navegador não tem reconhecimento de voz. Digite a resposta ou grave um áudio na tela de Áudio.'); return; }
    if (ouvindo) { rec.current?.stop(); return; }
    const r = new C(); r.lang = 'en-US'; r.interimResults = true; r.continuous = false;
    r.onresult = e => setTexto(Array.from(e.results).map(x => x[0].transcript).join(' '));
    r.onend = () => setOuvindo(false);
    rec.current = r; setOuvindo(true); r.start();
  };

  if (!c) return <FocoShell sair="/ingles"><Esqueleto rotulo="Abrindo a conversa…" erro={erro || null}><ConversaSkeleton /></Esqueleto></FocoShell>;
  const min = Math.floor((agora - Date.parse(c.iniciadaEm)) / 60000), seg = Math.floor(((agora - Date.parse(c.iniciadaEm)) / 1000) % 60);
  const usadas = new Set(c.turnos.filter(t => t.papel === 'user').flatMap(t => c.cenario.palavras.filter(p => t.texto.toLowerCase().includes(p.toLowerCase()))));

  if (c.resumo) return (
    <FocoShell sair="/ingles">
      <h1 style={{ margin: 0, fontSize: 26 }}>Resumo da conversa</h1>
      <div className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <strong style={{ font: '700 40px/1 var(--font-heading)', color: 'var(--ing)' }}>{c.resumo.nota}</strong>
        <div><strong>{c.cenario.titulo}</strong><div className="text-muted" style={{ fontSize: 13 }}>nota de 0 a 10{xp ? ` · +${xp} XP` : xp === 0 ? ' · converse ≥ 5 min ou 10 falas para ganhar XP' : ''}</div></div>
      </div>
      <div className="cartao"><strong>Ponto forte</strong><span>{c.resumo.ponto_forte}</span></div>
      {c.resumo.erros_frequentes.length > 0 && (
        <div className="cartao"><strong>Correções</strong>
          {c.resumo.erros_frequentes.map((e, i) => <div key={i} style={{ fontSize: 14, display: 'flex', flexDirection: 'column', gap: 2 }}><span lang="en"><s style={{ color: 'var(--erro)' }}>{e.disse}</s> → <strong style={{ color: 'var(--ok-forte)' }}>{e.correto}</strong></span><span className="text-muted">{e.por_que}</span></div>)}
        </div>
      )}
      {c.resumo.vocabulario_novo.length > 0 && (
        <div className="cartao"><strong>Vocabulário novo (já virou cartão)</strong>
          {c.resumo.vocabulario_novo.map((v, i) => <div key={i} style={{ fontSize: 14 }}><strong lang="en">{v.word}</strong> — {v.meaning_pt}<div className="text-muted" lang="en"><em>{v.example_en}</em></div></div>)}
        </div>
      )}
      <div className="cartao" style={{ borderColor: 'var(--ing)' }}><strong>Meta para a próxima</strong><span>{c.resumo.meta_proxima}</span></div>
      <details><summary style={{ cursor: 'pointer' }}>Ver a conversa</summary>{c.turnos.map((t, i) => <p key={i} lang="en" style={{ fontSize: 14 }}><strong>{t.papel === 'user' ? 'Você' : 'IA'}:</strong> {t.texto}</p>)}</details>
      <Link href="/ingles" className="btn-principal" style={{ ['--cor' as string]: 'var(--ing)' }}>VOLTAR AO INGLÊS</Link>
    </FocoShell>
  );

  return (
    <FocoShell sair="/ingles" topo={<><strong style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.cenario.titulo} · {c.nivel}</strong><span className="tnum text-muted" style={{ fontSize: 13 }}><Icon name="timer" size={14} /> {String(min).padStart(2, '0')}:{String(seg).padStart(2, '0')}</span></>}
      rodape={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <form onSubmit={e => { e.preventDefault(); enviar(); }} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input className="input" lang="en" value={texto} onChange={e => setTexto(e.target.value)} placeholder="Type in English…" aria-label="Sua fala em inglês" maxLength={600} disabled={enviando} autoComplete="off" style={{ minHeight: 52 }} />
            <button type="button" onClick={ditar} aria-pressed={ouvindo} aria-label={ouvindo ? 'Parar de ouvir' : 'Falar (ditado em inglês)'} title="Falar"
              style={{ flex: 'none', width: 56, height: 56, borderRadius: '50%', border: 0, cursor: 'pointer', background: ouvindo ? 'var(--erro)' : 'var(--ing)', color: '#fff', display: 'grid', placeItems: 'center', animation: ouvindo ? 'pulse 1s infinite' : 'none' }}>
              <Icon name={ouvindo ? 'square' : 'mic'} size={22} />
            </button>
            <button className="btn btn-primary btn-icon" disabled={enviando || !texto.trim()} aria-label="Enviar" style={{ width: 52, height: 52 }}><Icon name="send" /></button>
          </form>
          <button className="btn btn-secondary" onClick={terminar} disabled={terminando || enviando || !c.turnos.some(t => t.papel === 'user')} style={{ justifyContent: 'center', minHeight: 44 }}>{terminando ? 'Analisando a conversa…' : 'Terminar e ver correções'}</button>
        </div>
      }>
      <style>{`@media(min-width:1024px){.foco-corpo:has(.conversa-grade){max-width:1040px}.conversa-grade{display:grid!important;grid-template-columns:minmax(0,1fr) 300px;gap:24px;align-items:start}}`}</style>
      <div className="conversa-grade" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }} aria-live="polite">
          {c.turnos.map((t, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: t.papel === 'user' ? 'flex-end' : 'flex-start', gap: 6, alignItems: 'flex-end' }}>
              <div lang="en" style={{ maxWidth: '82%', padding: '10px 14px', borderRadius: 18, borderBottomLeftRadius: t.papel === 'ai' ? 4 : 18, borderBottomRightRadius: t.papel === 'user' ? 4 : 18, background: t.papel === 'user' ? 'var(--ing)' : 'var(--color-surface)', color: t.papel === 'user' ? 'var(--texto-sobre-materia)' : 'inherit', border: t.papel === 'ai' ? '1px solid var(--line)' : 0, fontSize: 16, lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>
                {t.texto || <span style={{ animation: 'pulse 1s infinite' }}>…</span>}
              </div>
              {t.papel === 'ai' && t.texto && <button className="btn btn-ghost btn-icon" onClick={() => falar(t.texto)} aria-label="Ouvir esta fala" title="Ouvir"><Icon name="volume" size={16} /></button>}
            </div>
          ))}
          {erro && <p role="alert" style={{ margin: 0, padding: '8px 12px', borderRadius: 10, background: 'var(--warn-100)', color: 'var(--warn)', fontSize: 14 }}>{erro}</p>}
          <div ref={fim} />
        </div>
        <aside className="cartao" style={{ gap: 8 }}>
          <span className="text-muted" style={{ fontSize: 13 }}>{c.cenario.objetivo}</span>
          <strong style={{ fontSize: 13 }}>Palavras-alvo</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} lang="en">
            {c.cenario.palavras.map(p => <span key={p} className="pilula" style={{ background: usadas.has(p) ? 'var(--ok-100)' : 'var(--color-bg)', textDecoration: usadas.has(p) ? 'line-through' : 'none' }}>{p}</span>)}
          </div>
          <span className="text-muted" style={{ fontSize: 12 }}>Sem correções durante a conversa: elas vêm no resumo final.</span>
        </aside>
      </div>
    </FocoShell>
  );
}
