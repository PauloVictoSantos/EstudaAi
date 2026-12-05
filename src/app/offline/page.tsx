'use client';
// Modo offline (seção 6.8), no estilo "Downloads" da Netflix: você escolhe o limite de lições no aparelho,
// a lição concluída sai dos downloads e, com "downloads inteligentes", a próxima entra no lugar.
// A correção roda no aparelho e tudo é enviado ao servidor quando a conexão volta. Esta tela fica guardada no aparelho.
import { useCallback, useEffect, useState } from 'react';
import { AppShell, FocoShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { Segmented } from '@/components/motion';
import { Player, type Resultado, type Sessao } from '@/components/trilha/Player';
import { Resumo } from '@/components/trilha/Resumo';
import { Markdown } from '@/components/trilha/Markdown';
import { celebrar, type Novidades } from '@/components/trilha/Celebracoes';
import {
  apagarDownloads, completarDownloads, lerConfig, lerPacote, listarExecucoes, removerLicao, salvarConfig, sessaoLocal, sincronizar,
  type ConfigOffline, type ExecucaoLocal, type LicaoOffline, type MateriaId, type MotorSessao, type PacoteOffline,
} from '@/lib/offline-trilha';
import { preaquecer } from '@/lib/execucao/cliente';
import { MATERIA_IDS, MATERIAS } from '@/lib/trilha/materias';

const NOME = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].nome])) as Record<MateriaId, string>;
const ORDEM: MateriaId[] = [...MATERIA_IDS];

export default function OfflinePage() {
  const [online, setOnline] = useState(true);
  const [cfg, setCfg] = useState<ConfigOffline>({ limite: 8, materias: ORDEM, automatico: true });
  const [pacote, setPacote] = useState<PacoteOffline | null>(null), [fila, setFila] = useState<ExecucaoLocal[]>([]);
  const [msg, setMsg] = useState(''), [ocupado, setOcupado] = useState(false);
  const [lendo, setLendo] = useState<LicaoOffline | null>(null);
  const [estudo, setEstudo] = useState<{ sessao: Sessao; motor: MotorSessao; cor: string } | null>(null), [res, setRes] = useState<{ r: Resultado; cor: string } | null>(null);

  const recarregar = useCallback(async () => {
    try { setPacote((await lerPacote()) ?? null); setFila(await listarExecucoes()); } catch { setMsg('Este navegador não deixa guardar dados (modo privado?).'); }
  }, []);
  const enviar = useCallback(async () => {
    const r = await sincronizar();
    if (r.enviadas) { setMsg(`${r.enviadas} sessão(ões) enviada(s). XP e sequência atualizados.`); celebrar(r.novidades as Novidades); }
    await recarregar();
  }, [recarregar]);

  useEffect(() => {
    setCfg(lerConfig()); setOnline(navigator.onLine);
    const on = () => { setOnline(true); enviar(); }, off = () => setOnline(false);
    addEventListener('online', on); addEventListener('offline', off);
    recarregar().then(() => { if (navigator.onLine) enviar(); });
    return () => { removeEventListener('online', on); removeEventListener('offline', off); };
  }, [recarregar, enviar]);

  const mudarCfg = (parcial: Partial<ConfigOffline>) => { const n = { ...cfg, ...parcial }; setCfg(n); salvarConfig(n); };
  const baixar = async () => {
    setOcupado(true); setMsg('');
    try {
      const { pacote: p, novas } = await completarDownloads(cfg);
      setPacote(p);
      // aquece o que os exercícios usam, para funcionar sem internet: editor de código e Python (Pyodide)
      if (p.licoes.some(l => l.exercicios.some(e => e.tipo === 'codigo'))) { import('@/components/trilha/EditorCodigo').catch(() => {}); preaquecer('python'); }
      setMsg(novas ? `${novas} lição(ões) baixada(s).` : p.licoes.length >= cfg.limite ? 'Downloads completos: você está no limite.' : 'Não há mais lições disponíveis para baixar agora.');
    } catch (e) { setMsg((e as Error).message); }
    setOcupado(false);
  };
  const remover = async (id: string) => { await removerLicao(id); await recarregar(); };
  const apagarTudo = async () => { if (!confirm('Apagar todas as lições baixadas? O que você já estudou offline continua guardado até ser enviado.')) return; await apagarDownloads(); await recarregar(); };
  const comecar = (alvo: { licaoId: string } | { vocabulario: true }, cor: string) => {
    try { const s = sessaoLocal(pacote!, alvo); setLendo(null); setEstudo({ ...s, cor }); scrollTo(0, 0); } catch (e) { setMsg((e as Error).message); }
  };

  if (res) return (
    <FocoShell sair="/offline">
      <Resumo r={res.r} cor={res.cor} titulo={res.r.concluida === false ? 'Quase lá!' : 'Sessão concluída!'} acoes={<>
        {Boolean(res.r.removidaDosDownloads) && <p style={{ margin: 0, fontSize: 14, padding: '8px 12px', borderRadius: 10, background: 'var(--ok-100)', color: 'var(--ok-forte)' }}><Icon name="check" size={14} /> Lição concluída e apagada dos downloads.{cfg.automatico && online ? ' A próxima já está sendo baixada.' : ''}</p>}
        {res.r.concluida === false && <p style={{ margin: 0, fontSize: 14 }}>A lição continua nos downloads para você tentar de novo.</p>}
        <p className="text-muted" style={{ margin: 0, fontSize: 14 }}>{online ? 'Enviando para o servidor…' : 'Sem internet: o XP é uma estimativa e será confirmado quando a conexão voltar.'}</p>
        <button className="btn-principal" style={{ ['--cor' as string]: res.cor }} onClick={() => { setRes(null); recarregar(); }}>CONTINUAR</button>
      </>} />
    </FocoShell>
  );
  if (estudo) return <Player sessao={estudo.sessao} motor={estudo.motor} sair="/offline" titulo={`Offline · ${estudo.sessao.licao?.titulo ?? 'Vocabulário'}`} onFim={r => { setEstudo(null); setRes({ r, cor: estudo.cor }); recarregar(); }} />;
  if (lendo) {
    const l = lendo.licao, cor = `var(--${l.materia})`, ingles = l.materia === 'ing';
    return (
      <FocoShell sair="/offline" rodape={<button className="btn-principal" style={{ ['--cor' as string]: cor }} onClick={() => comecar({ licaoId: l.id }, cor)}>{lendo.exercicios.length ? `IR PARA OS EXERCÍCIOS (${lendo.exercicios.length})` : 'VOLTAR'}</button>}>
        <span className="pilula" style={{ background: cor, color: 'var(--texto-sobre-materia)', alignSelf: 'flex-start' }}>{NOME[l.materia]} · Lição {l.posicao} · offline</span>
        <h1 style={{ margin: 0, fontSize: 28 }}>{l.titulo}</h1>
        {l.porQueImporta && <Markdown ouvir={ingles}>{l.porQueImporta}</Markdown>}
        <Markdown className="md-leitura" ouvir={ingles}>{l.explicacao}</Markdown>
        {l.exemplo && <section className="cartao"><h2 style={{ margin: 0, fontSize: 20 }}>Exemplo resolvido</h2><Markdown ouvir={ingles}>{l.exemplo}</Markdown></section>}
        {l.resumo.length > 0 && <section className="cartao" style={{ borderColor: cor }}><h2 style={{ margin: 0, fontSize: 20 }}>Resumo</h2><ul style={{ margin: 0, paddingLeft: 18 }}>{l.resumo.map(r => <li key={r}><Markdown ouvir={ingles}>{r}</Markdown></li>)}</ul></section>}
      </FocoShell>
    );
  }

  const pendentes = fila.filter(e => e.respostas.length);
  const baixadas = pacote?.licoes.length ?? 0;
  const palavras = pacote ? Math.min(8, pacote.palavras.novas.length) + pacote.palavras.revisar.length : 0;
  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 900, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0, fontSize: 28, flex: 1 }}>Downloads</h1>
          <span className="pilula" style={{ background: online ? 'var(--ok-100)' : 'var(--warn-100)', color: online ? 'var(--ok-forte)' : 'var(--warn)' }}><Icon name={online ? 'wifi' : 'wifi-off'} size={14} />{online ? 'Com internet' : 'Sem internet'}</span>
        </div>
        <p className="text-muted" style={{ margin: 0 }}>Baixe lições para estudar sem internet. Quando você conclui uma, ela é apagada daqui; tudo o que fez offline é enviado quando a conexão voltar.</p>

        <section className="cartao" style={{ gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span style={{ flex: 1, minWidth: 200 }}>
              <strong style={{ fontSize: 17 }}>{baixadas} de {cfg.limite} lições baixadas</strong>
              <div className="bar" style={{ height: 8, marginTop: 6 }}><div style={{ width: `${Math.min(100, (baixadas / cfg.limite) * 100)}%`, background: 'var(--color-accent)' }} /></div>
              <span className="text-muted" style={{ fontSize: 12 }}>{pacote?.baixadoEm ? `Atualizado em ${new Date(pacote.baixadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : 'Nada baixado ainda'}{palavras ? ` · ${palavras} palavras de inglês` : ''}</span>
            </span>
            <button className="btn btn-primary" onClick={baixar} disabled={!online || ocupado || baixadas >= cfg.limite}>
              <Icon name="download" size={16} />{ocupado ? 'Baixando…' : baixadas >= cfg.limite ? 'No limite' : baixadas ? `Baixar mais ${cfg.limite - baixadas}` : 'Baixar lições'}
            </button>
          </div>

          <details>
            <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 14 }}>Configurar downloads</summary>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>Limite de lições no aparelho</span>
                <Segmented label="Limite de lições" value={String(cfg.limite)} onChange={v => mudarCfg({ limite: Number(v) as ConfigOffline['limite'] })} options={['4', '8', '12', '20'].map(v => ({ v, label: v }))} />
                {baixadas > cfg.limite && <span className="text-muted" style={{ fontSize: 12 }}>Você tem mais lições que o novo limite: as que passarem saem no próximo download.</span>}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>Matérias</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {ORDEM.map(m => {
                    const on = cfg.materias.includes(m);
                    return <button key={m} className="chip" aria-pressed={on} onClick={() => { const ms = on ? cfg.materias.filter(x => x !== m) : [...cfg.materias, m]; if (ms.length) mudarCfg({ materias: ORDEM.filter(x => ms.includes(x)) }); }}>{NOME[m]}</button>;
                  })}
                </div>
              </div>
              <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, cursor: 'pointer' }}>
                <input type="checkbox" checked={cfg.automatico} onChange={e => mudarCfg({ automatico: e.target.checked })} style={{ width: 20, height: 20, marginTop: 1 }} />
                <span><strong>Downloads inteligentes</strong><br /><span className="text-muted">Quando você conclui uma lição e há internet, a próxima é baixada no lugar.</span></span>
              </label>
              {baixadas > 0 && <button className="btn btn-ghost" onClick={apagarTudo} style={{ alignSelf: 'flex-start', color: 'var(--erro)' }}><Icon name="x" size={16} />Apagar todos os downloads</button>}
            </div>
          </details>

          {pendentes.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '10px 12px', borderRadius: 12, background: 'var(--warn-100)' }}>
              <Icon name="cloud-off" size={18} style={{ color: 'var(--warn)' }} />
              <span style={{ flex: 1, fontSize: 14 }}>{pendentes.length} sessão(ões) feita(s) offline aguardando envio</span>
              <button className="btn btn-secondary" onClick={enviar} disabled={!online}>{online ? 'Enviar agora' : 'Envia ao conectar'}</button>
            </div>
          )}
          {msg && <p role="status" style={{ margin: 0, fontSize: 14 }}>{msg}</p>}
        </section>

        {pacote && (
          <>
            {!baixadas && <p className="cartao" style={{ margin: 0 }}>Nenhuma lição baixada. {online ? 'Toque em "Baixar lições".' : 'Conecte-se à internet para baixar.'}</p>}
            {ORDEM.map(m => {
              const ls = pacote.licoes.filter(l => l.licao.materia === m);
              if (!ls.length) return null;
              return (
                <section key={m} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <h5 style={{ margin: 0, color: `var(--${m})` }}>{NOME[m]}</h5>
                  {ls.map(l => (
                    <div key={l.licao.id} className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap', padding: 12 }}>
                      <span style={{ flex: 1, minWidth: 180 }}><strong>L{l.licao.posicao} · {l.licao.titulo}</strong><br /><span className="text-muted" style={{ fontSize: 13 }}>{l.exercicios.length} exercícios · {l.licao.minutos} min</span></span>
                      <button className="btn btn-ghost" onClick={() => { setLendo(l); scrollTo(0, 0); }}><Icon name="book-open" size={14} />Ler</button>
                      <button className="btn btn-secondary" onClick={() => comecar({ licaoId: l.licao.id }, `var(--${m})`)} disabled={!l.exercicios.length}><Icon name="play" size={14} />Exercícios</button>
                      <button className="btn btn-ghost btn-icon" onClick={() => remover(l.licao.id)} aria-label={`Apagar ${l.licao.titulo} dos downloads`} title="Apagar dos downloads"><Icon name="x" size={16} /></button>
                    </div>
                  ))}
                </section>
              );
            })}
            {palavras > 0 && (
              <section className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <Icon name="languages" size={22} style={{ color: 'var(--ing)' }} />
                <span style={{ flex: 1, minWidth: 180 }}><strong>Vocabulário</strong><br /><span className="text-muted" style={{ fontSize: 13 }}>{palavras} cartões</span></span>
                <button className="btn btn-secondary" onClick={() => comecar({ vocabulario: true }, 'var(--ing)')}><Icon name="play" size={14} />Começar</button>
              </section>
            )}
            <p className="text-muted" style={{ margin: 0, fontSize: 13 }}>Sem internet não funcionam: tutor &quot;Não entendi&quot;, conversa e áudio (precisam da IA) e o reconhecimento de voz dos exercícios de fala (dá para pular). Os exercícios de código funcionam se você abriu um deles com internet antes (o Python fica guardado).</p>
          </>
        )}
      </main>
    </AppShell>
  );
}
