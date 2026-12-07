'use client';
// Configurações → Fala e microfone: medidor ao vivo, teste de 3 s que repete o que entendeu, escolha do microfone,
// sensibilidade, rigor da comparação, modo padrão (falar ou digitar) e as métricas guardadas no aparelho.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Linha, Opcoes, Secao } from '@/components/config/Linhas';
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
    <Secao titulo="Voz e microfone" descricao="Teste o microfone e ajuste como as atividades de fala ouvem você.">
      <Linha titulo="Testar microfone" descricao="Veja o volume ao vivo e grave 3 segundos: o app repete o que entendeu." empilhar id="microfone">
        {!temReconhecimentoFala() && (
          <Alert><Icon name="circle-alert" size={16} /><AlertTitle>{MENSAGEM_ERRO['sem-suporte'].titulo}</AlertTitle><AlertDescription>{MENSAGEM_ERRO['sem-suporte'].acao}</AlertDescription></Alert>
        )}
        <Progress value={barra} aria-label="Volume do microfone" className={barra > 85 ? 'tw:[&>div]:bg-destructive' : undefined} />
        <div className="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
          {!medindo && <Button variant="outline" onClick={medir}><Icon name="activity" size={16} />Ver o volume</Button>}
          <Select value={idioma} onValueChange={v => setIdioma(v as IdiomaFala)}>
            <SelectTrigger className="tw:w-36" aria-label="Idioma do teste"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="en">Inglês</SelectItem><SelectItem value="es">Espanhol</SelectItem><SelectItem value="fr">Francês</SelectItem></SelectContent>
          </Select>
          <Button onClick={gravar3s} disabled={teste === 'gravando' || !temReconhecimentoFala()}><Icon name="mic" size={16} />{teste === 'gravando' ? 'Gravando 3 s…' : 'Gravar 3 s'}</Button>
        </div>
        {teste && <p aria-live="polite" className="tw:text-sm">Entendi: <strong>{ouvido ? `“${ouvido}”` : '(nada)'}</strong></p>}
        {dica && <p role="status" className="tw:text-sm tw:text-muted-foreground">{dica}</p>}
        {erro && <Alert variant="destructive"><AlertTitle>{MENSAGEM_ERRO[erro].titulo}</AlertTitle><AlertDescription>{MENSAGEM_ERRO[erro].acao}</AlertDescription></Alert>}
      </Linha>
      {mics.length > 1 && (
        <Linha titulo="Microfone" htmlFor="mic-escolha">
          <Select value={mic || 'padrao'} onValueChange={v => { const id = v === 'padrao' ? '' : v; setMic(id); escolherMicrofone(id || null); setMedindo(false); }}>
            <SelectTrigger id="mic-escolha" className="tw:w-full tw:sm:w-64"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="padrao">Padrão do sistema</SelectItem>
              {mics.filter(m => m.id).map(m => <SelectItem key={m.id} value={m.id}>{m.nome}</SelectItem>)}
            </SelectContent>
          </Select>
        </Linha>
      )}
      <Linha titulo="Sensibilidade do microfone" descricao="Alta capta voz baixa; baixa ignora mais ruído.">
        <Opcoes rotulo="Sensibilidade do microfone" valor={prefs.sensMic} onChange={v => mudar({ sensMic: v as SensMic })} opcoes={[{ v: 'baixa', label: 'Baixa' }, { v: 'normal', label: 'Normal' }, { v: 'alta', label: 'Alta' }]} />
      </Linha>
      <Linha titulo="Rigor do reconhecimento" descricao="Quanto a sua fala precisa bater com a frase.">
        <Opcoes rotulo="Rigor do reconhecimento" valor={prefs.rigor} onChange={v => mudar({ rigor: v as Rigor })} opcoes={[{ v: 'tolerante', label: 'Tolerante' }, { v: 'normal', label: 'Normal' }, { v: 'rigido', label: 'Rígido' }]} />
      </Linha>
      <Linha titulo="Nas atividades de fala, prefiro">
        <Opcoes rotulo="Modo padrão da fala" valor={prefs.modo} onChange={v => mudar({ modo: v as 'falar' | 'digitar' })} opcoes={[{ v: 'falar', label: 'Falar' }, { v: 'digitar', label: 'Digitar' }]} />
      </Linha>
      <Accordion type="multiple" className="tw:w-full">
        <AccordionItem value="ajuda">
          <AccordionTrigger>Não está me ouvindo?</AccordionTrigger>
          <AccordionContent><ChecklistMicrofone /></AccordionContent>
        </AccordionItem>
        {metricas && metricas.tentativas > 0 && (
          <AccordionItem value="estatisticas">
            <AccordionTrigger>Estatísticas deste aparelho</AccordionTrigger>
            <AccordionContent>
              <ul className="tw:list-disc tw:pl-5 tw:text-sm tw:flex tw:flex-col tw:gap-1">
                <li>Tentativas: {metricas.tentativas}</li>
                <li>Tempo até começar a ouvir (mediana): {metricas.inicioMedianoMs ?? '—'} ms</li>
                <li>Tempo do fim da fala ao resultado (mediana): {metricas.resultadoMedianoMs ?? '—'} ms</li>
                <li>&quot;Não ouvi&quot;: {metricas.naoOuviPct ?? 0}% · Permissão negada: {metricas.permissaoPct ?? 0}%</li>
                <li>Aceite: inglês {metricas.aceitePct.en ?? '—'}% · espanhol {metricas.aceitePct.es ?? '—'}% · francês {metricas.aceitePct.fr ?? '—'}%</li>
              </ul>
              <Button variant="ghost" size="sm" className="tw:mt-2" onClick={() => { zerarMetricas(); setMetricas(resumoMetricas()); }}>Zerar estatísticas</Button>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
    </Secao>
  );
}
