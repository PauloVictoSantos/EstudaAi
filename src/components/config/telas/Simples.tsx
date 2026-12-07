'use client';
// Subtelas de /config: Perfil, Estudo, Inglês, Lembretes, Aparência e acessibilidade, App para Android e
// Modo offline. Os campos e o salvar são os mesmos da tela antiga (useConfig().salvar).
import { useEffect, useId, useState } from 'react';
import { ButtonRow, Group, PickerRow, Row, SegmentedRow, SwitchRow, TimeRow } from '@/components/ios';
import { DIAS, FUSOS, useConfig } from '../contexto';
import { Subtela } from '../Subtela';
import { BotaoNotificacoes } from '../Notificacoes';

export function TelaPerfil() {
  const { nome, setNome, salvarNome, salvar } = useConfig();
  const id = useId();
  return (
    <Subtela titulo="Perfil" grupos={[2]}>
      {p => (
        <Group footer="O dia de estudo vira às 03:00 no seu fuso: estudar à 00:30 conta para o dia anterior." rotulo="Perfil">
          <Row rotulo="Nome" htmlFor={id}>
            <input id={id} className="ios-input" value={nome} maxLength={60} placeholder="Como quer ser chamado" autoComplete="name"
              onChange={e => setNome(e.target.value)} onBlur={salvarNome} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} />
          </Row>
          <PickerRow id="fuso" rotulo="Fuso horário" telaAnterior="Perfil" valor={p.fuso} onChange={v => salvar({ fuso: v })}
            opcoes={[...(FUSOS.some(([v]) => v === p.fuso) ? [] : [{ v: p.fuso, label: p.fuso }]), ...FUSOS.map(([v, label]) => ({ v: v as string, label }))]} />
        </Group>
      )}
    </Subtela>
  );
}

export function TelaEstudo() {
  const { salvar } = useConfig();
  return (
    <Subtela titulo="Estudo" grupos={[1, 2, 2]}>
      {p => <>
        <Group header="Meta diária" footer="Constância vale mais que intensidade. Depois de 3× a meta, o XP cai pela metade.">
          <SegmentedRow rotulo="Meta diária" valor={String(p.metaDiaria)} onChange={v => salvar({ metaDiaria: Number(v) })}
            opcoes={[{ v: '50', label: 'Leve 50' }, { v: '150', label: 'Normal 150' }, { v: '250', label: 'Sério 250' }]} />
        </Group>
        <Group footer="O plano corta o excedente, começando pela matéria mais adiantada na semana." rotulo="Tempo por dia">
          <PickerRow id="tempo" rotulo="Tempo por dia" telaAnterior="Estudo" valor={String(p.orcamentoMin)} onChange={v => salvar({ orcamentoMin: Number(v) })}
            opcoes={[20, 30, 40, 55, 70, 90].map(m => ({ v: String(m), label: `${m} minutos` }))} />
        </Group>
        <Group footer="Não quebra nem soma a sequência." rotulo="Folga semanal">
          <PickerRow id="folga" rotulo="Folga semanal" telaAnterior="Estudo" valor={p.folga == null ? 'sem' : String(p.folga)} onChange={v => salvar({ folga: v === 'sem' ? null : Number(v) })}
            opcoes={[{ v: 'sem', label: 'Sem folga' }, ...DIAS.map((d, i) => ({ v: String(i), label: d }))]} />
        </Group>
        <Group footer="Desliga o bloqueio entre lições e módulos, para pular o que você já domina." rotulo="Modo livre">
          <SwitchRow rotulo="Modo livre da trilha" checked={p.livre} onChange={v => salvar({ livre: v })} />
        </Group>
        <Group footer="Faça quantas lições quiser da mesma matéria no mesmo dia: o plano de hoje já mostra a próxima e não corta lições pelo tempo." rotulo="Modo maratona">
          <SwitchRow rotulo="Modo maratona" checked={p.maratona} onChange={v => salvar({ maratona: v })} />
        </Group>
      </>}
    </Subtela>
  );
}

export function TelaIngles() {
  const { salvar } = useConfig();
  return (
    <Subtela titulo="Inglês" grupos={[1, 1]}>
      {p => <>
        <Group header="Nível de inglês" footer="Define os cenários de conversa e o tamanho do texto semanal.">
          <SegmentedRow rotulo="Nível de inglês" valor={p.nivelIngles} onChange={v => salvar({ nivelIngles: v })} opcoes={['A1', 'A2', 'B1', 'B2', 'C1'].map(n => ({ v: n, label: n }))} />
        </Group>
        <Group footer="Palavras novas todos os dias (não só de segunda a quinta)." rotulo="Inglês intenso">
          <SwitchRow rotulo="Inglês intenso" checked={p.inglesIntenso} onChange={v => salvar({ inglesIntenso: v })} />
        </Group>
      </>}
    </Subtela>
  );
}

export function TelaLembretes() {
  const { salvar } = useConfig();
  return (
    <Subtela titulo="Lembretes" grupos={[3]}>
      {p => (
        <Group footer="Se você ainda não estudou, avisamos neste horário. Às 21h vem outro aviso quando o seu fogo está em risco. No dia de folga, nada." rotulo="Lembretes">
          <TimeRow rotulo="Horário do lembrete" valor={p.lembrete} onChange={v => salvar({ lembrete: v })} />
          <BotaoNotificacoes />
        </Group>
      )}
    </Subtela>
  );
}

const PREVIA = 'Constância vale mais que intensidade.';
export function TelaAparencia() {
  const { salvar } = useConfig();
  return (
    <Subtela titulo="Aparência e acessibilidade" grupos={[1, 2]}>
      {p => <>
        <Group header="Tamanho da fonte" rotulo="Tamanho da fonte">
          <SegmentedRow rotulo="Tamanho da fonte" valor={String(p.fonte)} onChange={v => salvar({ fonte: Number(v) })}
            opcoes={[{ v: '100', label: '100%' }, { v: '115', label: '115%' }, { v: '130', label: '130%' }]} />
          {/* a fonte do app já muda com o salvar; a prévia mostra o texto do tamanho escolhido */}
          <div className="ios-row" aria-label="Pré-visualização" style={{ fontSize: `${(17 * p.fonte) / 100}px`, padding: '11px 16px' }}>{PREVIA}</div>
        </Group>
        <Group footer="Comemorações, chama e selos aparecem já no estado final, sem movimento." rotulo="Sons e movimento">
          <SwitchRow rotulo="Sons" checked={p.som} onChange={v => salvar({ som: v })} />
          <SwitchRow rotulo="Reduzir animações" checked={p.reduzirAnimacoes} onChange={v => salvar({ reduzirAnimacoes: v })} />
        </Group>
      </>}
    </Subtela>
  );
}

const APK_URL = process.env.NEXT_PUBLIC_APK_URL || 'https://github.com/PauloVictoSantos/EstudaAi/releases/latest/download/estudaai.apk';
const PASSOS = [
  <>Toque em <strong>Baixar APK</strong> e abra o arquivo quando terminar.</>,
  <>Se aparecer &quot;instalação bloqueada&quot;, toque em <strong>Configurações</strong> e permita <strong>instalar apps desconhecidos</strong> para o navegador.</>,
  <>Toque em <strong>Instalar</strong> e abra o EstudaAI pelo ícone. Entre com a mesma conta.</>,
];
export function TelaAndroid() {
  const [android, setAndroid] = useState<boolean | null>(null), [noApp, setNoApp] = useState(false);
  useEffect(() => {
    setAndroid(/android/i.test(navigator.userAgent));
    setNoApp(document.referrer.startsWith('android-app://') || matchMedia('(display-mode: standalone)').matches);
  }, []);
  return (
    <Subtela titulo="App para Android" semPrefs>
      {() => (
        <Group rotulo="App para Android" footer="O app usa o Chrome do celular por baixo: microfone, voz e modo offline funcionam igual ao site. Atualizações do site chegam sozinhas, sem reinstalar.">
          {noApp ? <Row rotulo="Você já está usando o app." valor="✓" /> : <>
            {android === false && <div className="ios-aviso" role="note">O APK é só para Android. Abra esta página no celular Android para instalar.</div>}
            <ButtonRow href={APK_URL} download>Baixar APK</ButtonRow>
            {PASSOS.map((t, i) => (
              <Row key={i} rotulo={<span style={{ display: 'flex', gap: 12 }}><span aria-hidden style={{ flex: 'none', width: 22, height: 22, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--ios-fill)', fontSize: '0.8125rem', fontWeight: 600 }}>{i + 1}</span><span style={{ fontSize: '0.9375rem' }}><span className="sr-only">Passo {i + 1}: </span>{t}</span></span>} />
            ))}
          </>}
        </Group>
      )}
    </Subtela>
  );
}

export function TelaOffline() {
  return (
    <Subtela titulo="Modo offline" semPrefs>
      {() => (
        <Group rotulo="Modo offline" footer="Baixe as próximas lições de cada matéria para estudar sem internet. O que você fizer offline é enviado sozinho quando a conexão voltar.">
          <ButtonRow href="/offline">Abrir o modo offline</ButtonRow>
        </Group>
      )}
    </Subtela>
  );
}
