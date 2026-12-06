'use client';
// Configurações → Fala e microfone: medidor ao vivo, teste de 3 s que repete o que entendeu, escolha do microfone,
// sensibilidade, rigor da comparação, modo padrão (falar ou digitar) e as métricas guardadas no aparelho.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Segmented } from '@/components/motion';
import { speechConfig, type IdiomaFala, type Rigor, type SensMic } from '@/lib/speech/config';
import { escutar, temReconhecimentoFala } from '@/lib/speech/escuta';
import { abrirMicrofone, codigoDoErroMidia, escolherMicrofone, listarMicrofones, liberarMicrofone, MENSAGEM_ERRO, microfoneEscolhido, nivelMicrofone, type CodigoErroFala } from '@/lib/speech/microfone';
import { resumoMetricas, zerarMetricas } from '@/lib/speech/metricas';
import { lerPrefsFala, salvarPrefsFala, type PrefsFala } from '@/lib/speech/prefs';
import { ChecklistMicrofone } from '@/components/trilha/Falar';

export function TestarMicrofone() {
  const [prefs, setPrefs] = useState<PrefsFala | null>(null);
  const [mics, setMics] = useState<{ id: string; nome: string }[]>([]), [mic, setMic] = useState('');
  const [nivel, setNivel] = useState(0), [medindo, setMedindo] = useState(false);
  const [idioma, setIdioma] = useState<IdiomaFala>('en');
  const [teste, setTeste] = useState<'' | 'gravando' | 'pronto'>(''), [ouvido, setOuvido] = useState(''), [dica, setDica] = useState('');
  const [erro, setErro] = useState<CodigoErroFala | null>(null), [metricas, setMetricas] = useState<ReturnType<typeof resumoMetricas> | null>(null);
  const raf = useRef(0), pico = useRef(0);

  useEffect(() => {
    setPrefs(lerPrefsFala()); setMic(microfoneEscolhido() ?? ''); setMetricas(resumoMetricas());
    listarMicrofones().then(setMics);
    return () => { cancelAnimationFrame(raf.current); liberarMicrofone(); };
  }, []);
  const mudar = (p: Partial<PrefsFala>) => { salvarPrefsFala(p); setPrefs(lerPrefsFala()); };

  const medir = async () => {
    setErro(null);
    try { await abrirMicrofone(); } catch (e) { setErro(codigoDoErroMidia(e)); return; }
    setMics(await listarMicrofones()); // com permissão, os nomes aparecem
    setMedindo(true);
    const loop = () => { const n = nivelMicrofone() ?? 0; pico.current = Math.max(pico.current * 0.98, n); setNivel(n); raf.current = requestAnimationFrame(loop); };
    cancelAnimationFrame(raf.current); loop();
  };

  const gravar3s = async () => {
    if (!prefs) return;
    await medir();
    setTeste('gravando'); setOuvido(''); setDica(''); pico.current = 0;
    let maior = 0;
    const s = escutar({ lang: speechConfig.lang[idioma], sensMic: prefs.sensMic, nivel: () => { const n = nivelMicrofone(); if (n != null) maior = Math.max(maior, n); return n; }, aoParcial: setOuvido });
    const t = setTimeout(() => s.parar(), 3000);
    const r = await s.promessa;
    clearTimeout(t); setTeste('pronto');
    const lim = speechConfig.vad.limiarFala[prefs.sensMic];
    if (r.tipo === 'erro') { setErro(r.codigo); return; }
    if (r.tipo === 'ok') setOuvido(r.texto);
    if (maior < lim) setDica('O volume ficou muito baixo. Aproxime-se do microfone, confira se ele não está no mudo ou escolha a sensibilidade alta.');
    else if (maior >= speechConfig.vad.alto) setDica('O microfone está estourando. Afaste-se um pouco ou escolha a sensibilidade baixa.');
    else if (r.tipo !== 'ok') setDica('O volume chegou, mas não entendi palavras. Fale perto do microfone, num lugar mais silencioso.');
    else setDica('Tudo certo! O microfone está funcionando.');
  };

  if (!prefs) return null;
  const barra = Math.min(100, Math.round(nivel * 400));
  return (
    <div id="microfone" className="cartao" style={{ gap: 12 }}>
      <strong style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 17 }}><Icon name="mic" size={20} style={{ color: 'var(--color-accent)' }} />Fala e microfone</strong>
      {!temReconhecimentoFala() && <span style={{ fontSize: 13, padding: '8px 12px', borderRadius: 10, background: 'var(--warn-100)', color: 'var(--warn)' }}>{MENSAGEM_ERRO['sem-suporte'].titulo} {MENSAGEM_ERRO['sem-suporte'].acao}</span>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 14, fontWeight: 600 }}>Testar microfone</span>
        <div className="bar" style={{ height: 12 }} role="meter" aria-label="Volume do microfone" aria-valuenow={barra} aria-valuemin={0} aria-valuemax={100}>
          <div style={{ width: `${barra}%`, background: barra > 85 ? 'var(--erro)' : 'var(--color-accent)', transition: 'width 60ms linear', height: '100%' }} />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {!medindo && <button className="btn btn-secondary" onClick={medir}><Icon name="activity" size={16} />Ver o volume</button>}
          <select className="input" value={idioma} onChange={e => setIdioma(e.target.value as IdiomaFala)} aria-label="Idioma do teste" style={{ maxWidth: 140 }}>
            <option value="en">Inglês</option><option value="es">Espanhol</option><option value="fr">Francês</option>
          </select>
          <button className="btn btn-primary" onClick={gravar3s} disabled={teste === 'gravando' || !temReconhecimentoFala()}><Icon name="mic" size={16} />{teste === 'gravando' ? 'Gravando 3 s…' : 'Gravar 3 s'}</button>
        </div>
        {teste && <span aria-live="polite" style={{ fontSize: 14 }}>Entendi: <strong>{ouvido ? `“${ouvido}”` : '(nada)'}</strong></span>}
        {dica && <span role="status" style={{ fontSize: 13 }}>{dica}</span>}
        {erro && <span role="alert" style={{ fontSize: 13, color: 'var(--warn)' }}><strong>{MENSAGEM_ERRO[erro].titulo}</strong> {MENSAGEM_ERRO[erro].acao}</span>}
      </div>

      {mics.length > 1 && (
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14 }}>Microfone
          <select className="input" value={mic} onChange={e => { setMic(e.target.value); escolherMicrofone(e.target.value || null); setMedindo(false); }}>
            <option value="">Padrão do sistema</option>
            {mics.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
        </label>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 14 }}>Sensibilidade do microfone <span className="text-muted">(alta capta voz baixa; baixa ignora mais ruído)</span></span>
        <Segmented label="Sensibilidade do microfone" value={prefs.sensMic} onChange={v => mudar({ sensMic: v as SensMic })} options={[{ v: 'baixa', label: 'Baixa' }, { v: 'normal', label: 'Normal' }, { v: 'alta', label: 'Alta' }]} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 14 }}>Rigor do reconhecimento <span className="text-muted">(quanto a fala precisa bater com a frase)</span></span>
        <Segmented label="Rigor do reconhecimento" value={prefs.rigor} onChange={v => mudar({ rigor: v as Rigor })} options={[{ v: 'tolerante', label: 'Tolerante' }, { v: 'normal', label: 'Normal' }, { v: 'rigido', label: 'Rígido' }]} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 14 }}>Nas atividades de fala, prefiro</span>
        <Segmented label="Modo padrão da fala" value={prefs.modo} onChange={v => mudar({ modo: v as 'falar' | 'digitar' })} options={[{ v: 'falar', label: 'Falar' }, { v: 'digitar', label: 'Digitar' }]} />
      </div>

      <details>
        <summary style={{ cursor: 'pointer', fontSize: 14 }}>Não está me ouvindo?</summary>
        <ChecklistMicrofone />
      </details>
      {metricas && metricas.tentativas > 0 && (
        <details>
          <summary style={{ cursor: 'pointer', fontSize: 14 }}>Estatísticas deste aparelho</summary>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13 }}>
            <li>Tentativas: {metricas.tentativas}</li>
            <li>Tempo até começar a ouvir (mediana): {metricas.inicioMedianoMs ?? '—'} ms</li>
            <li>Tempo do fim da fala ao resultado (mediana): {metricas.resultadoMedianoMs ?? '—'} ms</li>
            <li>&quot;Não ouvi&quot;: {metricas.naoOuviPct ?? 0}% · Permissão negada: {metricas.permissaoPct ?? 0}%</li>
            <li>Aceite: inglês {metricas.aceitePct.en ?? '—'}% · espanhol {metricas.aceitePct.es ?? '—'}% · francês {metricas.aceitePct.fr ?? '—'}%</li>
          </ul>
          <button className="btn btn-ghost" style={{ fontSize: 13 }} onClick={() => { zerarMetricas(); setMetricas(resumoMetricas()); }}>Zerar estatísticas</button>
        </details>
      )}
    </div>
  );
}
