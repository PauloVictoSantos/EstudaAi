'use client';
// Biblioteca de medalhas evolutivas (GAM-002, DS "Biblioteca" e "Detalhe"): 7 grupos com "x/y níveis", grade de
// medalhas com as 7 faixas de nível, e o detalhe com a escada de tiers e o progresso. Abrir o detalhe marca como vista.
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/components/AppShell';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { EstadoCarregando, EstadoErro } from '@/components/Estados';
import { Medalha } from './Medalha';
import { TIERS, type CategoriaMedalha, type EstadoMedalha } from '@/lib/gamificacao/medalhas';

interface MedalhaApi {
  id: string; categoria: CategoriaMedalha; nome: string; criterio: string; limiares: number[]; emBreve: boolean;
  tier: number; tierNome: string | null; raridade: string | null; valor: number; proximo: number | null; progresso: number; estado: EstadoMedalha;
}
interface Grupo { categoria: CategoriaMedalha; nome: string; cor: string; niveis: number; niveisTotal: number; medalhas: MedalhaApi[] }
interface Resposta { grupos: Grupo[]; niveis: number; niveisTotal: number }

const RARIDADE: Record<string, string> = { comum: 'Comum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária' };

function Faixas({ tier, cor }: { tier: number; cor: string }) {
  return (
    <span aria-hidden style={{ display: 'flex', gap: 3 }}>
      {TIERS.map((_, i) => <span key={i} style={{ width: 8, height: 5, borderRadius: 999, background: i < tier ? cor : 'var(--border-default)' }} />)}
    </span>
  );
}

export function MedalhasEvolutivas() {
  const [d, setD] = useState<Resposta | null>(null), [erro, setErro] = useState('');
  const [aberta, setAberta] = useState<MedalhaApi | null>(null);
  const carregar = useCallback(() => { setErro(''); api<Resposta>('/api/medalhas').then(setD).catch(e => setErro(e.message)); }, []);
  useEffect(() => { carregar(); }, [carregar]);

  const abrir = (m: MedalhaApi) => {
    setAberta(m);
    if (m.estado === 'new' || m.estado === 'evolving') {
      api(`/api/medalhas/${encodeURIComponent(m.id)}/visto`, { method: 'PATCH' }).catch(() => {});
      // atualiza na hora: vista vira "desbloqueada"
      setD(old => old && { ...old, grupos: old.grupos.map(g => ({ ...g, medalhas: g.medalhas.map(x => x.id === m.id ? { ...x, estado: 'unlocked' } : x) })) });
    }
  };

  if (erro) return <EstadoErro titulo="Não consegui carregar as medalhas" detalhe={erro} onTentar={carregar} />;
  if (!d) return <EstadoCarregando rotulo="Carregando medalhas" forma="grade" itens={6} />;
  const grupoAberto = aberta ? d.grupos.find(g => g.categoria === aberta.categoria) : null;

  return (
    <section aria-labelledby="medalhas-t" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <h2 id="medalhas-t" style={{ margin: 0, fontSize: 20, fontWeight: 900, color: 'var(--text-heading)' }}>Medalhas</h2>
        <span className="tnum" style={{ fontSize: 14, fontWeight: 800, color: 'var(--color-medal-text)' }}>{d.niveis} de {d.niveisTotal} níveis</span>
      </div>
      {d.grupos.map(g => (
        <div key={g.categoria} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span aria-hidden style={{ width: 10, height: 10, borderRadius: 999, background: g.cor }} />
            <h3 style={{ margin: 0, flex: 1, fontSize: 16, fontWeight: 800, color: 'var(--text-heading)' }}>{g.nome}</h3>
            <span className="tnum" style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>{g.niveis}/{g.niveisTotal} níveis</span>
          </div>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: 10 }}>
            {g.medalhas.map(m => (
              <li key={m.id}>
                <button type="button" onClick={() => abrir(m)} aria-label={`${m.nome}: ${m.tier ? `nível ${m.tier}, ${m.tierNome}` : m.emBreve ? 'em breve' : 'bloqueada'}`}
                  style={{ width: '100%', height: '100%', padding: '10px 4px 12px', borderRadius: 18, border: `2px solid ${m.estado === 'new' || m.estado === 'evolving' ? 'var(--yellow-500, #FFC800)' : 'var(--border-default)'}`,
                    background: 'var(--surface-card)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, cursor: 'pointer', fontFamily: 'inherit', color: 'inherit', opacity: m.emBreve ? 0.65 : 1 }}>
                  <Medalha categoria={m.categoria} tier={m.tier} estado={m.estado} progresso={m.progresso} nome={m.nome} tamanho={72} />
                  <span style={{ fontSize: 13, lineHeight: '17px', fontWeight: 800, color: 'var(--text-heading)', textAlign: 'center' }}>{m.nome}</span>
                  {m.emBreve ? <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Em breve</span> : <Faixas tier={m.tier} cor={g.cor} />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <Dialog open={!!aberta} onOpenChange={o => { if (!o) setAberta(null); }}>
        {aberta && grupoAberto && (
          <DialogContent className="tw:sm:max-w-md">
            <DialogHeader className="tw:items-center tw:text-center">
              <Medalha categoria={aberta.categoria} tier={aberta.tier} estado={aberta.estado} progresso={aberta.progresso} nome={aberta.nome} tamanho={150} />
              <DialogTitle>{aberta.nome}{aberta.tier ? ` · LV-${aberta.tier}` : ''}</DialogTitle>
              <DialogDescription>{grupoAberto.nome} · {aberta.criterio}</DialogDescription>
              {aberta.tier > 0 && <p className="tw:m-0 tw:text-sm tw:font-bold">{aberta.tierNome} · {RARIDADE[aberta.raridade ?? 'comum']}</p>}
            </DialogHeader>
            {aberta.emBreve ? (
              <p className="tw:m-0 tw:text-center tw:text-sm tw:font-semibold" style={{ color: 'var(--text-secondary)' }}>Esta medalha chega quando o app passar a medir esse critério.</p>
            ) : aberta.proximo != null ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 800 }}>
                  <span>Próximo nível: {TIERS[aberta.tier].nome}</span><span className="tnum">{aberta.valor}/{aberta.proximo}</span>
                </span>
                <span style={{ height: 10, borderRadius: 999, background: 'var(--border-default)', overflow: 'hidden' }}>
                  <span style={{ display: 'block', width: `${Math.round(aberta.progresso * 100)}%`, height: '100%', borderRadius: 999, background: grupoAberto.cor }} />
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)' }}>+{TIERS[aberta.tier].xp} XP ao chegar lá</span>
              </div>
            ) : <p className="tw:m-0 tw:text-center tw:text-sm tw:font-bold">Nível máximo! Lendária.</p>}
            {/* escada dos 7 tiers */}
            <ol aria-label="Níveis desta medalha" style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4 }}>
              {TIERS.map((t, i) => (
                <li key={t.nome} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, opacity: i < aberta.tier ? 1 : 0.55 }}>
                  <Medalha categoria={aberta.categoria} tier={i + 1} estado="unlocked" tamanho={40} rotulo={false} nome={`${aberta.nome} ${t.nome}`} />
                  <span className="tnum" style={{ fontSize: 10, fontWeight: 800, color: 'var(--text-secondary)' }}>{aberta.limiares[i]}</span>
                </li>
              ))}
            </ol>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
