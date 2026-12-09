'use client';
// Configurações (seção 6.5.7): perfil, estudo, plano do dia, inglês, lembretes, aparência, voz, uso de IA e app.
// Só a interface usa shadcn/ui (src/components/ui); os campos, a API (/api/config) e o salvar são os de antes.
// Cada mudança salva na hora: toast "Salvo" ou, se falhar, volta ao valor anterior e mostra o erro.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { toast } from 'sonner';
import { AppShell, api, atualizarStatus } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { useUsoIA, atualizarUsoIA } from '@/components/UsoIA';
import { Linha, Opcoes, Secao } from '@/components/config/Linhas';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster } from '@/components/ui/sonner';
import { MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';
// só no navegador: usam permissão de notificação/microfone e o service worker (quebravam a pré-renderização)
const TestarMicrofone = dynamic(() => import('@/components/TestarMicrofone').then(m => m.TestarMicrofone), { ssr: false, loading: () => <Skeleton className="tw:h-96 tw:w-full tw:rounded-xl" /> });
const Notificacoes = dynamic(() => import('@/components/Notificacoes').then(m => m.Notificacoes), { ssr: false, loading: () => <Skeleton className="tw:h-8 tw:w-56" /> });

type M = Materia;
interface Prefs { fuso: string; virada: number; metaDiaria: number; orcamentoMin: number; folga: number | null; nivelIngles: string; ordem: M[]; favorita: M; lembrete: string; som: boolean; reduzirAnimacoes: boolean; fonte: number; livre: boolean; inglesIntenso: boolean; maratona: boolean }
const NOME = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].nome])) as Record<M, string>;
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const FUSOS = [
  ['America/Noronha', 'Fernando de Noronha (UTC−2)'], ['America/Sao_Paulo', 'Brasília (UTC−3)'], ['America/Bahia', 'Bahia (UTC−3)'],
  ['America/Fortaleza', 'Fortaleza (UTC−3)'], ['America/Recife', 'Recife (UTC−3)'], ['America/Belem', 'Belém (UTC−3)'],
  ['America/Manaus', 'Manaus (UTC−4)'], ['America/Cuiaba', 'Cuiabá (UTC−4)'], ['America/Porto_Velho', 'Porto Velho (UTC−4)'],
  ['America/Boa_Vista', 'Boa Vista (UTC−4)'], ['America/Rio_Branco', 'Rio Branco (UTC−5)'], ['Europe/Lisbon', 'Lisboa'],
] as const;
const ATALHOS = [
  { href: '/progresso', label: 'Progresso', icon: 'chart-line', desc: 'Seu histórico e evolução' },
  { href: '/offline', label: 'Downloads', icon: 'download', desc: 'Lições para estudar offline' },
  { href: '/perfil?aba=conquistas', label: 'Conquistas', icon: 'award', desc: 'Medalhas e marcos' },
  { href: '/perfil?aba=loja', label: 'Loja', icon: 'store', desc: 'Molduras e itens' },
];
const SECOES = [
  { id: 'perfil', label: 'Perfil', icon: 'user' }, { id: 'estudo', label: 'Estudo', icon: 'target' },
  { id: 'plano', label: 'Plano do dia', icon: 'list-checks' }, { id: 'ingles', label: 'Inglês', icon: 'languages' },
  { id: 'lembretes', label: 'Lembretes', icon: 'clock' }, { id: 'aparencia', label: 'Aparência e acessibilidade', icon: 'eye' },
  { id: 'voz', label: 'Voz e microfone', icon: 'mic' }, { id: 'ia', label: 'Uso de IA', icon: 'sparkles' },
  { id: 'app', label: 'Aplicativo', icon: 'download' },
] as const;
type IdSecao = (typeof SECOES)[number]['id'];
/** Links antigos (#microfone) abrem a seção certa. */
const DO_HASH: Record<string, IdSecao> = { microfone: 'voz', notificacoes: 'lembretes', ia: 'ia', app: 'app', offline: 'app' };

export default function ConfigPage() {
  const [p, setP] = useState<Prefs | null>(null), [nome, setNome] = useState('');
  const nomeSalvo = useRef('');
  const [secao, setSecao] = useState<IdSecao>('perfil');
  const [vertical, setVertical] = useState(true);
  useEffect(() => { api<{ prefs: Prefs; nome: string }>('/api/config').then(d => { setP(d.prefs); setNome(d.nome); nomeSalvo.current = d.nome; }); }, []);
  useEffect(() => {
    const h = location.hash.slice(1);
    if (h && (DO_HASH[h] || SECOES.some(s => s.id === h))) setSecao(DO_HASH[h] ?? (h as IdSecao));
    const mq = matchMedia('(min-width: 768px)'), f = () => setVertical(mq.matches);
    f(); mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  const salvar = async (parcial: Partial<Prefs>, n?: string) => {
    if (!p) return;
    const antes = p, nomeAntes = nomeSalvo.current;
    setP({ ...p, ...parcial });
    try {
      await api('/api/config', { method: 'PUT', json: { prefs: parcial, ...(n != null ? { nome: n } : {}) } });
      if (n != null) nomeSalvo.current = n;
      toast.success('Salvo'); atualizarStatus();
    } catch (e) {
      setP(antes); if (n != null) setNome(nomeAntes);
      toast.error('Não foi possível salvar', { description: (e as Error).message });
    }
  };
  const mover = (i: number, d: -1 | 1) => { if (!p) return; const o = [...p.ordem]; [o[i], o[i + d]] = [o[i + d], o[i]]; salvar({ ordem: o }); };
  const tirar = (m: M) => { if (p && p.ordem.length > 1) salvar({ ordem: p.ordem.filter(x => x !== m) }); };
  const por = (m: M) => { if (p && !p.ordem.includes(m)) salvar({ ordem: [...p.ordem, m] }); };

  return (
    <AppShell>
      <main className="page" style={{ maxWidth: 1040, width: '100%' }}>
        <h1 style={{ margin: '0 0 12px', fontSize: 28 }}>Configurações</h1>
        <nav aria-label="Atalhos" className="tw:mb-6 tw:grid tw:grid-cols-2 tw:gap-2 tw:lg:grid-cols-4">
          {ATALHOS.map(a => (
            <Link key={a.href} href={a.href} className="tw:flex tw:items-center tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:px-3 tw:py-3 tw:text-foreground tw:no-underline tw:transition-colors tw:hover:bg-accent tw:focus-visible:outline-2 tw:focus-visible:outline-ring">
              <Icon name={a.icon} size={20} style={{ color: 'var(--color-accent)' }} />
              <span className="tw:min-w-0 tw:flex-1"><strong className="tw:block tw:text-sm">{a.label}</strong><span className="tw:hidden tw:text-xs tw:text-muted-foreground tw:sm:block">{a.desc}</span></span>
            </Link>
          ))}
        </nav>

        <Tabs value={secao} onValueChange={v => { setSecao(v as IdSecao); history.replaceState(null, '', `#${v}`); }} orientation={vertical ? 'vertical' : 'horizontal'}
          className="tw:gap-6 tw:md:flex-row tw:md:items-start">
          <TabsList aria-label="Seções das configurações"
            className="tw:w-full tw:max-w-full tw:justify-start tw:overflow-x-auto tw:md:sticky tw:md:top-4 tw:md:w-60 tw:md:shrink-0 tw:md:overflow-visible tw:md:p-1.5">
            {SECOES.map(s => (
              <TabsTrigger key={s.id} value={s.id} className="tw:flex-none tw:gap-2 tw:px-3 tw:py-1.5 tw:md:w-full tw:md:justify-start tw:md:py-2">
                <Icon name={s.icon} size={16} />{s.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="tw:w-full tw:min-w-0 tw:max-w-[720px]">
            {!p ? <Carregando /> : <>
              <TabsContent value="perfil">
                <Secao titulo="Perfil" descricao="Como você aparece no app e o seu fuso horário.">
                  <Linha titulo="Seu nome" htmlFor="cfg-nome">
                    <Input id="cfg-nome" value={nome} onChange={e => setNome(e.target.value)} onBlur={() => { if (nome !== nomeSalvo.current) salvar({}, nome); }}
                      maxLength={60} placeholder="Como quer ser chamado" className="tw:w-full tw:sm:w-64" />
                  </Linha>
                  <Linha titulo="Fuso horário" htmlFor="cfg-fuso" descricao="O dia de estudo vira às 03:00 no seu fuso: estudar à 00:30 conta para o dia anterior.">
                    <Select value={p.fuso} onValueChange={v => salvar({ fuso: v })}>
                      <SelectTrigger id="cfg-fuso" className="tw:w-full tw:sm:w-64"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {!FUSOS.some(([v]) => v === p.fuso) && <SelectItem value={p.fuso}>{p.fuso}</SelectItem>}
                        {FUSOS.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Linha>
                </Secao>
              </TabsContent>

              <TabsContent value="estudo">
                <Secao titulo="Estudo" descricao="Quanto e quando você estuda.">
                  <Linha titulo="Meta diária" descricao="Constância vale mais que intensidade. Depois de 3× a meta, o XP cai pela metade.">
                    <Opcoes rotulo="Meta diária" valor={String(p.metaDiaria)} onChange={v => salvar({ metaDiaria: Number(v) })}
                      opcoes={[{ v: '50', label: 'Leve · 50' }, { v: '150', label: 'Normal · 150' }, { v: '250', label: 'Sério · 250' }]} />
                  </Linha>
                  <Linha titulo="Tempo por dia" htmlFor="cfg-tempo" descricao="O plano corta o excedente, começando pela matéria mais adiantada na semana.">
                    <Select value={String(p.orcamentoMin)} onValueChange={v => salvar({ orcamentoMin: Number(v) })}>
                      <SelectTrigger id="cfg-tempo" className="tw:w-full tw:sm:w-48"><SelectValue /></SelectTrigger>
                      <SelectContent>{[20, 30, 40, 55, 70, 90].map(m => <SelectItem key={m} value={String(m)}>{m} minutos</SelectItem>)}</SelectContent>
                    </Select>
                  </Linha>
                  <Linha titulo="Folga semanal" htmlFor="cfg-folga" descricao="Não quebra nem soma a sequência.">
                    <Select value={p.folga == null ? 'sem' : String(p.folga)} onValueChange={v => salvar({ folga: v === 'sem' ? null : Number(v) })}>
                      <SelectTrigger id="cfg-folga" className="tw:w-full tw:sm:w-48"><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="sem">Sem folga</SelectItem>{DIAS.map((d, i) => <SelectItem key={i} value={String(i)}>{d}</SelectItem>)}</SelectContent>
                    </Select>
                  </Linha>
                  <Linha titulo="Modo livre da trilha" htmlFor="cfg-livre" descricao="Desliga o bloqueio entre lições e módulos, para pular o que você já domina.">
                    <Switch id="cfg-livre" checked={p.livre} onCheckedChange={v => salvar({ livre: v })} />
                  </Linha>
                  <Linha titulo="Modo maratona" htmlFor="cfg-maratona" descricao="Faça quantas lições quiser da mesma matéria no mesmo dia: o plano de hoje já mostra a próxima e não corta lições pelo tempo.">
                    <Switch id="cfg-maratona" checked={p.maratona} onCheckedChange={v => salvar({ maratona: v })} />
                  </Linha>
                </Secao>
              </TabsContent>

              <TabsContent value="plano">
                <Secao titulo="Plano do dia" descricao="Quais matérias entram no plano do dia e em que ordem. As outras continuam na trilha.">
                  <Linha titulo="Matérias do plano" id="cfg-ordem" empilhar>
                    <ol aria-labelledby="cfg-ordem" className="tw:flex tw:list-none tw:flex-col tw:gap-1 tw:p-0">
                      {p.ordem.map((m, i) => (
                        <li key={m} className="tw:flex tw:items-center tw:gap-2 tw:rounded-lg tw:border tw:border-border tw:px-3 tw:py-1.5">
                          <span aria-hidden className="tw:size-2.5 tw:shrink-0 tw:rounded-full" style={{ background: `var(--${m})` }} />
                          <span className="tw:flex-1 tw:text-sm">{i + 1}. {NOME[m]}</span>
                          <Button variant="ghost" size="icon" disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Subir ${NOME[m]}`}><Icon name="arrow-up" size={16} /></Button>
                          <Button variant="ghost" size="icon" disabled={i === p.ordem.length - 1} onClick={() => mover(i, 1)} aria-label={`Descer ${NOME[m]}`}><Icon name="arrow-down" size={16} /></Button>
                          <Button variant="ghost" size="icon" disabled={p.ordem.length === 1} onClick={() => tirar(m)} aria-label={`Tirar ${NOME[m]} do plano`}><Icon name="x" size={16} /></Button>
                        </li>
                      ))}
                    </ol>
                    {p.ordem.length < MATERIA_IDS.length && (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="tw:self-start"><Icon name="plus" size={16} />Adicionar matéria</Button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="tw:w-60 tw:p-1">
                          <div role="group" aria-label="Matérias fora do plano" className="tw:flex tw:flex-col">
                            {MATERIA_IDS.filter(m => !p.ordem.includes(m)).map(m => (
                              <Button key={m} variant="ghost" className="tw:justify-start" onClick={() => por(m)}>
                                <span aria-hidden className="tw:size-2.5 tw:rounded-full" style={{ background: `var(--${m})` }} />+ {NOME[m]}
                              </Button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                    )}
                  </Linha>
                  <Linha titulo="Matéria favorita" htmlFor="cfg-favorita" descricao={'Usada no modo "dia ruim": 1 lição de 10 min.'}>
                    <Select value={p.favorita} onValueChange={v => salvar({ favorita: v as M })}>
                      <SelectTrigger id="cfg-favorita" className="tw:w-full tw:sm:w-48"><SelectValue /></SelectTrigger>
                      <SelectContent>{(Object.keys(NOME) as M[]).map(m => <SelectItem key={m} value={m}>{NOME[m]}</SelectItem>)}</SelectContent>
                    </Select>
                  </Linha>
                </Secao>
              </TabsContent>

              <TabsContent value="ingles">
                <Secao titulo="Inglês" descricao="Nível e ritmo do vocabulário.">
                  <Linha titulo="Nível de inglês" descricao="Define os cenários de conversa e o tamanho do texto semanal.">
                    <Opcoes rotulo="Nível de inglês" valor={p.nivelIngles} onChange={v => salvar({ nivelIngles: v })} opcoes={['A1', 'A2', 'B1', 'B2', 'C1'].map(n => ({ v: n, label: n }))} />
                  </Linha>
                  <Linha titulo="Inglês intenso" htmlFor="cfg-intenso" descricao="Palavras novas todos os dias (não só de segunda a quinta).">
                    <Switch id="cfg-intenso" checked={p.inglesIntenso} onCheckedChange={v => salvar({ inglesIntenso: v })} />
                  </Linha>
                </Secao>
              </TabsContent>

              <TabsContent value="lembretes">
                <Secao titulo="Lembretes" descricao="Avisos para não perder o dia de estudo.">
                  <Linha titulo="Horário do lembrete" htmlFor="cfg-lembrete" descricao="Se você ainda não estudou, avisamos neste horário.">
                    <Input id="cfg-lembrete" type="time" value={p.lembrete} onChange={e => { if (e.target.value) salvar({ lembrete: e.target.value }); }} className="tw:w-36" />
                  </Linha>
                  <Linha titulo="Notificações" descricao="Valem só para este aparelho." empilhar>
                    <Notificacoes />
                  </Linha>
                  <Alert>
                    <Icon name="info" size={16} />
                    <AlertTitle>Como funcionam os avisos</AlertTitle>
                    <AlertDescription>Às 21h vem outro aviso quando o seu fogo está em risco. No dia de folga, nada.</AlertDescription>
                  </Alert>
                </Secao>
              </TabsContent>

              <TabsContent value="aparencia">
                <Secao titulo="Aparência e acessibilidade" descricao="Leitura, sons e movimento.">
                  <Linha titulo="Tamanho da fonte">
                    <Opcoes rotulo="Tamanho da fonte" valor={String(p.fonte)} onChange={v => salvar({ fonte: Number(v) })} opcoes={[{ v: '100', label: '100%' }, { v: '115', label: '115%' }, { v: '130', label: '130%' }]} />
                  </Linha>
                  <Linha titulo="Sons" htmlFor="cfg-som"><Switch id="cfg-som" checked={p.som} onCheckedChange={v => salvar({ som: v })} /></Linha>
                  <Linha titulo="Reduzir animações" htmlFor="cfg-anim" descricao="Comemorações, chama e selos aparecem já no estado final, sem movimento.">
                    <Switch id="cfg-anim" checked={p.reduzirAnimacoes} onCheckedChange={v => salvar({ reduzirAnimacoes: v })} />
                  </Linha>
                </Secao>
              </TabsContent>

              <TabsContent value="voz"><TestarMicrofone /></TabsContent>

              <TabsContent value="ia"><UsoDeIA /></TabsContent>

              <TabsContent value="app"><Aplicativo /></TabsContent>
            </>}
          </div>
        </Tabs>
      </main>
      <Toaster position="bottom-center" />
    </AppShell>
  );
}

function Carregando() {
  return (
    <div className="tw:flex tw:flex-col tw:gap-4 tw:rounded-xl tw:border tw:border-border tw:p-6" aria-busy="true" aria-label="Carregando configurações">
      <Skeleton className="tw:h-6 tw:w-40" /><Skeleton className="tw:h-4 tw:w-72" />
      {[0, 1, 2].map(i => <div key={i} className="tw:flex tw:items-center tw:justify-between tw:gap-4"><Skeleton className="tw:h-10 tw:flex-1" /><Skeleton className="tw:h-9 tw:w-32" /></div>)}
    </div>
  );
}

const MOTIVO: Record<string, string> = {
  sem_ia: 'A IA não está configurada neste servidor.',
  global: 'A IA do app atingiu o limite de hoje. Volta amanhã.',
  teto: 'Você atingiu o limite diário de IA. Volta amanhã.',
};

/** Uso de IA do dia: cada recurso com contador e barra (os mesmos dados do PainelUsoIA). */
function UsoDeIA() {
  const u = useUsoIA();
  return (
    <Secao titulo="Uso de IA" descricao="Quanto você já usou hoje dos recursos com IA (Gemini). Os contadores zeram à meia-noite; sem IA, o app continua corrigindo pelo próprio corretor.">
      {!u ? <Skeleton className="tw:h-24 tw:w-full" /> : [
        !u.disponivel && <Alert key="indisp" variant="destructive"><AlertDescription>{MOTIVO[u.motivo ?? '']}</AlertDescription></Alert>,
        ...u.recursos.map(r => {
          const pct = Math.min(100, Math.round((r.usados / Math.max(1, r.limite)) * 100));
          return (
            <Linha key={r.id} titulo={r.nome} empilhar descricao={pct >= 100 ? 'Volta amanhã.' : undefined}>
              <div className="tw:flex tw:items-center tw:gap-3">
                <Progress value={pct} aria-label={`${r.nome}: ${r.usados} de ${r.limite}`} className="tw:flex-1" />
                <span className="tnum tw:text-sm tw:text-muted-foreground">{r.usados}/{r.limite}</span>
                {pct >= 100 && <Badge variant="destructive">Limite atingido</Badge>}
              </div>
            </Linha>
          );
        }),
        <Linha key="total" titulo="Uso total de IA hoje" empilhar>
          <div className="tw:flex tw:items-center tw:gap-3">
            <Progress value={Math.min(100, Math.round(u.gastoPct * 100))} aria-label="Uso total de IA hoje" className="tw:flex-1" />
            <span className="tnum tw:text-sm tw:text-muted-foreground">{Math.round(u.gastoPct * 100)}%</span>
            <Button variant="ghost" size="sm" onClick={() => atualizarUsoIA()}><Icon name="refresh-cw" size={14} />Atualizar</Button>
          </div>
        </Linha>,
      ]}
    </Secao>
  );
}

const APK_URL = process.env.NEXT_PUBLIC_APK_URL || 'https://github.com/PauloVictoSantos/EstudaAi/releases/latest/download/estudaai.apk';

/** Download do app Android (APK, fora da Play Store) e atalho para o modo offline. */
function Aplicativo() {
  const [android, setAndroid] = useState<boolean | null>(null), [noApp, setNoApp] = useState(false);
  useEffect(() => {
    setAndroid(/android/i.test(navigator.userAgent));
    // dentro do app instalado (TWA) o site abre como "standalone" vindo de android-app://
    setNoApp(document.referrer.startsWith('android-app://') || matchMedia('(display-mode: standalone)').matches);
  }, []);
  return (
    <div className="tw:flex tw:flex-col tw:gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="tw:flex tw:items-center tw:gap-2 tw:text-lg"><Icon name="download" size={20} style={{ color: 'var(--ok-forte)' }} />App para Android</CardTitle>
          <CardDescription>Instale o EstudaAI como app no celular Android, sem a Play Store (arquivo APK). Ele abre em tela cheia, com ícone próprio, e funciona offline.</CardDescription>
        </CardHeader>
        <CardContent className="tw:flex tw:flex-col tw:gap-4">
          {noApp ? <p>Você já está usando o app. ✓</p> : <>
            {android === false && (
              <Alert><Icon name="circle-alert" size={16} /><AlertTitle>O APK é só para Android</AlertTitle><AlertDescription>Abra esta página no celular Android para instalar.</AlertDescription></Alert>
            )}
            <Button asChild className="tw:self-start"><a href={APK_URL} download><Icon name="download" size={16} />Baixar APK</a></Button>
            <ol className="tw:flex tw:list-decimal tw:flex-col tw:gap-1 tw:pl-5 tw:text-sm">
              <li>Toque em <strong>Baixar APK</strong> e abra o arquivo quando terminar.</li>
              <li>Se aparecer &quot;instalação bloqueada&quot;, toque em <strong>Configurações</strong> e permita <strong>instalar apps desconhecidos</strong> para o navegador.</li>
              <li>Toque em <strong>Instalar</strong> e abra o EstudaAI pelo ícone. Entre com a mesma conta.</li>
            </ol>
            <p className="tw:text-xs tw:text-muted-foreground">O app usa o Chrome do celular por baixo: microfone, voz e modo offline funcionam igual ao site. Atualizações do site chegam sozinhas, sem reinstalar.</p>
          </>}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="tw:flex tw:items-center tw:gap-2 tw:text-lg"><Icon name="cloud-off" size={20} style={{ color: 'var(--ice)' }} />Modo offline</CardTitle>
          <CardDescription>Baixe as próximas lições de cada matéria para estudar sem internet. O que você fizer offline é enviado sozinho quando a conexão voltar.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline"><Link href="/offline"><Icon name="cloud-off" size={16} />Abrir o modo offline</Link></Button>
        </CardContent>
      </Card>
    </div>
  );
}
