'use client';
// Módulo (DS · 05): cabeçalho com chips, progresso em segmentos, lista de lições e botão fixo para continuar.
import { Suspense, use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AppShell, api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { GameIcon } from '@/components/jogo/GameIcon';
import { Coroas } from '@/components/trilha/Resumo';
import { Chefao, statusDaLicao, type Licao, type Modulo } from '@/components/trilha/partesModulo';
import { isMateria, MATERIAS, type Materia } from '@/lib/trilha/materias';
import { EstadoCarregando, EstadoErro, EstadoVazio } from '@/components/Estados';

const chip: React.CSSProperties = { height: 30, padding: '0 10px', borderRadius: 8, background: 'var(--surface-sunken)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, color: 'var(--text-primary, var(--color-text))' };

/** Visual de cada linha da lista, por estado (DS: concluída verde, atual azul, bloqueada cinza). */
function visual(l: Licao) {
  const feita = l.coroas > 0 && !l.atual, bloq = l.status === 'bloqueada' || l.status === 'em_producao';
  if (l.atual) return { borda: 'var(--color-secondary)', fundo: 'var(--blue-50)', bola: 'var(--color-secondary)', icone: 'play', corIcone: '#fff', peso: 800 };
  if (feita) return { borda: 'var(--border-default)', fundo: 'var(--surface-card)', bola: 'var(--color-primary)', icone: 'check', corIcone: 'var(--color-on-primary)', peso: 700 };
  if (bloq) return { borda: 'var(--surface-sunken)', fundo: 'var(--bg-subtle)', bola: 'var(--surface-sunken)', icone: l.status === 'em_producao' ? 'hourglass' : 'lock', corIcone: 'var(--text-secondary)', peso: 600 };
  return { borda: 'var(--border-default)', fundo: 'var(--surface-card)', bola: 'transparent', icone: '', corIcone: '', peso: 700 };
}

function Linha({ l }: { l: Licao }) {
  const v = visual(l), st = statusDaLicao(l), abre = !!l.id && l.status !== 'bloqueada' && l.status !== 'em_producao';
  const corpo = (
    <>
      <span aria-hidden style={{ width: 28, height: 28, flexShrink: 0, borderRadius: 999, background: v.bola, border: v.icone ? 'none' : '2px solid var(--border-strong, #CECECE)', display: 'grid', placeItems: 'center', color: v.corIcone }}>
        {v.icone && <Icon name={v.icone} size={15} />}
      </span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: v.peso, color: abre ? 'var(--text-heading)' : 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{l.posicao}. {l.titulo}</span>
      {l.coroas > 0 && !l.atual ? <Coroas n={l.coroas} /> : <span style={{ fontSize: 13, fontWeight: 700, color: st.cor, whiteSpace: 'nowrap' }}>{l.atual ? st.texto : l.status === 'disponivel' ? `${l.minutos} min` : st.texto}</span>}
    </>
  );
  const estilo: React.CSSProperties = { minHeight: 48, padding: '0 12px', borderRadius: 14, border: `2px solid ${v.borda}`, background: v.fundo, display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' };
  return <li>{abre ? <Link href={`/licao/${l.id}`} style={estilo} aria-label={`Lição ${l.posicao}: ${l.titulo} (${st.texto})`}>{corpo}</Link> : <div style={estilo}>{corpo}</div>}</li>;
}

function ModuloConteudo({ id }: { id: string }) {
  const busca = useSearchParams();
  const q = busca.get('m'); const m = (isMateria(q) ? q : 'mat') as Materia;
  const [md, setMd] = useState<Modulo | null | undefined>(undefined), [erro, setErro] = useState('');

  useEffect(() => {
    api<{ materias: Record<Materia, Modulo[]> }>(`/api/trilha?m=${m}`)
      .then(d => setMd(d.materias[m]?.find(x => x.id === id) ?? null))
      .catch(e => setErro((e as Error).message || 'Não consegui carregar o módulo.'));
  }, [id, m]);

  const voltar = `/trilha?m=${m}`;
  if (erro) return <main className="page" style={{ maxWidth: 640, width: '100%' }}><EstadoErro titulo="Não consegui carregar o módulo" detalhe={erro} onTentar={() => location.reload()} voltar={{ rotulo: 'Voltar para a trilha', href: voltar }} /></main>;
  if (md === undefined) return <main className="page" style={{ maxWidth: 640, width: '100%' }}><EstadoCarregando rotulo="Carregando módulo" itens={6} /></main>;
  if (md === null) return <main className="page" style={{ maxWidth: 640, width: '100%' }}><EstadoVazio titulo="Módulo não encontrado" texto="Ele pode ter saído desta trilha ou o link está incompleto." acao={{ rotulo: 'Voltar para a trilha', href: voltar }} /></main>;

  const proxima = md.licoes.find(l => l.atual) ?? md.licoes.find(l => l.id && l.status === 'disponivel' && l.coroas === 0);
  const tudo = md.total > 0 && md.concluidas >= md.total;
  const estado = tudo ? 'Concluído' : md.concluidas > 0 ? 'Em andamento' : md.liberado ? 'Novo' : 'Bloqueado';
  const minutos = md.licoes.reduce((n, l) => n + (l.minutos || 0), 0);

  return (
    <main className="page" style={{ maxWidth: 640, width: '100%', paddingBottom: 0 }}>
      <div style={{ height: 48, display: 'flex', alignItems: 'center', gap: 4, marginLeft: -10 }}>
        <Link href={voltar} className="btn btn-ghost btn-icon" aria-label={`Voltar para ${MATERIAS[m].nome}`}><Icon name="chevron-left" size={22} /></Link>
        <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-secondary)' }}>{MATERIAS[m].nome} · Ano {md.ano}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <header style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ alignSelf: 'flex-start', padding: '4px 10px', borderRadius: 999, background: tudo ? 'var(--color-success-surface)' : 'var(--blue-50)', color: tudo ? 'var(--color-success-text)' : 'var(--color-info-text)', fontSize: 12, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Módulo {md.posicao} · {estado}</span>
          <h1 style={{ margin: 0, fontSize: 28, lineHeight: '34px', fontWeight: 900, color: 'var(--text-heading)' }}>{md.titulo}</h1>
          {md.descricao && <p style={{ margin: 0, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{md.descricao}</p>}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
            <span style={chip}>{md.total} {md.total === 1 ? 'aula' : 'aulas'}</span>
            {minutos > 0 && <span style={chip}>{minutos} min</span>}
            {md.projeto && <span style={chip}><Icon name="code" size={14} />{md.projeto}</span>}
            {md.cenario && <span style={chip}><Icon name="message-circle" size={14} />{md.cenario}</span>}
            <span style={{ ...chip, background: 'var(--purple-50, #F8EEFF)', color: 'var(--color-medal-text)', fontWeight: 900 }}>
              <GameIcon tipo="medal" size={18} decorativo />{md.chefao.status === 'vencido' ? `${md.chefao.estrelas}/3 estrelas` : 'Chefão'}
            </span>
          </div>
        </header>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 800 }}>
            <span style={{ color: 'var(--text-heading)' }}>Progresso</span>
            <span style={{ color: 'var(--color-success-text)' }}>{md.concluidas} de {md.total} aulas</span>
          </div>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={md.total} aria-valuenow={md.concluidas} aria-label="Aulas concluídas"
            style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, md.total)},minmax(0,1fr))`, gap: 4 }}>
            {md.licoes.map((l, i) => <span key={l.posicao} style={{ height: 10, borderRadius: 999, background: i < md.concluidas ? 'var(--color-primary)' : 'var(--border-default)' }} />)}
          </div>
        </div>

        <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {md.licoes.map(l => <Linha key={l.posicao} l={l} />)}
        </ol>

        {md.habilidades.length > 0 && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 style={{ margin: '8px 0 0', fontSize: 18, fontWeight: 900, color: 'var(--text-heading)' }}>Habilidades</h2>
            {md.habilidades.map(h => (
              <Link key={h.id} href={`/treino/${encodeURIComponent(h.id)}`} className="card card-acao" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: '10px 14px' }} aria-label={`Treinar ${h.nome}`}>
                <span style={{ flex: 1, fontWeight: 700 }}>{h.nome}</span><Coroas n={h.coroas} /><Icon name="target" size={16} />
              </Link>
            ))}
          </section>
        )}

        <Chefao md={md} />
      </div>

      <div style={{ position: 'sticky', bottom: 'calc(var(--bottom-h, 0px) + env(safe-area-inset-bottom))', margin: '24px -20px 0', padding: '16px 20px', background: 'var(--surface-card)', borderTop: '2px solid var(--surface-sunken)', zIndex: 20 }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          {proxima?.id
            ? <Link href={`/licao/${proxima.id}`} className="btn btn-primary btn-lg btn-block">{proxima.atual || md.concluidas > 0 ? `Continuar aula ${proxima.posicao}` : 'Começar módulo'}</Link>
            : md.publicadas > 0
              ? <Link href={`/praticar?ref=mod:${md.id}&rotulo=${encodeURIComponent(md.titulo)}`} className="btn btn-azul btn-lg btn-block">Treinar este módulo</Link>
              : <span className="btn btn-lg btn-block" aria-disabled style={{ opacity: .6 }}>Em breve</span>}
        </div>
      </div>
    </main>
  );
}

export default function ModuloPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <AppShell><Suspense><ModuloConteudo id={id} /></Suspense></AppShell>;
}
