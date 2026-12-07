'use client';
// Configurações (seção 6.5.7): meta diária, folga, lembrete, ordem das matérias, nível de inglês, sons, fonte, modo livre.
import { useEffect, useState } from 'react';
import { AppShell, api, atualizarStatus } from '@/components/AppShell';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';
import { Segmented } from '@/components/motion';
import { PainelUsoIA } from '@/components/UsoIA';
import dynamic from 'next/dynamic';
// só no navegador: usa permissão de notificação e o service worker (e quebrava a pré-renderização do /config)
const TestarMicrofone = dynamic(() => import('@/components/TestarMicrofone').then(m => m.TestarMicrofone), { ssr: false });
const Notificacoes = dynamic(() => import('@/components/Notificacoes').then(m => m.Notificacoes), { ssr: false, loading: () => <span className="text-muted" style={{ fontSize: 13 }}>Verificando notificações…</span> });

type M = Materia;
interface Prefs { fuso: string; virada: number; metaDiaria: number; orcamentoMin: number; folga: number | null; nivelIngles: string; ordem: M[]; favorita: M; lembrete: string; som: boolean; reduzirAnimacoes: boolean; fonte: number; livre: boolean; inglesIntenso: boolean; maratona: boolean }
const NOME = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].nome])) as Record<M, string>;
const ATALHOS = [
  { href: '/progresso', label: 'Progresso', icon: 'chart-line', desc: 'Seu histórico e evolução' },
  { href: '/offline', label: 'Downloads', icon: 'download', desc: 'Lições para estudar offline' },
  { href: '/perfil?aba=conquistas', label: 'Conquistas', icon: 'award', desc: 'Medalhas e marcos' },
  { href: '/perfil?aba=loja', label: 'Loja', icon: 'store', desc: 'Molduras e itens' },
];
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function Linha({ titulo, desc, children }: { titulo: string; desc?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
      <span><strong style={{ fontSize: 15 }}>{titulo}</strong>{desc && <span className="text-muted" style={{ display: 'block', fontSize: 13 }}>{desc}</span>}</span>
      {children}
    </div>
  );
}
function Chave({ v, on, label }: { v: boolean; on: (v: boolean) => void; label: string }) {
  return <button role="switch" aria-checked={v} aria-label={label} onClick={() => on(!v)} style={{ alignSelf: 'flex-start', position: 'relative', width: 52, height: 30, borderRadius: 99, border: 0, cursor: 'pointer', background: v ? 'var(--ok-forte)' : 'var(--line)' }}><span style={{ position: 'absolute', top: 3, left: v ? 25 : 3, width: 24, height: 24, borderRadius: '50%', background: '#fff', transition: 'left .2s' }} /></button>;
}

export default function ConfigPage() {
  const [p, setP] = useState<Prefs | null>(null), [nome, setNome] = useState(''), [salvo, setSalvo] = useState('');
  useEffect(() => { api<{ prefs: Prefs; nome: string }>('/api/config').then(d => { setP(d.prefs); setNome(d.nome); }); }, []);
  const salvar = async (parcial: Partial<Prefs>, n?: string) => {
    if (!p) return;
    const novo = { ...p, ...parcial }; setP(novo);
    try { await api('/api/config', { method: 'PUT', json: { prefs: parcial, ...(n != null ? { nome: n } : {}) } }); setSalvo('Salvo ✓'); atualizarStatus(); setTimeout(() => setSalvo(''), 1500); }
    catch (e) { setSalvo((e as Error).message); }
  };
  const mover = (i: number, d: -1 | 1) => { if (!p) return; const o = [...p.ordem]; [o[i], o[i + d]] = [o[i + d], o[i]]; salvar({ ordem: o }); };
  const tirar = (m: M) => { if (p && p.ordem.length > 1) salvar({ ordem: p.ordem.filter(x => x !== m) }); };
  const por = (m: M) => { if (p && !p.ordem.includes(m)) salvar({ ordem: [...p.ordem, m] }); };

  return (
    <AppShell extra={<span role="status" className="text-muted" style={{ fontSize: 13 }}>{salvo}</span>}>
      <main className="page" style={{ maxWidth: 960, width: '100%' }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 28 }}>Configurações</h1>
        <nav aria-label="Atalhos" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 10, margin: '8px 0 16px' }}>
          {ATALHOS.map(a => (
            <Link key={a.href} href={a.href} className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit', padding: '12px 14px' }}>
              <Icon name={a.icon} size={22} style={{ color: 'var(--color-accent)' }} />
              <span style={{ flex: 1 }}><strong style={{ display: 'block', fontSize: 15 }}>{a.label}</strong><span className="text-muted" style={{ fontSize: 12 }}>{a.desc}</span></span>
              <Icon name="chevron-right" size={18} />
            </Link>
          ))}
        </nav>
        {!p ? <p className="text-muted">Carregando…</p> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))', gap: '0 32px' }}>
            <section>
              <Linha titulo="Seu nome"><input className="input" value={nome} onChange={e => setNome(e.target.value)} onBlur={() => salvar({}, nome)} maxLength={60} placeholder="Como quer ser chamado" /></Linha>
              <Linha titulo="Meta diária" desc="Constância vale mais que intensidade. Depois de 3× a meta, o XP cai pela metade.">
                <Segmented label="Meta diária" value={String(p.metaDiaria)} onChange={v => salvar({ metaDiaria: Number(v) })} options={[{ v: '50', label: 'Leve · 50' }, { v: '150', label: 'Normal · 150' }, { v: '250', label: 'Sério · 250' }]} />
              </Linha>
              <Linha titulo="Tempo por dia" desc="O plano corta o excedente, começando pela matéria mais adiantada na semana.">
                <select className="input" value={p.orcamentoMin} onChange={e => salvar({ orcamentoMin: Number(e.target.value) })}>{[20, 30, 40, 55, 70, 90].map(m => <option key={m} value={m}>{m} minutos</option>)}</select>
              </Linha>
              <Linha titulo="Folga semanal" desc="Não quebra nem soma a sequência.">
                <select className="input" value={p.folga ?? ''} onChange={e => salvar({ folga: e.target.value === '' ? null : Number(e.target.value) })}><option value="">Sem folga</option>{DIAS.map((d, i) => <option key={i} value={i}>{d}</option>)}</select>
              </Linha>
              <Linha titulo="Lembrete" desc="Se você ainda não estudou, avisamos neste horário. Às 21h vem outro aviso quando o seu fogo está em risco. No dia de folga, nada.">
                <input className="input" type="time" value={p.lembrete} onChange={e => salvar({ lembrete: e.target.value })} style={{ maxWidth: 160 }} />
                <Notificacoes />
              </Linha>
              <Linha titulo="Fuso horário" desc="O dia de estudo vira às 03:00 no seu fuso: estudar à 00:30 conta para o dia anterior.">
                <input className="input" value={p.fuso} onChange={e => setP({ ...p, fuso: e.target.value })} onBlur={() => salvar({ fuso: p.fuso })} />
              </Linha>
            </section>
            <section>
              <Linha titulo="Matérias do plano do dia" desc="Quais matérias entram no plano do dia e em que ordem. As outras continuam na trilha.">
                <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {p.ordem.map((m, i) => (
                    <li key={m} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: `var(--${m})` }} /><span style={{ flex: 1 }}>{i + 1}. {NOME[m]}</span>
                      <button className="btn btn-ghost btn-icon" disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Subir ${NOME[m]}`}><Icon name="arrow-up" size={16} /></button>
                      <button className="btn btn-ghost btn-icon" disabled={i === p.ordem.length - 1} onClick={() => mover(i, 1)} aria-label={`Descer ${NOME[m]}`}><Icon name="arrow-down" size={16} /></button>
                      <button className="btn btn-ghost btn-icon" disabled={p.ordem.length === 1} onClick={() => tirar(m)} aria-label={`Tirar ${NOME[m]} do plano`}><Icon name="x" size={16} /></button>
                    </li>
                  ))}
                </ol>
                {p.ordem.length < MATERIA_IDS.length && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} aria-label="Adicionar ao plano">
                    {MATERIA_IDS.filter(m => !p.ordem.includes(m)).map(m => <button key={m} className="chip" onClick={() => por(m)}><Icon name="plus" size={14} />{NOME[m]}</button>)}
                  </div>
                )}
              </Linha>
              <Linha titulo="Matéria favorita" desc="Usada no modo &quot;dia ruim&quot; (1 lição de 10 min).">
                <select className="input" value={p.favorita} onChange={e => salvar({ favorita: e.target.value as M })}>{(Object.keys(NOME) as M[]).map(m => <option key={m} value={m}>{NOME[m]}</option>)}</select>
              </Linha>
              <Linha titulo="Nível de inglês" desc="Define os cenários de conversa e o tamanho do texto semanal.">
                <Segmented label="Nível de inglês" value={p.nivelIngles} onChange={v => salvar({ nivelIngles: v })} options={['A1', 'A2', 'B1', 'B2', 'C1'].map(n => ({ v: n, label: n }))} />
              </Linha>
              <Linha titulo="Inglês intenso" desc="Palavras novas todos os dias (não só de segunda a quinta)."><Chave v={p.inglesIntenso} on={v => salvar({ inglesIntenso: v })} label="Inglês intenso" /></Linha>
              <Linha titulo="Tamanho da fonte"><Segmented label="Tamanho da fonte" value={String(p.fonte)} onChange={v => salvar({ fonte: Number(v) })} options={[{ v: '100', label: '100%' }, { v: '115', label: '115%' }, { v: '130', label: '130%' }]} /></Linha>
              <Linha titulo="Sons"><Chave v={p.som} on={v => salvar({ som: v })} label="Sons" /></Linha>
              <Linha titulo="Reduzir animações" desc="Comemorações, chama e selos aparecem já no estado final, sem movimento."><Chave v={p.reduzirAnimacoes} on={v => salvar({ reduzirAnimacoes: v })} label="Reduzir animações" /></Linha>
              <Linha titulo="Uso de IA hoje" desc="Quanto você já usou dos recursos com IA (Gemini). Ao chegar no limite, o recurso volta amanhã."><PainelUsoIA /></Linha>
              <Linha titulo="Modo maratona" desc="Faça quantas lições quiser da mesma matéria no mesmo dia: o plano de hoje já mostra a próxima e não corta lições pelo tempo."><Chave v={p.maratona} on={v => salvar({ maratona: v })} label="Modo maratona" /></Linha>
              <Linha titulo="Modo livre da trilha" desc="Desliga o bloqueio entre lições e módulos, para pular o que você já domina."><Chave v={p.livre} on={v => salvar({ livre: v })} label="Modo livre" /></Linha>
            </section>
          </div>
        )}
        <section style={{ marginTop: 24 }}><TestarMicrofone /></section>
        <AppEOffline />
      </main>
    </AppShell>
  );
}

const APK_URL = process.env.NEXT_PUBLIC_APK_URL || 'https://github.com/PauloVictoSantos/EstudaAi/releases/latest/download/estudaai.apk';

/** Download do app Android (APK, fora da Play Store) e atalho para o modo offline. */
function AppEOffline() {
  const [android, setAndroid] = useState<boolean | null>(null), [noApp, setNoApp] = useState(false);
  useEffect(() => {
    setAndroid(/android/i.test(navigator.userAgent));
    // dentro do app instalado (TWA) o site abre como "standalone" vindo de android-app://
    setNoApp(document.referrer.startsWith('android-app://') || matchMedia('(display-mode: standalone)').matches);
  }, []);
  return (
    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 400px), 1fr))', gap: 16, marginTop: 24 }}>
      <div className="cartao" style={{ gap: 10 }}>
        <strong style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 17 }}><Icon name="download" size={20} style={{ color: 'var(--ok-forte)' }} />App para Android</strong>
        {noApp ? <span>Você já está usando o app. ✓</span> : (
          <>
            <span className="text-muted" style={{ fontSize: 14 }}>Instale o EstudaAI como app no celular Android, sem a Play Store (arquivo APK). Ele abre em tela cheia, com ícone próprio, e funciona offline.</span>
            {android === false && <span style={{ fontSize: 13, padding: '8px 12px', borderRadius: 10, background: 'var(--warn-100)', color: 'var(--warn)' }}>O APK é só para Android. Abra esta página no celular Android para instalar.</span>}
            <a className="btn btn-primary" href={APK_URL} style={{ alignSelf: 'flex-start' }} download><Icon name="download" size={16} />Baixar APK</a>
            <ol style={{ margin: 0, paddingLeft: 18, fontSize: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <li>Toque em <strong>Baixar APK</strong> e abra o arquivo quando terminar.</li>
              <li>Se aparecer &quot;instalação bloqueada&quot;, toque em <strong>Configurações</strong> e permita <strong>instalar apps desconhecidos</strong> para o navegador.</li>
              <li>Toque em <strong>Instalar</strong> e abra o EstudaAI pelo ícone. Entre com a mesma conta.</li>
            </ol>
            <span className="text-muted" style={{ fontSize: 12 }}>O app usa o Chrome do celular por baixo: microfone, voz e modo offline funcionam igual ao site. Atualizações do site chegam sozinhas, sem reinstalar.</span>
          </>
        )}
      </div>
      <div className="cartao" style={{ gap: 10 }}>
        <strong style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 17 }}><Icon name="cloud-off" size={20} style={{ color: 'var(--ice)' }} />Modo offline</strong>
        <span className="text-muted" style={{ fontSize: 14 }}>Baixe as próximas lições de cada matéria para estudar sem internet. O que você fizer offline é enviado sozinho quando a conexão voltar.</span>
        <Link className="btn btn-secondary" href="/offline" style={{ alignSelf: 'flex-start' }}><Icon name="cloud-off" size={16} />Abrir o modo offline</Link>
      </div>
    </section>
  );
}
