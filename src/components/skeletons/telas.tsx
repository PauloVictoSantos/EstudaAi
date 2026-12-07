'use client';
// Esqueletos no formato de cada tela do app (usados no loading.tsx da rota e no lugar do conteúdo enquanto os
// dados chegam). Cada um imita o layout real para a troca não "pular".
import { Bloco as B, CardSkeleton, ChartSkeleton, GridSkeleton, GroupSkeleton, ListSkeleton, ProfileCardSkeleton, QuestaoSkeleton, StatsSkeleton, TextSkeleton } from './index';

/** /hoje: ofensiva + meta de XP, plano do dia (uma linha por matéria) e liga. */
export function HojeSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <B w={56} h={64} r={28} />
        <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}><B w={120} h={22} /><B h={10} r={5} /></span>
      </div>
      <div className="cartao" style={{ gap: 12 }}>
        <B w={140} h={18} />
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <B w={36} h={36} r={10} />
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}><B w={`${50 + i * 7}%`} h={14} /><B h={6} r={3} /></span>
          </div>
        ))}
      </div>
      <CardSkeleton />
    </div>
  );
}

/** /trilha: cabeçalho da matéria e o mapa (círculos ligados em zigue-zague). */
export function TrilhaSkeleton() {
  const desloc = [0, 60, 90, 60, 0, -60, -90, -60];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      <div className="cartao" style={{ width: '100%', gap: 8 }}><B w="40%" h={20} /><B w="70%" h={12} /></div>
      {desloc.map((x, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transform: `translateX(${x}px)` }}>
          <B w={72} h={72} r="50%" />
          {i < desloc.length - 1 && <B w={4} h={18} r={2} />}
        </div>
      ))}
    </div>
  );
}

/** Lição, revisão, treino e chefão: barra de progresso, enunciado e alternativas. */
export function QuestaoTelaSkeleton({ figura = false }: { figura?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: '100%', maxWidth: 680, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><B w={28} h={28} r="50%" /><B h={12} r={6} style={{ flex: 1, width: 'auto' }} /></div>
      <B w="45%" h={22} />
      <QuestaoSkeleton figura={figura} />
      <B h={52} r={16} style={{ marginTop: 8, opacity: 0.6 }} />
    </div>
  );
}

/** /perfil: cartão do perfil, números, conquistas (grade) e loja. */
export function PerfilSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <B w={72} h={72} r="50%" />
        <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}><B w="50%" h={20} /><B w="35%" h={12} /><B h={8} r={4} /></span>
      </div>
      <StatsSkeleton />
      <div style={{ display: 'flex', gap: 8 }}>{[0, 1, 2, 3].map(i => <B key={i} w={90} h={34} r={17} />)}</div>
      <GridSkeleton itens={8} />
    </div>
  );
}

/** Aba Liga: emblema grande, escada de 10 divisões e o grupo. */
export function LigaSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="cartao" style={{ alignItems: 'center', gap: 12 }}>
        <B w={160} h={160} r="50%" /><B w={120} h={20} />
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>{Array.from({ length: 10 }, (_, i) => <B key={i} w={48} h={48} r="50%" />)}</div>
      </div>
      <CardSkeleton botao={false} />
      <div className="cartao"><ListSkeleton itens={8} avatar={28} /></div>
    </div>
  );
}
export function RankingSkeleton() {
  return <div className="cartao"><ListSkeleton itens={8} /></div>;
}

/** /progresso, /painel, /analise: números, gráfico e tabela. */
export function PainelSkeleton({ tabela = true }: { tabela?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <StatsSkeleton />
      <div className="cartao" style={{ gap: 10 }}><B w={160} h={18} /><ChartSkeleton /></div>
      {tabela && <TabelaSkeleton />}
    </div>
  );
}
export function TabelaSkeleton({ linhas = 6, colunas = 4 }: { linhas?: number; colunas?: number }) {
  return (
    <div className="cartao" style={{ gap: 10 }}>
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: `2fr repeat(${colunas - 1}, 1fr)`, gap: 12, alignItems: 'center' }}>
          {Array.from({ length: colunas }, (_, j) => <B key={j} h={i === 0 ? 10 : 14} w={j === 0 ? '80%' : '60%'} />)}
        </div>
      ))}
    </div>
  );
}

/** /ingles: abas + lista (vocabulário) ou bolhas (conversa). */
export function InglesSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="cartao" style={{ gap: 8 }}><B w="40%" h={20} /><B w="70%" h={12} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>{[0, 1, 2, 3].map(i => <CardSkeleton key={i} />)}</div>
    </div>
  );
}
export function ConversaSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      {[0, 1, 2, 3].map(i => <B key={i} w={`${55 + (i % 2) * 15}%`} h={i % 2 ? 44 : 64} r={18} style={{ alignSelf: i % 2 ? 'flex-end' : 'flex-start' }} />)}
      <B h={48} r={24} style={{ marginTop: 'auto' }} />
    </div>
  );
}

/** ENEM: lista de questões / prova / redação. */
export function ProvaSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <CardSkeleton />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>{[0, 1, 2, 3].map(i => <div key={i} className="cartao" style={{ gap: 8 }}><B w="60%" h={16} /><B w="40%" h={26} /><B h={8} r={4} /></div>)}</div>
    </div>
  );
}
export function RedacaoSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
      <div className="cartao" style={{ gap: 10 }}><B w="50%" h={18} /><B h={360} r={12} /><B w={90} h={12} style={{ alignSelf: 'flex-end' }} /></div>
      <div className="cartao" style={{ gap: 12 }}><B w="40%" h={18} /><TextSkeleton linhas={6} /></div>
    </div>
  );
}

/** Resposta de IA (correção, tutor, explicação): texto no lugar da resposta. */
export function RespostaIASkeleton({ linhas = 5 }: { linhas?: number }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}><B w="35%" h={16} /><TextSkeleton linhas={linhas} /></div>;
}

/** /config (lista principal) e outros perfis. */
export function ConfigListaSkeleton() {
  return <><ProfileCardSkeleton /><GroupSkeleton linhas={3} icone /><GroupSkeleton linhas={2} icone /><GroupSkeleton linhas={2} icone /><GroupSkeleton linhas={2} icone /></>;
}
export function UsuarioSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="cartao" style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}><B w={64} h={64} r="50%" /><span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}><B w="50%" h={20} /><B w="30%" h={12} /></span><B w={96} h={40} r={20} /></div>
      <StatsSkeleton />
      <div className="cartao"><GridSkeleton itens={6} tamanho={48} colunas="tw:grid-cols-2 tw:sm:grid-cols-3" /></div>
    </div>
  );
}
export function AdminSkeleton() {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}><StatsSkeleton itens={3} /><TabelaSkeleton linhas={10} colunas={5} /></div>;
}
