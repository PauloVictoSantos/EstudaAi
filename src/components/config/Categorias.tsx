'use client';
// Lista de categorias das Configurações (tela principal no celular e barra lateral no desktop): cartão de perfil,
// grupos com ícones coloridos e valores reais à direita, e a busca que filtra as linhas de todas as seções.
import { useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ALargeSmall, Award, Bell, BookOpen, CalendarDays, ChartLine, CircleX, CloudOff, Download, Globe, Mic, Search, Sparkles, Store, type LucideIcon } from 'lucide-react';
import { useStatus } from '@/components/AppShell';
import { Group, Row } from '@/components/ios';
import { RowSkeleton } from '@/components/skeletons';
import { NOME_META, useConfig, type Prefs } from './contexto';

export interface Categoria {
  id: string; rotulo: string; icone: LucideIcon; cor: string; href: string;
  valor?: (p: Prefs, notif: boolean | null) => string;
  /** nomes das linhas da subtela (a busca encontra a categoria por eles) */
  termos: string[];
}
const AZUL = '#007AFF', VERMELHO = '#FF3B30', VERDE_AGUA = '#30B0C7', VERDE = '#34C759', CINZA = '#8E8E93', ROXO = '#AF52DE', LARANJA = '#FF9500', AMARELO = '#FFCC00';

export const GRUPOS: Categoria[][] = [
  [
    { id: 'estudo', rotulo: 'Estudo', icone: BookOpen, cor: AZUL, href: '/config/estudo', valor: p => `${NOME_META[p.metaDiaria] ?? 'Meta'} · ${p.metaDiaria}`,
      termos: ['Meta diária', 'Tempo por dia', 'Folga semanal', 'Modo livre da trilha', 'Modo maratona'] },
    { id: 'plano', rotulo: 'Plano do dia', icone: CalendarDays, cor: VERMELHO, href: '/config/plano', valor: p => `${p.ordem.length} ${p.ordem.length === 1 ? 'matéria' : 'matérias'}`,
      termos: ['Matérias do plano', 'Adicionar matéria', 'Ordem das matérias', 'Matéria favorita'] },
    { id: 'ingles', rotulo: 'Inglês', icone: Globe, cor: VERDE_AGUA, href: '/config/ingles', valor: p => p.nivelIngles, termos: ['Nível de inglês', 'Inglês intenso'] },
  ],
  [
    { id: 'lembretes', rotulo: 'Lembretes', icone: Bell, cor: VERMELHO, href: '/config/lembretes', valor: (p, n) => (n === false ? 'Desligados' : p.lembrete),
      termos: ['Horário do lembrete', 'Notificações'] },
    { id: 'aparencia', rotulo: 'Aparência e acessibilidade', icone: ALargeSmall, cor: AZUL, href: '/config/aparencia', valor: p => `${p.fonte}%`,
      termos: ['Tamanho da fonte', 'Sons', 'Reduzir animações'] },
  ],
  [
    { id: 'voz', rotulo: 'Voz e microfone', icone: Mic, cor: CINZA, href: '/config/voz',
      termos: ['Testar microfone', 'Microfone', 'Sensibilidade do microfone', 'Rigor do reconhecimento', 'Atividades de fala', 'Não está me ouvindo?', 'Estatísticas deste aparelho'] },
    { id: 'ia', rotulo: 'Uso de IA', icone: Sparkles, cor: ROXO, href: '/config/ia', termos: ['Limite de IA', 'Gemini', 'Uso total de IA'] },
  ],
  [
    { id: 'android', rotulo: 'App para Android', icone: Download, cor: VERDE, href: '/config/android', termos: ['Baixar APK', 'Instalar app'] },
    { id: 'offline', rotulo: 'Modo offline', icone: CloudOff, cor: CINZA, href: '/config/offline', termos: ['Downloads', 'Abrir o modo offline', 'Estudar sem internet'] },
  ],
  [
    { id: 'progresso', rotulo: 'Progresso', icone: ChartLine, cor: LARANJA, href: '/progresso', termos: ['Histórico', 'Evolução'] },
    { id: 'conquistas', rotulo: 'Conquistas', icone: Award, cor: AMARELO, href: '/perfil?aba=conquistas', termos: ['Medalhas', 'Marcos'] },
    { id: 'loja', rotulo: 'Loja', icone: Store, cor: ROXO, href: '/perfil?aba=loja', termos: ['Molduras', 'Itens'] },
  ],
];
export const CATEGORIAS = GRUPOS.flat();
export const categoriaDe = (path: string) => CATEGORIAS.find(c => c.href === path);

const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Cartão de perfil: avatar com a inicial em degradê, nome e "Nível X · Liga Y". */
function CartaoPerfil({ atual }: { atual: boolean }) {
  const { p, nome, liga } = useConfig();
  const s = useStatus();
  if (!p) return <RowSkeleton alta />;
  const inicial = (nome.trim()[0] ?? '?').toUpperCase();
  return (
    <Row alta href="/config/perfil" atual={atual} style={{ '--ios-inset': '92px' } as React.CSSProperties}
      rotulo={
        <span style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span aria-hidden style={{ flex: 'none', display: 'grid', placeItems: 'center', width: 60, height: 60, borderRadius: '50%', color: '#FFF', fontSize: '1.625rem', fontWeight: 600, background: 'linear-gradient(180deg, #A5ABBD, #858A9B)' }}>{inicial}</span>
          <span style={{ minWidth: 0 }}>
            <span style={{ display: 'block', fontSize: '1.25rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nome || 'Seu nome'}</span>
            <span className="ios-row-sub" style={{ display: 'block', fontSize: '0.875rem', color: 'var(--ios-text-2)' }}>
              {s ? `Nível ${s.nivel}` : 'Nível …'}{liga ? ` · Liga ${liga}` : ''}
            </span>
          </span>
        </span>
      } />
  );
}

export function ListaCategorias({ lateral = false }: { lateral?: boolean }) {
  const { p, notificacoes } = useConfig();
  const path = usePathname();
  const [busca, setBusca] = useState('');
  const resultados = useMemo(() => {
    const q = semAcento(busca.trim()); if (!q) return null;
    const r: { c: Categoria; termo?: string }[] = [];
    for (const c of CATEGORIAS) {
      if (semAcento(c.rotulo).includes(q)) r.push({ c });
      for (const t of c.termos) if (semAcento(t).includes(q)) r.push({ c, termo: t });
    }
    return r;
  }, [busca]);
  const ativo = (c: Categoria) => lateral && (path === c.href || (c.id === 'perfil' && path === '/config'));
  const linha = (c: Categoria, termo?: string, k?: string) => (
    <Row key={k ?? c.id} href={c.href} icone={c.icone} cor={c.cor} atual={lateral && path === c.href}
      rotulo={termo ?? c.rotulo}
      valor={termo ? c.rotulo : c.valor ? (p ? c.valor(p, notificacoes) : <span className="ios-sk" style={{ display: 'inline-block', width: 64, height: 12, borderRadius: 4 }} aria-hidden />) : undefined} />
  );

  return (
    <>
      <div className="ios-busca" role="search">
        <Search size={17} aria-hidden />
        <input type="search" placeholder="Buscar" aria-label="Buscar nas configurações" value={busca} onChange={e => setBusca(e.target.value)} enterKeyHint="search" />
        {busca && <button type="button" aria-label="Limpar busca" onClick={() => setBusca('')} style={{ border: 0, background: 'none', color: 'inherit', padding: 4, display: 'grid', cursor: 'pointer' }}><CircleX size={17} /></button>}
      </div>
      {resultados ? (
        resultados.length
          ? <Group rotulo="Resultados da busca">{resultados.map((r, i) => linha(r.c, r.termo, `${r.c.id}-${i}`))}</Group>
          : <p className="ios-footnote" role="status" style={{ textAlign: 'center', paddingTop: 24 }}>Nenhum resultado para “{busca}”.</p>
      ) : (
        <>
          <Group rotulo="Perfil"><CartaoPerfil atual={ativo({ id: 'perfil' } as Categoria) || (lateral && path === '/config/perfil')} /></Group>
          {GRUPOS.map((g, i) => <Group key={i} rotulo={i === GRUPOS.length - 1 ? 'Atalhos' : undefined} header={i === GRUPOS.length - 1 ? 'Atalhos' : undefined}>{g.map(c => linha(c))}</Group>)}
        </>
      )}
    </>
  );
}
