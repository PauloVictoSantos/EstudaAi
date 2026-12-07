'use client';
// Perfil de outro aluno: nome, título, fogo, selo da liga e conquistas. Botão para seguir / deixar de seguir.
import { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell, api, Chama } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { Avatar, Selo } from '@/components/Social';
import { BadgeConquista } from '@/components/emblemas/BadgeConquista';
import { visualConquista } from '@/components/emblemas/config';
import { Esqueleto, useProntoSemPiscar } from '@/components/skeletons';
import { UsuarioSkeleton } from '@/components/skeletons/telas';

interface Perfil {
  codigo: string; nome: string; foto: string | null; xpSemana: number; nivel: number; titulo: string; xpTotal: number; seq: number; seqMelhor: number; corChama: string; estudouHoje: boolean;
  liga: string | null; divisao: number; moldura: string | null; eu: boolean; segue: boolean; meSegue: boolean; seguidores: number; seguindo: number;
  conquistas: { id: string; nome: string; descricao: string; icone: string; em: string }[];
}

export default function UsuarioPage({ params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = use(params);
  const [p, setP] = useState<Perfil | null>(null), [erro, setErro] = useState(''), [busy, setBusy] = useState(false);
  const pronto = useProntoSemPiscar(!!p);
  const carregar = useCallback(() => api<Perfil>(`/api/usuarios/${encodeURIComponent(codigo)}`).then(setP).catch(e => setErro(e.message)), [codigo]);
  useEffect(() => { carregar(); }, [carregar]);

  const alternar = async () => {
    if (!p) return;
    setBusy(true);
    try { await api('/api/ranking', { method: 'POST', json: { acao: p.segue ? 'deixar' : 'seguir', busca: p.codigo } }); await carregar(); }
    catch (e) { setErro((e as Error).message); }
    setBusy(false);
  };

  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 720, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Link href="/ranking" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 14 }}><Icon name="chevron-left" size={16} />Ranking</Link>
        {erro ? <p role="alert">{erro}</p> : !pronto || !p ? <Esqueleto rotulo="Carregando perfil…"><UsuarioSkeleton /></Esqueleto> : (
          <>
            <section className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <Avatar nome={p.nome} moldura={p.moldura} foto={p.foto} size={72} />
              <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                <h1 style={{ margin: 0, fontSize: 26 }}>{p.nome}</h1>
                <span className="text-muted">Nível {p.nivel} · {p.titulo}</span>
                <div className="text-muted" style={{ fontSize: 13, marginTop: 4 }}>
                  <strong>{p.seguidores}</strong> {p.seguidores === 1 ? 'seguidor' : 'seguidores'} · seguindo <strong>{p.seguindo}</strong>{p.meSegue && ' · segue você'}
                </div>
              </div>
              {p.eu
                ? <Link href="/perfil" className="btn btn-secondary">Meu perfil</Link>
                : <button className={`btn ${p.segue ? 'btn-secondary' : 'btn-primary'}`} onClick={alternar} disabled={busy} style={{ minHeight: 44 }}>
                    <Icon name={p.segue ? 'check' : 'plus'} />{p.segue ? 'Seguindo' : 'Seguir'}
                  </button>}
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
              <div className="cartao" style={{ gap: 4 }}>
                <span className="text-muted" style={{ fontSize: 13 }}>Fogo</span>
                <strong className="tnum" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 26 }}><Chama seq={p.seq} cor={p.corChama} size={26} />{p.seq}</strong>
                <span className="text-muted" style={{ fontSize: 12 }}>{p.seq === 1 ? 'dia seguido' : 'dias seguidos'}{p.estudouHoje ? ' · estudou hoje' : ''}</span>
              </div>
              <div className="cartao" style={{ gap: 4 }}>
                <span className="text-muted" style={{ fontSize: 13 }}>Recorde</span>
                <strong className="tnum" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 26 }}><Icon name="flame" size={24} style={{ color: 'var(--color-muted)' }} />{p.seqMelhor}</strong>
                <span className="text-muted" style={{ fontSize: 12 }}>maior sequência</span>
              </div>
              <div className="cartao" style={{ gap: 4 }}>
                <span className="text-muted" style={{ fontSize: 13 }}>Selo da semana</span>
                <span style={{ fontSize: 18 }}><Selo liga={p.liga} size={32} comNome /></span>
                <span className="text-muted" style={{ fontSize: 12 }}>divisão {p.divisao} de 10 · {p.xpSemana} XP na semana</span>
              </div>
              <div className="cartao" style={{ gap: 4 }}>
                <span className="text-muted" style={{ fontSize: 13 }}>Pontos</span>
                <strong className="tnum" style={{ fontSize: 26, color: 'var(--xp-texto)' }}>{p.xpTotal.toLocaleString('pt-BR')}</strong>
                <span className="text-muted" style={{ fontSize: 12 }}>+{p.xpSemana.toLocaleString('pt-BR')} esta semana</span>
              </div>
            </section>

            <section className="cartao" style={{ gap: 10 }}>
              <strong>Conquistas ({p.conquistas.length})</strong>
              {p.conquistas.length === 0 ? <span className="text-muted" style={{ fontSize: 14 }}>Nenhuma conquista ainda.</span> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
                  {p.conquistas.map(c => (
                    <div key={c.id} title={c.descricao} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <BadgeConquista {...visualConquista(c.id)} tamanho={48} titulo={c.nome} />
                      <span style={{ fontSize: 13, lineHeight: 1.2 }}><strong>{c.nome}</strong><br /><span className="text-muted">{new Date(c.em).toLocaleDateString('pt-BR')}</span></span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </AppShell>
  );
}
