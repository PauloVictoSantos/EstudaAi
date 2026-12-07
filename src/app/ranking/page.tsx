'use client';
// Ranking entre amigos: você + quem você segue, ordenado pelo fogo (dias seguidos).
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { AppShell, api, Chama } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { spring, Tabs } from '@/components/motion';
import { Avatar, Selo } from '@/components/Social';
import { CartaoLiga, EscadaLigas, TabelaLiga, type LinhaLiga, type ResumoLiga } from '@/components/Liga';
import { Esqueleto, useProntoSemPiscar } from '@/components/skeletons';
import { LigaSkeleton, RankingSkeleton } from '@/components/skeletons/telas';

interface Linha { posicao: number; codigo: string; nome: string; foto: string | null; xpTotal: number; xpSemana: number; nivel: number; titulo: string; seq: number; seqMelhor: number; corChama: string; estudouHoje: boolean; liga: string | null; moldura: string | null; eu: boolean }
interface Ranking { por: 'total' | 'semana'; meuCodigo: string; seguindo: number; ranking: Linha[] }
const PODIO = ['#eab308', '#94a3b8', '#b45309'];

export default function RankingPage() {
  const [r, setR] = useState<Ranking | null>(null), [erro, setErro] = useState('');
  const [busca, setBusca] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [copiado, setCopiado] = useState(false);
  const [por, setPor] = useState<'total' | 'semana' | 'liga'>('total');
  const [liga, setLiga] = useState<{ resumo: ResumoLiga; linhas: LinhaLiga[] } | null>(null);
  const prontaLiga = useProntoSemPiscar(!!liga), prontoRank = useProntoSemPiscar(!!r);
  const carregar = useCallback(() => (por === 'liga'
    ? api<{ resumo: ResumoLiga; linhas: LinhaLiga[] }>('/api/liga').then(setLiga)
    : api<Ranking>(`/api/ranking?por=${por}`).then(setR)).catch(e => setErro(e.message)), [por]);
  useEffect(() => { if (new URLSearchParams(location.search).get('aba') === 'liga') setPor('liga'); }, []);
  useEffect(() => { carregar(); }, [carregar]);

  const seguir = async () => {
    if (!busca.trim()) return;
    setBusy(true); setMsg('');
    try { await api('/api/ranking', { method: 'POST', json: { acao: 'seguir', busca } }); setBusca(''); setMsg('Adicionado ao seu ranking!'); await carregar(); }
    catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  };
  const copiar = async () => {
    if (!r) return;
    try { await navigator.clipboard.writeText(r.meuCodigo); setCopiado(true); setTimeout(() => setCopiado(false), 1500); } catch { /* sem permissão */ }
  };

  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 720, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <header>
          <h1 style={{ margin: 0, fontSize: 28, display: 'flex', alignItems: 'center', gap: 8 }}><Icon name="trophy" size={26} style={{ color: 'var(--xp)' }} />Ranking</h1>
          <p className="text-muted" style={{ margin: '4px 0 0' }}>Quem tem mais pontos (XP) entre você e as pessoas que você segue.</p>
        </header>

        <section className="cartao" style={{ gap: 10 }}>
          <form onSubmit={e => { e.preventDefault(); seguir(); }} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <label htmlFor="busca" className="sr-only">Código de amigo ou e-mail</label>
            <input id="busca" className="input" placeholder="Código de amigo ou e-mail" value={busca} onChange={e => setBusca(e.target.value)} style={{ flex: '1 1 220px', minHeight: 44 }} autoComplete="off" />
            <button className="btn btn-primary" type="submit" disabled={busy || !busca.trim()} style={{ minHeight: 44 }}><Icon name="plus" />{busy ? 'Adicionando…' : 'Seguir'}</button>
          </form>
          {msg && <p role="status" style={{ margin: 0, fontSize: 14 }}>{msg}</p>}
          {r && (
            <span className="text-muted" style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              Seu código de amigo: <strong className="tnum" style={{ letterSpacing: 2, color: 'var(--color-text)' }}>{r.meuCodigo}</strong>
              <button className="btn btn-secondary" onClick={copiar} style={{ minHeight: 32, padding: '4px 10px', fontSize: 13 }}>{copiado ? 'Copiado!' : 'Copiar'}</button>
            </span>
          )}
        </section>

        <Tabs label="Período" value={por} onChange={v => setPor(v as 'total' | 'semana' | 'liga')} tabs={[{ v: 'total', label: 'Pontos totais' }, { v: 'semana', label: 'Esta semana' }, { v: 'liga', label: 'Liga' }]} />
        {por === 'liga' ? (!prontaLiga || !liga ? <Esqueleto rotulo="Carregando liga…"><LigaSkeleton /></Esqueleto> : (
          <>
            <EscadaLigas divisao={liga.resumo.divisao} />
            <CartaoLiga liga={liga.resumo} />
            {liga.linhas.length > 0 && <section className="cartao"><TabelaLiga linhas={liga.linhas} /></section>}
          </>
        )) : erro ? <p role="alert">{erro}</p> : !prontoRank || !r ? <Esqueleto rotulo="Carregando ranking…"><RankingSkeleton /></Esqueleto> : (
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {r.ranking.map((u, i) => (
              <motion.li key={u.codigo} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: i * 0.03 }}>
                <Link href={u.eu ? '/perfil' : `/usuario/${u.codigo}`} className="cartao"
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit', padding: '10px 14px', outline: u.eu ? '2px solid var(--color-accent)' : undefined }}>
                  <span className="tnum" style={{ width: 28, textAlign: 'center', fontWeight: 800, fontSize: 18, color: PODIO[u.posicao - 1] ?? 'var(--color-muted)' }}>
                    {u.posicao <= 3 ? <Icon name="crown" size={22} fill={PODIO[u.posicao - 1]} style={{ color: PODIO[u.posicao - 1] }} /> : u.posicao}
                    <span className="sr-only">{u.posicao}º lugar</span>
                  </span>
                  <Avatar nome={u.nome} moldura={u.moldura} foto={u.foto} size={44} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.nome}{u.eu && <span className="text-muted" style={{ fontWeight: 400 }}> (você)</span>}</strong>
                    <span className="text-muted" style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>Nv {u.nivel} · {u.titulo}
                      <span className="tnum" title={`${u.seq} dias seguidos`} style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}><Chama seq={u.seq} cor={u.corChama} size={13} />{u.seq}</span></span>
                  </span>
                  <Selo liga={u.liga} />
                  <span className="tnum" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', minWidth: 72, lineHeight: 1.1 }}>
                    <strong style={{ fontSize: 18, color: 'var(--xp-texto)' }}>{(r.por === 'semana' ? u.xpSemana : u.xpTotal).toLocaleString('pt-BR')}</strong>
                    <span className="text-muted" style={{ fontSize: 11 }}>pontos</span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </ol>
        )}
        {por !== 'liga' && r && r.seguindo === 0 && (
          <p className="text-muted" style={{ margin: 0, textAlign: 'center' }}>Você ainda não segue ninguém. Peça o código de amigo de alguém (fica nesta tela) ou digite o e-mail da pessoa.</p>
        )}
        <p className="text-muted" style={{ margin: 0, fontSize: 12 }}>Pontos = XP ganho estudando (lições, revisões, inglês…). O fogo (ofensiva) conta os dias seguidos com pelo menos uma lição concluída. O selo é a divisão na liga semanal (10 divisões, de Bronze a Diamante), decidida pelo XP da semana num grupo de até 30 alunos de nível parecido.</p>
      </main>
    </AppShell>
  );
}
