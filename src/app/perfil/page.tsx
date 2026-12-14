'use client';
// Perfil (seção 6.5.7): avatar, nível, título, conquistas (grade de medalhas), loja e atalhos.
import { SimboloMateria } from '@/components/trilha/SimboloMateria';
import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { AppShell, api, atualizarStatus } from '@/components/AppShell';
import { MAX_PROTETORES } from '@/lib/gamificacao/economyConfig';
import { Icon } from '@/components/Icon';
import { Tabs } from '@/components/motion';
import { prepararFoto } from '@/components/Social';
import { GradeConquistas } from '@/components/emblemas/GradeConquistas';
import { MedalhasEvolutivas } from '@/components/emblemas/MedalhasEvolutivas';
import { AvatarFrame, Diamond, Flame, MOLDURA_DO_ITEM, Seal } from '@/components/art';
import { ProgressBar } from '@/components/game/ProgressBar';
import { C } from '@/lib/ui/tokens';
import { GameIcon } from '@/components/jogo/GameIcon';
import { MATERIAS } from '@/lib/trilha/materias';
import type { ResumoTrilha } from '@/lib/trilha/resumoTrilhas';
import { EstadoCarregando, EstadoVazio } from '@/components/Estados';

/** Raridade da medalha pelo prêmio da conquista. */

/** Ícone do item na loja: molduras e temas com o desenho da biblioteca; protetor = selo congelado. */
function IconeItem({ i }: { i: { id: string; tipo: string; cor?: string } }) {
  if (i.tipo === 'protetor') return <Seal variant="frozen" size={64} title="Congelamento da ofensiva" />;
  const v = MOLDURA_DO_ITEM[i.id];
  if (!v) return <span aria-hidden style={{ width: 56, height: 56, borderRadius: 16, background: i.cor }} />;
  return (
    <AvatarFrame variant={v} size={72}>
      <span style={{ width: '100%', height: '100%', background: i.tipo === 'tema' ? i.cor : C.surface2 }} />
    </AvatarFrame>
  );
}

interface Conquista { id: string; nome: string; descricao: string; icone: string; categoria: string; cristais: number; em: string | null }
interface Item { id: string; nome: string; tipo: 'protetor' | 'tema' | 'moldura'; preco: number; descricao: string; cor?: string; nivel?: number; tenho: boolean; equipado: boolean }
interface Perfil {
  email: string; nome: string | null; foto: string | null; conquistas: Conquista[]; secretas: number; loja: Item[]; titulos: { nivel: number; titulo: string }[];
  jogo: { xpTotal: number; nivel: { nivel: number; pct: number; falta: number; titulo: string }; cristais: number; protetores: number; seq: number; seqMelhor: number; corChama: string };
}
type Aba = 'geral' | 'conquistas' | 'loja';

function Conteudo() {
  const busca = useSearchParams(), router = useRouter();
  const aba = (['geral', 'conquistas', 'loja'].includes(busca.get('aba') ?? '') ? busca.get('aba') : 'geral') as Aba;
  const [p, setP] = useState<Perfil | null>(null), [msg, setMsg] = useState('');
  const carregar = useCallback(() => api<Perfil>('/api/perfil').then(setP), []);
  useEffect(() => { carregar(); }, [carregar]);
  const loja = async (it: Item, acao: 'comprar' | 'equipar' | 'desequipar') => {
    setMsg('');
    try { await api('/api/loja', { method: 'POST', json: { itemId: it.id, acao } }); await carregar(); atualizarStatus(); setMsg(acao === 'comprar' ? `${it.nome} comprado!` : acao === 'equipar' ? `${it.nome} equipado.` : 'Item removido.'); }
    catch (e) { setMsg((e as Error).message); }
  };
  const [enviando, setEnviando] = useState(false);
  const trocarFoto = async (f: File | undefined) => {
    if (!f) return;
    setEnviando(true); setMsg('');
    try { await api('/api/avatar', { method: 'POST', json: { imagem: await prepararFoto(f) } }); await carregar(); setMsg('Foto atualizada!'); }
    catch (e) { setMsg((e as Error).message); }
    setEnviando(false);
  };
  const tirarFoto = async () => { setMsg(''); try { await api('/api/avatar', { method: 'DELETE' }); await carregar(); setMsg('Foto removida.'); } catch (e) { setMsg((e as Error).message); } };
  const [cursos, setCursos] = useState<ResumoTrilha[] | null>(null), [podeCompartilhar, setPodeCompartilhar] = useState(false);
  useEffect(() => {
    setPodeCompartilhar(typeof navigator !== 'undefined' && !!navigator.share);
    api<{ trilhas: Record<string, ResumoTrilha> }>('/api/trilha/resumo').then(r => setCursos(Object.values(r.trilhas).filter(t => t.pct > 0 && t.pct < 100).sort((a, b) => b.pct - a.pct))).catch(() => setCursos([]));
  }, []);
  const molduraId = p?.loja.find(i => i.tipo === 'moldura' && i.equipado)?.id;
  const nome = p?.nome || p?.email.split('@')[0] || '';
  const avatar = p?.foto
    // eslint-disable-next-line @next/next/no-img-element -- foto servida pela API, já pequena
    ? <img src={p.foto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    : <span style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', background: 'var(--blue-100)', color: 'var(--color-info-text)', font: '900 28px/1 var(--font-heading)' }}>{nome.slice(0, 2).toUpperCase()}</span>;

  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 720, width: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {!p ? <EstadoCarregando rotulo="Carregando perfil" forma="painel" /> : (
          <>
            <div style={{ height: 48, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h1 style={{ margin: 0, fontSize: 26, lineHeight: '32px', fontWeight: 900, color: 'var(--text-heading)' }}>Perfil</h1>
              <Link href="/config" className="btn btn-ghost btn-icon" aria-label="Configurações"><Icon name="settings" size={22} /></Link>
            </div>

            <section style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <label title="Trocar foto" style={{ position: 'relative', cursor: enviando ? 'wait' : 'pointer', opacity: enviando ? 0.6 : 1 }}>
                  {molduraId
                    ? <AvatarFrame variant={MOLDURA_DO_ITEM[molduraId] ?? 'common'} size={96}>{avatar}</AvatarFrame>
                    : <span style={{ width: 80, height: 80, borderRadius: 999, border: '3px solid var(--color-secondary)', overflow: 'hidden', display: 'block' }}>{avatar}</span>}
                  <span style={{ position: 'absolute', right: 0, bottom: 0, display: 'grid', placeItems: 'center', width: 28, height: 28, borderRadius: '50%', background: 'var(--color-secondary)', color: '#fff', border: '2px solid var(--surface-card)' }}><Icon name="camera" size={14} /></span>
                  <input type="file" accept="image/*" className="sr-only" disabled={enviando} onChange={e => { trocarFoto(e.target.files?.[0]); e.target.value = ''; }} aria-label="Escolher foto de perfil" />
                </label>
                {p.foto && <button className="btn btn-ghost btn-sm" onClick={tirarFoto} style={{ fontSize: 12 }}>Remover foto</button>}
              </div>
              <span style={{ flex: '1 1 200px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontSize: 22, lineHeight: '28px', fontWeight: 900, color: 'var(--text-heading)' }}>{nome}</span>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>Nível {p.jogo.nivel.nivel} · {p.jogo.nivel.titulo}</span>
                <span style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <Link href="/config#perfil" className="btn btn-secondary btn-sm" style={{ color: 'var(--text-link)' }}>Editar perfil</Link>
                  {podeCompartilhar && <button type="button" className="btn btn-secondary btn-sm btn-icon" aria-label="Compartilhar perfil" style={{ color: 'var(--text-link)' }}
                    onClick={() => navigator.share({ title: 'EstudaAI', text: `Estou no nível ${p.jogo.nivel.nivel} no EstudaAI, com ${p.jogo.seq} dias de sequência!`, url: location.origin }).catch(() => {})}><Icon name="send" size={16} /></button>}
                </span>
              </span>
            </section>

            <section aria-label="Resumo" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
              {([['flame', p.jogo.seq, 'dias de sequência'], ['xp', p.jogo.xpTotal.toLocaleString('pt-BR'), 'XP total'], ['medal', p.conquistas.filter(c => c.em).length, 'conquistas']] as const).map(([k, v, l]) => (
                <div key={k} style={{ padding: '14px 10px', borderRadius: 18, border: '2px solid var(--border-default)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <GameIcon tipo={k} size={26} decorativo />
                  <span className="tnum" style={{ fontSize: 20, lineHeight: '26px', fontWeight: 900, color: 'var(--text-heading)' }}>{v}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>{l}</span>
                </div>
              ))}
            </section>

            <Tabs label="Seções do perfil" value={aba} onChange={v => router.replace(`/perfil?aba=${v}`)} tabs={[{ v: 'geral', label: 'Geral' }, { v: 'conquistas', label: `Conquistas ${p.conquistas.filter(c => c.em).length}/${p.conquistas.length + p.secretas}` }, { v: 'loja', label: 'Loja' }]} />
            {msg && <p role="status" style={{ margin: 0, padding: '8px 12px', borderRadius: 12, background: 'var(--surface-sunken)', fontWeight: 700 }}>{msg}</p>}

            {aba === 'geral' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {cursos && cursos.length === 0 && (
                  <EstadoVazio humor="incentivando" titulo="Nenhum curso em andamento" texto="Escolha uma matéria na trilha e faça a primeira lição. Ela aparece aqui com o seu progresso." acao={{ rotulo: 'Abrir a trilha', href: '/trilha' }} />
                )}
                {cursos && cursos.length > 0 && (
                  <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: 'var(--text-heading)' }}>Cursos em andamento</h2>
                    {cursos.map(c => (
                      <Link key={c.materia} href={`/trilha?m=${c.materia}`} className="card card-acao" style={{ flexDirection: 'row', padding: 12, gap: 12, alignItems: 'center', borderRadius: 18 }}>
                        <span aria-hidden style={{ width: 44, height: 44, flexShrink: 0, borderRadius: 14, background: `color-mix(in srgb, var(--${c.materia}) 18%, transparent)`, color: `var(--${c.materia})`, display: 'grid', placeItems: 'center' }}><SimboloMateria m={c.materia} size={22} selo={32} /></span>
                        <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-heading)' }}>{MATERIAS[c.materia].nome}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ flex: 1, height: 8, borderRadius: 999, background: 'var(--border-default)', overflow: 'hidden' }}><span style={{ display: 'block', width: `${Math.round(c.pct)}%`, height: '100%', background: 'var(--color-primary)' }} /></span>
                            <span className="tnum" style={{ fontSize: 13, fontWeight: 900, color: 'var(--color-success-text)' }}>{Math.round(c.pct)}%</span>
                          </span>
                        </span>
                      </Link>
                    ))}
                  </section>
                )}

                <div className="card" style={{ gap: 8 }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 800 }}><span style={{ color: 'var(--text-heading)' }}>Nível {p.jogo.nivel.nivel}</span><span style={{ color: 'var(--text-secondary)' }}>Nível {p.jogo.nivel.nivel + 1}</span></span>
                  <ProgressBar value={Math.round(p.jogo.nivel.pct * 100)} max={100} height={12} mostrarContador={false} label={`Progresso para o nível ${p.jogo.nivel.nivel + 1}`} />
                  <span className="tnum" style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Faltam {p.jogo.nivel.falta.toLocaleString('pt-BR')} XP · recorde de sequência: {p.jogo.seqMelhor} dias · {p.jogo.cristais} diamantes · {p.jogo.protetores} congelamentos</span>
                </div>

                <nav aria-label="Mais" style={{ display: 'flex', flexDirection: 'column', borderRadius: 18, border: '2px solid var(--border-default)', overflow: 'hidden', background: 'var(--surface-card)' }}>
                  {([['/progresso', 'chart-column', 'Progresso'], ['/progresso/estatisticas', 'chart-line', 'Estatísticas'], ['/ranking', 'trophy', 'Ranking'], ['/praticar', 'target', 'Praticar'], ['/offline', 'download', 'Downloads'], ['/config', 'settings', 'Configurações'], ['/admin/conteudo', 'wrench', 'Admin de conteúdo']] as const).map(([href, ic, t], i) => (
                    <Link key={href} href={href} style={{ minHeight: 52, padding: '0 16px', borderTop: i ? '2px solid var(--surface-sunken)' : undefined, display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', fontSize: 16, fontWeight: 800, color: 'var(--text-heading)' }}>
                      <Icon name={ic} size={20} style={{ color: 'var(--text-secondary)' }} /><span style={{ flex: 1 }}>{t}</span><Icon name="chevron-right" size={18} style={{ color: 'var(--text-disabled)' }} />
                    </Link>
                  ))}
                </nav>

                <div className="card" style={{ gap: 6 }}>
                  <strong style={{ fontSize: 16, color: 'var(--text-heading)' }}>Títulos</strong>
                  {p.titulos.map(t => <span key={t.nivel} style={{ fontSize: 14, fontWeight: p.jogo.nivel.titulo === t.titulo ? 800 : 600, opacity: p.jogo.nivel.nivel >= t.nivel ? 1 : 0.5 }}>Nv {t.nivel}+ · {t.titulo}</span>)}
                </div>
              </div>
            )}

            {aba === 'conquistas' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                <GradeConquistas conquistas={p.conquistas} secretas={p.secretas} nivel={p.jogo.nivel} />
                <MedalhasEvolutivas />
              </div>
            )}

            {aba === 'loja' && (
              <>
                <p className="text-muted" style={{ margin: 0, fontSize: 14 }}>Você tem <strong style={{ color: 'var(--cristal)', display: 'inline-flex', alignItems: 'center', gap: 4, verticalAlign: 'middle' }}><Diamond size={18} />{p.jogo.cristais} diamantes</strong>. Nada na loja compra XP nem desbloqueia conteúdo: os diamantes protegem a sequência e personalizam o app.</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                  {p.loja.filter(i => i.preco > 0 || i.tenho || i.nivel).map(i => (
                    <div key={i.id} className="card" style={{ gap: 8 }}>
                      <span style={{ display: 'grid', placeItems: 'center', height: 76 }}><IconeItem i={i} /></span>
                      <strong>{i.nome}</strong><span className="text-muted" style={{ fontSize: 13 }}>{i.descricao}</span>
                      {i.tipo === 'protetor' ? <button className="btn btn-primary" onClick={() => loja(i, 'comprar')} disabled={p.jogo.cristais < i.preco || p.jogo.protetores >= MAX_PROTETORES}>{p.jogo.protetores >= MAX_PROTETORES ? `Máximo: ${MAX_PROTETORES}` : `Comprar · ${i.preco}`}<Diamond size={18} title="diamantes" /></button>
                        : i.tenho ? <button className="btn btn-secondary" onClick={() => loja(i, i.equipado ? 'desequipar' : 'equipar')}>{i.equipado ? 'Remover' : 'Usar'}</button>
                          : i.nivel ? <span className="text-muted" style={{ fontSize: 13 }}><Icon name="lock" size={13} /> Nível {i.nivel}</span>
                            : <button className="btn btn-primary" onClick={() => loja(i, 'comprar')} disabled={p.jogo.cristais < i.preco}>Comprar · {i.preco}<Diamond size={18} title="diamantes" /></button>}
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </AppShell>
  );
}

export default function PerfilPage() { return <Suspense><Conteudo /></Suspense>; }
