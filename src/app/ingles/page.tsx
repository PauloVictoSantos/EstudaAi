'use client';
// Inglês (seção 3.6): vocabulário, prática do dia (rodízio), conversa por cenário, áudio e escrita.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell, api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { Esqueleto, useProntoSemPiscar } from '@/components/skeletons';
import { InglesSkeleton } from '@/components/skeletons/telas';

interface Cenario { id: string; titulo: string; papel: string; objetivo: string; palavras: string[] }
interface Info {
  nivel: string; ia: boolean; cenarios: Cenario[]; pratica: { tipo: string; titulo: string; minutos: number } | null;
  vocabulario: { novasHoje: number; devidas: number; conhecidas: number; total: number; feito: boolean };
  conversas: { id: string; cenario: string; nivel: string; em: string; terminada: boolean; nota: number | null }[];
}

export default function InglesPage() {
  const router = useRouter();
  const [i, setI] = useState<Info | null>(null), [erro, setErro] = useState(''), [abrindo, setAbrindo] = useState<string | null>(null);
  const pronto = useProntoSemPiscar(!!i);
  useEffect(() => { api<Info>('/api/ingles').then(setI).catch(e => setErro(e.message)); }, []);
  const conversar = async (cenario: string) => {
    setAbrindo(cenario); setErro('');
    try { const r = await api<{ id: string }>('/api/ingles/conversa', { method: 'POST', json: { cenario } }); router.push(`/ingles/conversa/${r.id}`); }
    catch (e) { setErro((e as Error).message); setAbrindo(null); }
  };
  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 960, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0, fontSize: 28 }}>Inglês</h1>
          {i && <span className="pilula" style={{ background: 'var(--ing)', color: 'var(--texto-sobre-materia)' }}>nível {i.nivel}</span>}
          <Link href="/config/ingles" className="text-muted" style={{ fontSize: 13 }}>mudar nível</Link>
        </div>
        {erro && <p role="alert" style={{ margin: 0, padding: '10px 14px', borderRadius: 12, background: 'var(--warn-100)', color: 'var(--warn)' }}>{erro}</p>}
        {!pronto || !i ? <Esqueleto rotulo="Carregando inglês…" erro={erro || null}><InglesSkeleton /></Esqueleto> : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              <Link href="/ingles/vocabulario" className="cartao" style={{ textDecoration: 'none', color: 'inherit', borderColor: 'var(--ing)', borderWidth: 2 }}>
                <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Icon name="languages" style={{ color: 'var(--ing)' }} /><strong>Vocabulário</strong>{i.vocabulario.feito && <Icon name="circle-check" size={16} style={{ color: 'var(--ok-forte)' }} />}</span>
                <span style={{ fontSize: 14 }}>{i.vocabulario.novasHoje} novas · {i.vocabulario.devidas} para revisar</span>
                <div className="bar" style={{ height: 6 }}><div style={{ width: `${(i.vocabulario.conhecidas / Math.max(1, i.vocabulario.total)) * 100}%`, background: 'var(--ing)' }} /></div>
                <span className="text-muted" style={{ fontSize: 12 }}>{i.vocabulario.conhecidas} de {i.vocabulario.total} palavras estudadas</span>
              </Link>
              <Link href="/ingles/audio" className="cartao" style={{ textDecoration: 'none', color: 'inherit', borderColor: i.pratica?.tipo === 'audio' ? 'var(--ing)' : undefined, borderWidth: i.pratica?.tipo === 'audio' ? 2 : 1 }}>
                <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Icon name="mic" style={{ color: 'var(--ing)' }} /><strong>Áudio para correção</strong></span>
                <span style={{ fontSize: 14 }}>Grave até 90 s e receba transcrição, erros, pronúncia e uma versão melhorada.</span>
                {i.pratica?.tipo === 'audio' && <span className="pilula" style={{ alignSelf: 'flex-start', background: 'var(--ice-100)', color: 'var(--ice)' }}>prática de hoje</span>}
              </Link>
              <Link href="/ingles/escrita" className="cartao" style={{ textDecoration: 'none', color: 'inherit', borderColor: i.pratica?.tipo === 'escrita' ? 'var(--ing)' : undefined, borderWidth: i.pratica?.tipo === 'escrita' ? 2 : 1 }}>
                <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Icon name="pen-line" style={{ color: 'var(--ing)' }} /><strong>Texto semanal</strong></span>
                <span style={{ fontSize: 14 }}>1 texto por semana, corrigido com uma versão melhorada e 3 metas.</span>
                {i.pratica?.tipo === 'escrita' && <span className="pilula" style={{ alignSelf: 'flex-start', background: 'var(--ice-100)', color: 'var(--ice)' }}>prática de hoje</span>}
              </Link>
            </div>

            <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h5 style={{ margin: 0 }}>Conversar {i.pratica?.tipo === 'conversa' && <span className="pilula" style={{ background: 'var(--ice-100)', color: 'var(--ice)', marginLeft: 6 }}>prática de hoje</span>}</h5>
              {!i.ia && <p className="text-muted" style={{ margin: 0, fontSize: 14 }}>A conversa precisa da IA: defina <code>GEMINI_API_KEY</code> no <code>.env.local</code>.</p>}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
                {i.cenarios.map(c => (
                  <button key={c.id} className="cartao" onClick={() => conversar(c.id)} disabled={!i.ia || !!abrindo}
                    style={{ all: 'unset', boxSizing: 'border-box', cursor: i.ia ? 'pointer' : 'not-allowed', display: 'flex', flexDirection: 'column', gap: 6, padding: 16, borderRadius: 16, background: 'var(--color-surface)', border: '1px solid var(--line)', opacity: i.ia ? 1 : 0.6 }}>
                    <strong style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Icon name="message-circle" size={18} style={{ color: 'var(--ing)' }} />{c.titulo}{abrindo === c.id && <span className="text-muted" style={{ fontSize: 12 }}>abrindo…</span>}</strong>
                    <span style={{ fontSize: 14 }}>{c.objetivo}</span>
                    <span className="text-muted" style={{ fontSize: 12 }} lang="en">{c.palavras.join(' · ')}</span>
                  </button>
                ))}
              </div>
            </section>

            {i.conversas.length > 0 && (
              <section className="cartao">
                <h5>Conversas recentes</h5>
                {i.conversas.map(c => (
                  <Link key={c.id} href={`/ingles/conversa/${c.id}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14, padding: '6px 0', borderBottom: '1px solid var(--line)', color: 'inherit', textDecoration: 'none' }}>
                    <span>{c.cenario} · {new Date(c.em).toLocaleDateString('pt-BR')}</span>
                    <span className="text-muted">{c.terminada ? (c.nota != null ? `nota ${c.nota}` : 'terminada') : 'em andamento'}</span>
                  </Link>
                ))}
              </section>
            )}
          </>
        )}
      </main>
    </AppShell>
  );
}
