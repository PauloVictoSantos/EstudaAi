'use client';
// Admin de conteúdo (seção 4.8), só desktop: relatos de erro, exercícios fora de circulação, dúvidas com 👎 e custo de IA.
// A revisão das lições é feita nos arquivos de content/ (VS Code) + npm run content:validar / content:publicar / content:sync.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell, api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { Esqueleto } from '@/components/skeletons';
import { AdminSkeleton } from '@/components/skeletons/telas';

interface Dados {
  relatos: { id: string; licaoId: string | null; exercicioId: string | null; mensagem: string; em: string }[];
  flagged: { id: string; licaoId: string | null; tipo: string; enunciado: string }[];
  duvidas: { id: string; licaoId: string | null; pergunta: string; resposta: string; em: string }[];
  publicadas: Record<string, number>; custo30d: { recurso: string; usd: number; chamadas: number }[];
}

export default function AdminConteudo() {
  const [d, setD] = useState<Dados | null>(null), [erro, setErro] = useState('');
  const carregar = useCallback(() => api<Dados>('/api/admin/conteudo').then(setD).catch(e => setErro(e.message)), []);
  useEffect(() => { carregar(); }, [carregar]);
  const acao = async (a: 'resolver' | 'reativar', id: string) => { await api('/api/admin/conteudo', { method: 'POST', json: { acao: a, id } }); carregar(); };
  const total = d?.custo30d.reduce((s, c) => s + c.usd, 0) ?? 0;
  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 1100, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <h1 style={{ margin: 0, fontSize: 28 }}>Admin de conteúdo</h1>
        <p className="so-celular cartao" style={{ margin: 0 }}>Esta tela foi pensada para o desktop.</p>
        {erro && <p role="alert">{erro}</p>}
        {!d && <Esqueleto rotulo="Carregando relatórios…" erro={erro || null}><AdminSkeleton /></Esqueleto>}
        {d && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 16 }}>
            <section className="cartao">
              <h5>Fluxo de produção</h5>
              <ol style={{ margin: 0, paddingLeft: 18, fontSize: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <li><code>npm run content:gerar -- --modulo=mat-1-02</code> (Gemini, status rascunho)</li>
                <li><code>npm run content:validar</code> (schema, contas em Python, testes de código, KaTeX)</li>
                <li>Revise os arquivos em <code>content/</code> no VS Code (checklist de 5 itens)</li>
                <li><code>npm run content:publicar -- --modulo=mat-1-02</code></li>
                <li><code>npm run content:sync</code></li>
              </ol>
              <span className="text-muted" style={{ fontSize: 13 }}>Lições publicadas: {Object.entries(d.publicadas).map(([m, n]) => `${m} ${n}`).join(' · ') || 'nenhuma'}</span>
            </section>
            <section className="cartao">
              <h5>Custo de IA · 30 dias · US$ {total.toFixed(3)}</h5>
              {!d.custo30d.length && <span className="text-muted" style={{ fontSize: 14 }}>Nenhuma chamada ainda.</span>}
              {d.custo30d.map(c => <div key={c.recurso} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span>{c.recurso}</span><span className="tnum text-muted">{c.chamadas}× · US$ {c.usd.toFixed(4)}</span></div>)}
            </section>
            <section className="cartao">
              <h5>Relatos de erro ({d.relatos.length})</h5>
              {!d.relatos.length && <span className="text-muted" style={{ fontSize: 14 }}>Nada reportado.</span>}
              {d.relatos.map(r => (
                <div key={r.id} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14, paddingBottom: 8, borderBottom: '1px solid var(--line)' }}>
                  <Icon name="flag" size={16} style={{ color: 'var(--erro)', marginTop: 2 }} />
                  <span style={{ flex: 1 }}><code>{r.exercicioId ?? r.licaoId}</code> · {new Date(r.em).toLocaleDateString('pt-BR')}<br />{r.mensagem || <em className="text-muted">sem mensagem</em>}</span>
                  <button className="btn btn-secondary" onClick={() => acao('resolver', r.id)}>Resolvido</button>
                </div>
              ))}
            </section>
            <section className="cartao">
              <h5>Fora de circulação ({d.flagged.length})</h5>
              {!d.flagged.length && <span className="text-muted" style={{ fontSize: 14 }}>Nenhum exercício bloqueado.</span>}
              {d.flagged.map(f => (
                <div key={f.id} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14, paddingBottom: 8, borderBottom: '1px solid var(--line)' }}>
                  <span style={{ flex: 1 }}><code>{f.id}</code> ({f.tipo})<br /><span className="text-muted">{f.enunciado.slice(0, 160)}</span></span>
                  <button className="btn btn-secondary" onClick={() => acao('reativar', f.id)} title="Corrija o arquivo e rode content:sync antes de reativar">Reativar</button>
                </div>
              ))}
            </section>
            <section className="cartao" style={{ gridColumn: '1 / -1' }}>
              <h5>Dúvidas com 👎 ({d.duvidas.length}) · sinal de que a lição precisa melhorar</h5>
              {d.duvidas.map(q => (
                <details key={q.id} style={{ fontSize: 14 }}><summary style={{ cursor: 'pointer' }}><code>{q.licaoId}</code> · {q.pergunta}</summary><p className="text-muted" style={{ whiteSpace: 'pre-wrap' }}>{q.resposta}</p>{q.licaoId && <Link href={`/licao/${q.licaoId}`}>Abrir a lição</Link>}</details>
              ))}
            </section>
          </div>
        )}
      </main>
    </AppShell>
  );
}
