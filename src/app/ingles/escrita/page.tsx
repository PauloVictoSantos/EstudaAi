'use client';
// Texto semanal em inglês (seção 3.6): 80 a 250 palavras conforme o nível.
import { useEffect, useState } from 'react';
import { api, FocoShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { celebrar, type Novidades } from '@/components/trilha/Celebracoes';

const TEMAS = ['My perfect weekend', 'A person I admire', 'My city: good and bad things', 'Why I am learning English', 'A trip I want to take', 'My job or my studies', 'Technology in my life'];
interface Correcao { nota: number; erros: { trecho: string; correcao: string; por_que: string }[]; versao_melhorada: string; ponto_forte: string; metas: string[] }

export default function EscritaPage() {
  const [tema, setTema] = useState(TEMAS[0]), [texto, setTexto] = useState(''), [lim, setLim] = useState<[number, number]>([80, 120]);
  const [r, setR] = useState<Correcao | null>(null), [enviando, setEnviando] = useState(false), [erro, setErro] = useState(''), [xp, setXp] = useState(0);
  useEffect(() => {
    api<{ limites: [number, number] }>('/api/ingles/escrita').then(d => setLim(d.limites)).catch(() => {});
    try { const s = localStorage.getItem('estudaai.escrita'); if (s) { const d = JSON.parse(s); setTema(d.tema); setTexto(d.texto); } } catch { /* sem rascunho */ }
  }, []);
  useEffect(() => { try { localStorage.setItem('estudaai.escrita', JSON.stringify({ tema, texto })); } catch { /* modo privado */ } }, [tema, texto]);
  const palavras = texto.trim().split(/\s+/).filter(Boolean).length;
  const enviar = async () => {
    setEnviando(true); setErro('');
    try { const d = await api<{ correcao: Correcao; xp: number; novidades: Novidades }>('/api/ingles/escrita', { method: 'POST', json: { tema, texto } }); setR(d.correcao); setXp(d.xp); celebrar(d.novidades); try { localStorage.removeItem('estudaai.escrita'); } catch { /* */ } scrollTo(0, 0); }
    catch (e) { setErro((e as Error).message); }
    setEnviando(false);
  };
  if (r) return (
    <FocoShell sair="/ingles" topo={<strong>Texto semanal · nota {r.nota}/10</strong>}>
      {xp > 0 && <span className="pilula" style={{ alignSelf: 'flex-start', color: 'var(--xp-texto)', background: 'color-mix(in srgb, var(--xp) 18%, transparent)' }}>+{xp} XP</span>}
      <div className="cartao"><strong>Ponto forte</strong><span>{r.ponto_forte}</span></div>
      {r.erros.length > 0 && <div className="cartao"><strong>Correções</strong>{r.erros.map((e, i) => <div key={i} style={{ fontSize: 14 }}><span lang="en"><s style={{ color: 'var(--erro)' }}>{e.trecho}</s> → <strong style={{ color: 'var(--ok-forte)' }}>{e.correcao}</strong></span><div className="text-muted">{e.por_que}</div></div>)}</div>}
      <div className="cartao" style={{ borderColor: 'var(--ing)' }}><strong>Versão melhorada</strong><p lang="en" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{r.versao_melhorada}</p></div>
      <div className="cartao"><strong>3 metas para o próximo texto</strong><ol style={{ margin: 0, paddingLeft: 18 }}>{r.metas.map((m, i) => <li key={i}>{m}</li>)}</ol></div>
    </FocoShell>
  );
  return (
    <FocoShell sair="/ingles" topo={<strong>Texto semanal</strong>} confirmarSaida={false}
      rodape={<button className="btn-principal" style={{ ['--cor' as string]: 'var(--ing)' }} onClick={enviar} disabled={enviando || palavras < Math.round(lim[0] * 0.6)}>{enviando ? 'Corrigindo…' : `ENVIAR (${palavras} PALAVRAS)`}</button>}>
      <label className="field"><span style={{ fontWeight: 600, fontSize: 13 }}>Tema</span>
        <select className="input" value={tema} onChange={e => setTema(e.target.value)} lang="en">{TEMAS.map(t => <option key={t}>{t}</option>)}</select>
      </label>
      <textarea className="input" lang="en" value={texto} onChange={e => setTexto(e.target.value)} rows={14} placeholder="Write here…" aria-label="Seu texto em inglês" maxLength={6000} spellCheck={false} style={{ fontSize: 17, lineHeight: 1.6 }} />
      <span className="text-muted tnum" style={{ fontSize: 13 }}><Icon name="pen-line" size={14} /> {palavras} palavras · alvo para o seu nível: {lim[0]} a {lim[1]} · o rascunho fica salvo neste aparelho</span>
      {erro && <p role="alert" style={{ margin: 0, padding: '8px 12px', borderRadius: 10, background: 'var(--warn-100)', color: 'var(--warn)', fontSize: 14 }}>{erro}</p>}
    </FocoShell>
  );
}
