'use client';
// Voz e microfone em linhas iOS. Mesma lógica do antigo TestarMicrofone: medidor ao vivo, teste de 3 s que repete
// o que entendeu, escolha do microfone, sensibilidade, rigor, modo padrão, ajuda e estatísticas do aparelho.
import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Loader2 } from 'lucide-react';
import { BarraFina, ButtonRow, Group, PickerRow, Row, SegmentedRow } from '@/components/ios';
import { speechConfig, type IdiomaFala, type Rigor, type SensMic } from '@/lib/speech/config';
import { escutar, temReconhecimentoFala } from '@/lib/speech/escuta';
import { abrirMicrofone, codigoDoErroMidia, escolherMicrofone, listarMicrofones, liberarMicrofone, MENSAGEM_ERRO, microfoneEscolhido, nivelMicrofone, type CodigoErroFala } from '@/lib/speech/microfone';
import { resumoMetricas, zerarMetricas } from '@/lib/speech/metricas';
import { lerPrefsFala, salvarPrefsFala, type PrefsFala } from '@/lib/speech/prefs';
import { ChecklistMicrofone } from '@/components/trilha/Falar';
import { Subtela } from '../Subtela';

/** Linha expansível (accordion nativo, acessível por teclado). */
function Expansivel({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <details className="ios-detalhe">
      <summary className="ios-row" style={{ cursor: 'pointer', listStyle: 'none' }}>
        <span className="ios-row-texto">{titulo}</span><ChevronRight className="ios-chevron ios-detalhe-seta" size={20} strokeWidth={2.4} aria-hidden />
      </summary>
      <div style={{ padding: '4px 16px 14px', fontSize: '0.9375rem' }}>{children}</div>
    </details>
  );
}

export function TelaVoz() {
  const [prefs, setPrefs] = useState<PrefsFala | null>(null);
  const [mics, setMics] = useState<{ id: string; nome: string }[]>([]), [mic, setMic] = useState('');
  const [nivel, setNivel] = useState(0), [medindo, setMedindo] = useState(false);
  const [idioma, setIdioma] = useState<IdiomaFala>('en');
  const [teste, setTeste] = useState<'' | 'gravando' | 'pronto'>(''), [ouvido, setOuvido] = useState(''), [dica, setDica] = useState('');
  const [erro, setErro] = useState<CodigoErroFala | null>(null), [metricas, setMetricas] = useState<ReturnType<typeof resumoMetricas> | null>(null);
  const [suporte, setSuporte] = useState(true);
  const raf = useRef(0), pico = useRef(0);

  useEffect(() => {
    setPrefs(lerPrefsFala()); setMic(microfoneEscolhido() ?? ''); setMetricas(resumoMetricas()); setSuporte(temReconhecimentoFala());
    listarMicrofones().then(setMics);
    return () => { cancelAnimationFrame(raf.current); liberarMicrofone(); };
  }, []);
  const mudar = (p: Partial<PrefsFala>) => { salvarPrefsFala(p); setPrefs(lerPrefsFala()); };

  const medir = async () => {
    setErro(null);
    try { await abrirMicrofone(); } catch (e) { setErro(codigoDoErroMidia(e)); return; }
    setMics(await listarMicrofones());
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

  const barra = Math.min(100, Math.round(nivel * 400));
  return (
    <Subtela titulo="Voz e microfone" grupos={[4, 1, 1, 1]} semPrefs>
      {() => !prefs ? null : <>
        <Group header="Testar microfone" rotulo="Testar microfone"
          footer={!suporte ? `${MENSAGEM_ERRO['sem-suporte'].titulo}. ${MENSAGEM_ERRO['sem-suporte'].acao}` : 'Veja o volume ao vivo e grave 3 segundos: o app repete o que entendeu.'}>
          <div className="ios-row ios-row-empilhada">
            <span className="ios-row-texto" style={{ display: 'flex', justifyContent: 'space-between' }}><span>Volume</span>{barra > 85 && <span style={{ color: 'var(--ios-red)' }}>Alto demais</span>}</span>
            <BarraFina pct={barra} rotulo="Volume do microfone" />
          </div>
          {!medindo && <ButtonRow onClick={medir}>Ver o volume</ButtonRow>}
          <PickerRow id="idioma-teste" rotulo="Idioma do teste" telaAnterior="Voz e microfone" valor={idioma} onChange={v => setIdioma(v as IdiomaFala)}
            opcoes={[{ v: 'en', label: 'Inglês' }, { v: 'es', label: 'Espanhol' }, { v: 'fr', label: 'Francês' }]} />
          <ButtonRow onClick={gravar3s} disabled={teste === 'gravando' || !suporte}>
            {teste === 'gravando' ? <><Loader2 size={18} className="ios-gira" aria-hidden />&nbsp;Gravando 3 s…</> : 'Gravar 3 s'}
          </ButtonRow>
          {teste && <Row rotulo="Entendi" valor={<span aria-live="polite" style={{ color: 'var(--ios-text)' }}>{ouvido ? `“${ouvido}”` : '(nada)'}</span>} />}
          {dica && <div className="ios-row" role="status" style={{ fontSize: '0.9375rem', padding: '11px 16px', color: 'var(--ios-text-2)' }}>{dica}</div>}
          {erro && <div className="ios-row" role="alert" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '11px 16px', fontSize: '0.9375rem' }}><strong style={{ color: 'var(--ios-red)' }}>{MENSAGEM_ERRO[erro].titulo}</strong><span>{MENSAGEM_ERRO[erro].acao}</span></div>}
        </Group>
        {mics.length > 1 && (
          <Group rotulo="Microfone">
            <PickerRow id="microfone" rotulo="Microfone" telaAnterior="Voz e microfone" valor={mic || 'padrao'}
              onChange={v => { const id = v === 'padrao' ? '' : v; setMic(id); escolherMicrofone(id || null); setMedindo(false); }}
              opcoes={[{ v: 'padrao', label: 'Padrão do sistema' }, ...mics.filter(m => m.id).map(m => ({ v: m.id, label: m.nome }))]} />
          </Group>
        )}
        <Group footer="Alta capta voz baixa; baixa ignora mais ruído." rotulo="Sensibilidade">
          <SegmentedRow rotulo="Sensibilidade do microfone" valor={prefs.sensMic} onChange={v => mudar({ sensMic: v as SensMic })} opcoes={[{ v: 'baixa', label: 'Baixa' }, { v: 'normal', label: 'Normal' }, { v: 'alta', label: 'Alta' }]} />
        </Group>
        <Group footer="Quanto a fala precisa bater com a frase." rotulo="Rigor">
          <SegmentedRow rotulo="Rigor do reconhecimento" valor={prefs.rigor} onChange={v => mudar({ rigor: v as Rigor })} opcoes={[{ v: 'tolerante', label: 'Tolerante' }, { v: 'normal', label: 'Normal' }, { v: 'rigido', label: 'Rígido' }]} />
        </Group>
        <Group rotulo="Modo padrão da fala">
          <SegmentedRow rotulo="Nas atividades de fala, prefiro" valor={prefs.modo} onChange={v => mudar({ modo: v as 'falar' | 'digitar' })} opcoes={[{ v: 'falar', label: 'Falar' }, { v: 'digitar', label: 'Digitar' }]} />
        </Group>
        <Group rotulo="Ajuda">
          <Expansivel titulo="Não está me ouvindo?"><ChecklistMicrofone /></Expansivel>
          {metricas && metricas.tentativas > 0 && (
            <Expansivel titulo="Estatísticas deste aparelho">
              <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 4, color: 'var(--ios-text-2)' }}>
                <li>Tentativas: {metricas.tentativas}</li>
                <li>Tempo até começar a ouvir (mediana): {metricas.inicioMedianoMs ?? '—'} ms</li>
                <li>Tempo do fim da fala ao resultado (mediana): {metricas.resultadoMedianoMs ?? '—'} ms</li>
                <li>&quot;Não ouvi&quot;: {metricas.naoOuviPct ?? 0}% · Permissão negada: {metricas.permissaoPct ?? 0}%</li>
                <li>Aceite: inglês {metricas.aceitePct.en ?? '—'}% · espanhol {metricas.aceitePct.es ?? '—'}% · francês {metricas.aceitePct.fr ?? '—'}%</li>
              </ul>
              <button type="button" className="ios-bar-acao" style={{ paddingLeft: 0, color: 'var(--ios-red)' }} onClick={() => { zerarMetricas(); setMetricas(resumoMetricas()); }}>Zerar estatísticas</button>
            </Expansivel>
          )}
        </Group>
      </>}
    </Subtela>
  );
}
