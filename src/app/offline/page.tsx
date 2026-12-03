'use client';
// Modo offline (seção 6.8): baixa as próximas lições de cada matéria e palavras de inglês, estuda sem internet
// (a correção roda no aparelho) e envia tudo ao servidor quando a conexão volta. Esta tela fica guardada no aparelho.
import { useCallback, useEffect, useState } from 'react';
import { AppShell, FocoShell } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { Player, type Resultado, type Sessao } from '@/components/trilha/Player';
import { Resumo } from '@/components/trilha/Resumo';
import { Markdown } from '@/components/trilha/Markdown';
import { celebrar, type Novidades } from '@/components/trilha/Celebracoes';
import { baixarPacote, lerPacote, listarExecucoes, sessaoLocal, sincronizar, type ExecucaoLocal, type LicaoOffline, type MotorSessao, type PacoteOffline } from '@/lib/offline-trilha';
import { preaquecer } from '@/lib/execucao/cliente';

const NOME = { mat: 'Matemática', por: 'Português', prog: 'Programação', ing: 'Inglês' } as const;

export default function OfflinePage() {
  const [online, setOnline] = useState(true);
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
    setOnline(navigator.onLine);
    const on = () => { setOnline(true); enviar(); }, off = () => setOnline(false);
    addEventListener('online', on); addEventListener('offline', off);
    recarregar().then(() => { if (navigator.onLine) enviar(); });
    return () => { removeEventListener('online', on); removeEventListener('offline', off); };
  }, [recarregar, enviar]);

  const baixar = async () => {
    setOcupado(true); setMsg('');
    try {
      const p = await baixarPacote();
      setPacote({ ...p, baixadoEm: Date.now() });
      // aquece o que os exercícios usam, para funcionar sem internet: editor de código e Python (Pyodide)
      if (p.licoes.some(l => l.exercicios.some(e => e.tipo === 'codigo'))) { import('@/components/trilha/EditorCodigo').catch(() => {}); preaquecer('python'); }
      setMsg(`Pronto! ${p.licoes.length} lições e ${p.palavras.novas.length + p.palavras.revisar.length} palavras guardadas no aparelho.`);
    } catch (e) { setMsg((e as Error).message); }
    setOcupado(false);
  };
  const comecar = (alvo: { licaoId: string } | { vocabulario: true }, cor: string) => {
    try { const s = sessaoLocal(pacote!, alvo); setLendo(null); setEstudo({ ...s, cor }); scrollTo(0, 0); } catch (e) { setMsg((e as Error).message); }
  };

  if (res) return (
    <FocoShell sair="/offline">
      <Resumo r={res.r} cor={res.cor} titulo={res.r.concluida === false ? 'Quase lá!' : 'Sessão concluída!'} acoes={<>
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
  const palavras = pacote ? Math.min(8, pacote.palavras.novas.length) + pacote.palavras.revisar.length : 0;
  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 900, width: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0, fontSize: 28, flex: 1 }}>Modo offline</h1>
          <span className="pilula" style={{ background: online ? 'var(--ok-100)' : 'var(--warn-100)', color: online ? 'var(--ok-forte)' : 'var(--warn)' }}><Icon name={online ? 'wifi' : 'wifi-off'} size={14} />{online ? 'Com internet' : 'Sem internet'}</span>
        </div>
        <p className="text-muted" style={{ margin: 0 }}>Baixe as próximas lições enquanto tem internet. Sem conexão, estude por aqui: a correção roda no aparelho e tudo é enviado (XP, sequência, revisão) quando a internet voltar.</p>

        <section className="cartao" style={{ gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Icon name="download" size={22} style={{ color: 'var(--color-accent)' }} />
            <span style={{ flex: 1, minWidth: 200 }}>
              <strong>{pacote ? `${pacote.licoes.length} lições e ${palavras} palavras no aparelho` : 'Nada baixado ainda'}</strong><br />
              <span className="text-muted" style={{ fontSize: 13 }}>{pacote?.baixadoEm ? `Baixado em ${new Date(pacote.baixadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : 'A lição atual e as 3 seguintes de cada matéria'}</span>
            </span>
            <button className="btn btn-primary" onClick={baixar} disabled={!online || ocupado}>{ocupado ? 'Baixando…' : pacote ? 'Atualizar' : 'Baixar para offline'}</button>
          </div>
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
            {(['ing', 'prog', 'mat', 'por'] as const).map(m => {
              const ls = pacote.licoes.filter(l => l.licao.materia === m);
              if (!ls.length) return null;
              return (
                <section key={m} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <h5 style={{ margin: 0, color: `var(--${m})` }}>{NOME[m]}</h5>
                  {ls.map(l => (
                    <div key={l.licao.id} className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: 12 }}>
                      <span style={{ flex: 1, minWidth: 180 }}><strong>L{l.licao.posicao} · {l.licao.titulo}</strong><br /><span className="text-muted" style={{ fontSize: 13 }}>{l.exercicios.length} exercícios · {l.licao.minutos} min</span></span>
                      <button className="btn btn-ghost" onClick={() => { setLendo(l); scrollTo(0, 0); }}><Icon name="book-open" size={14} />Ler</button>
                      <button className="btn btn-secondary" onClick={() => comecar({ licaoId: l.licao.id }, `var(--${m})`)} disabled={!l.exercicios.length}><Icon name="play" size={14} />Exercícios</button>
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
            <p className="text-muted" style={{ margin: 0, fontSize: 13 }}>Sem internet não funcionam: tutor &quot;Não entendi&quot;, correção de dissertativa, conversa e áudio (precisam da IA), e o reconhecimento de voz dos exercícios de fala (dá para pular). Os exercícios de código funcionam se você abriu um deles com internet antes (o Python fica guardado).</p>
          </>
        )}
      </main>
    </AppShell>
  );
}
