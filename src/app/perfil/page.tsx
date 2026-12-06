'use client';
// Perfil (seção 6.5.7): avatar, nível, título, conquistas (grade de medalhas), loja e atalhos.
import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { AppShell, api, atualizarStatus } from '@/components/AppShell';
import { MAX_PROTETORES } from '@/lib/gamificacao/economyConfig';
import { Icon } from '@/components/Icon';
import { spring, Tabs } from '@/components/motion';
import { prepararFoto } from '@/components/Social';
import { AchievementWithIcon, AvatarFrame, Diamond, Flame, MOLDURA_DO_ITEM, Seal, type Rarity } from '@/components/art';
import { ProgressBar } from '@/components/game/ProgressBar';
import { C } from '@/lib/ui/tokens';

/** Raridade da medalha pelo prêmio da conquista. */
const raridade = (cristais: number): Rarity => cristais >= 50 ? 'legendary' : cristais >= 30 ? 'epic' : cristais >= 15 ? 'rare' : 'common';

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
  const molduraId = p?.loja.find(i => i.tipo === 'moldura' && i.equipado)?.id;
  const nome = p?.nome || p?.email.split('@')[0] || '';

  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 960, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {!p ? <p className="text-muted">Carregando…</p> : (
          <>
            <section className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <label title="Trocar foto" style={{ position: 'relative', cursor: enviando ? 'wait' : 'pointer', opacity: enviando ? 0.6 : 1 }}>
                  <AvatarFrame variant={molduraId ? MOLDURA_DO_ITEM[molduraId] ?? 'common' : 'common'} size={104}>
                    {p.foto
                      // eslint-disable-next-line @next/next/no-img-element -- foto servida pela API, já pequena
                      ? <img src={p.foto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <span style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', background: C.blue500, color: C.white, font: '700 30px/1 var(--font-heading)' }}>{nome.slice(0, 1).toUpperCase()}</span>}
                  </AvatarFrame>
                  <span style={{ position: 'absolute', right: 8, bottom: 8, display: 'grid', placeItems: 'center', width: 26, height: 26, borderRadius: '50%', background: 'var(--color-accent)', color: '#fff', border: '2px solid var(--color-surface)' }}><Icon name="camera" size={14} /></span>
                  <input type="file" accept="image/*" className="sr-only" disabled={enviando} onChange={e => { trocarFoto(e.target.files?.[0]); e.target.value = ''; }} aria-label="Escolher foto de perfil" />
                </label>
                {p.foto && <button className="btn btn-ghost" onClick={tirarFoto} style={{ fontSize: 12, minHeight: 28, padding: '2px 8px' }}>Remover foto</button>}
              </div>
              <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                <h1 style={{ margin: 0, fontSize: 26 }}>{nome}</h1>
                <span className="text-muted">Nível {p.jogo.nivel.nivel} · {p.jogo.nivel.titulo}</span>
                <ProgressBar value={Math.round(p.jogo.nivel.pct * 100)} max={100} height={12} mostrarContador={false} label={`Progresso para o nível ${p.jogo.nivel.nivel + 1}`} className="tw:mt-2 tw:mb-1" />
                <span className="text-muted tnum" style={{ fontSize: 12 }}>{p.jogo.xpTotal.toLocaleString('pt-BR')} XP · faltam {p.jogo.nivel.falta.toLocaleString('pt-BR')} para o nível {p.jogo.nivel.nivel + 1}</span>
              </div>
              <div style={{ display: 'flex', gap: 16, fontWeight: 800 }} className="tnum">
                <span style={{ display: 'flex', gap: 4, alignItems: 'center' }} title="Sequência atual"><Flame size={28} state={p.jogo.seq > 0 ? 'active' : 'off'} />{p.jogo.seq}</span>
                <span style={{ display: 'flex', gap: 4, alignItems: 'center' }} title="Diamantes" data-wallet="diamante"><Diamond size={26} />{p.jogo.cristais}</span>
                <span style={{ display: 'flex', gap: 4, alignItems: 'center' }} title="Congelamentos da ofensiva"><Seal variant="frozen" size={26} title="Congelamentos" />{p.jogo.protetores}</span>
              </div>
            </section>
            <Tabs label="Seções do perfil" value={aba} onChange={v => router.replace(`/perfil?aba=${v}`)} tabs={[{ v: 'geral', label: 'Geral' }, { v: 'conquistas', label: `Conquistas ${p.conquistas.filter(c => c.em).length}/${p.conquistas.length + p.secretas}` }, { v: 'loja', label: 'Loja' }]} />
            {msg && <p role="status" style={{ margin: 0, padding: '8px 12px', borderRadius: 10, background: 'var(--color-surface)' }}>{msg}</p>}

            {aba === 'geral' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                {[['/ranking', 'trophy', 'Ranking', 'Seu fogo contra o de quem você segue'], ['/progresso', 'chart-line', 'Progresso', 'XP por semana, mapa de calor, pontos fracos'], ['/config', 'settings', 'Configurações', 'Meta, folga, lembrete, nível de inglês, fonte'], ['/praticar', 'target', 'Praticar', 'Só exercícios, do que você quiser'], ['/offline', 'download', 'Downloads (offline)', 'Baixar lições para estudar sem internet'],
                  ['/admin/conteudo', 'wrench', 'Admin de conteúdo', 'Relatos de erro e custos de IA']].map(([href, ic, t, d]) => (
                  <Link key={href} href={href} className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'inherit' }}>
                    <Icon name={ic} size={22} style={{ color: 'var(--color-accent)' }} /><span style={{ flex: 1 }}><strong>{t}</strong><br /><span className="text-muted" style={{ fontSize: 13 }}>{d}</span></span><Icon name="chevron-right" />
                  </Link>
                ))}
                <div className="cartao"><strong>Títulos</strong>{p.titulos.map(t => <span key={t.nivel} style={{ fontSize: 14, fontWeight: p.jogo.nivel.titulo === t.titulo ? 800 : 400, opacity: p.jogo.nivel.nivel >= t.nivel ? 1 : 0.5 }}>Nv {t.nivel}+ · {t.titulo}</span>)}<span className="text-muted" style={{ fontSize: 12 }}>Recorde de sequência: {p.jogo.seqMelhor} dias</span></div>
              </div>
            )}

            {aba === 'conquistas' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
                {p.conquistas.map((c, i) => (
                  <motion.div key={c.id} title={c.descricao} initial={{ opacity: 0, y: 8 }} animate={{ opacity: c.em ? 1 : 0.55, y: 0 }} transition={{ ...spring, delay: i * 0.02 }} className="cartao" style={{ gap: 6, padding: 12 }}>
                    <AchievementWithIcon size={60} state={c.em ? 'unlocked' : 'locked'} raridade={raridade(c.cristais)} title={`${c.nome}${c.em ? '' : ' (bloqueada)'}`}><Icon name={c.icone} size={22} /></AchievementWithIcon>
                    <strong style={{ fontSize: 14, lineHeight: 1.2 }}>{c.nome}</strong>
                    <span className="text-muted" style={{ fontSize: 12 }}>{c.descricao}</span>
                    <span style={{ fontSize: 11, color: 'var(--color-muted)' }}>{c.categoria}{c.em ? ` · ${new Date(c.em).toLocaleDateString('pt-BR')}` : c.cristais ? ` · +${c.cristais} cristais` : ''}</span>
                  </motion.div>
                ))}
                {p.secretas > 0 && <div className="cartao" style={{ gap: 6, padding: 12, opacity: 0.55 }}><AchievementWithIcon size={60} state="locked" title="Conquista secreta"><Icon name="circle-help" size={22} /></AchievementWithIcon><strong style={{ fontSize: 14 }}>Secreta</strong><span className="text-muted" style={{ fontSize: 12 }}>Continue estudando…</span></div>}
              </div>
            )}

            {aba === 'loja' && (
              <>
                <p className="text-muted" style={{ margin: 0, fontSize: 14 }}>Você tem <strong style={{ color: 'var(--cristal)', display: 'inline-flex', alignItems: 'center', gap: 4, verticalAlign: 'middle' }}><Diamond size={18} />{p.jogo.cristais} diamantes</strong>. Nada na loja compra XP nem desbloqueia conteúdo: os diamantes protegem a sequência e personalizam o app.</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                  {p.loja.filter(i => i.preco > 0 || i.tenho || i.nivel).map(i => (
                    <div key={i.id} className="cartao" style={{ gap: 8 }}>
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
