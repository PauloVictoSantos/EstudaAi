'use client';
// Revisão (seções 6.5.7 e 11.2): lista do dia agrupada e o botão "Começar". Teto de 40 itens (5 no dia ruim).
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { SessaoPagina } from '@/components/trilha/SessaoPagina';
import { Esqueleto, TextSkeleton, useProntoSemPiscar } from '@/components/skeletons';

interface Fila { total: number; hoje: number; teto: number; diaRuim: boolean; exercicios: number; habilidades: number; palavras: number; minutos: number; excedente: number; zerada: boolean; enem: number; proximos: { dia: string; n: number }[] }

function Conteudo() {
  const busca = useSearchParams();
  const [f, setF] = useState<Fila | null>(null);
  const pronto = useProntoSemPiscar(!!f);
  useEffect(() => { api<Fila>('/api/revisao').then(setF).catch(() => {}); }, []);
  const diaRuim = busca.get('dia_ruim') === '1' || !!f?.diaRuim;
  const intro = !pronto || !f ? <Esqueleto rotulo="Carregando a fila…"><TextSkeleton linhas={4} /></Esqueleto> : (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <h1 style={{ margin: 0, fontSize: 28 }}>Revisão</h1>
      {f.total === 0 ? (
        <div className="cartao" style={{ background: 'var(--ok-100)', borderColor: 'transparent' }}>
          <strong style={{ color: 'var(--ok-forte)', fontSize: 18 }}>{f.zerada ? 'Fila zerada hoje! ✓' : 'Nada para revisar hoje.'}</strong>
          <span>O que você errar nas lições volta aqui no dia seguinte, e cada habilidade volta em 1, 3, 8, 21… dias para ganhar coroas.</span>
        </div>
      ) : (
        <div className="cartao">
          <strong style={{ fontSize: 18 }}>{f.hoje} {f.hoje === 1 ? 'item' : 'itens'} · ~{f.minutos} min</strong>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {f.exercicios > 0 && <li><Icon name="rotate-ccw" size={16} /> {f.exercicios} exercício(s) que você errou</li>}
            {f.habilidades > 0 && <li><Icon name="crown" size={16} /> {f.habilidades} habilidade(s) para ganhar coroas (números novos)</li>}
            {f.palavras > 0 && <li><Icon name="languages" size={16} /> {f.palavras} palavra(s) de inglês</li>}
          </ul>
          {f.excedente > 0 && <span className="text-muted" style={{ fontSize: 13 }}>Teto de {f.teto} por dia: {f.excedente} ficam para os próximos dias. A revisão nunca vira dívida infinita.</span>}
          {diaRuim && <span className="pilula" style={{ background: 'var(--ice-100)', color: 'var(--ice)', alignSelf: 'flex-start' }}>modo dia ruim: até 5 itens</span>}
        </div>
      )}
      {f.proximos.length > 0 && <p className="text-muted" style={{ margin: 0, fontSize: 13 }}>Próximos dias: {f.proximos.map(p => `${p.dia.slice(8)}/${p.dia.slice(5, 7)} (${p.n})`).join(' · ')}</p>}
    </div>
  );
  return <SessaoPagina tipo="revisao" diaRuim={diaRuim} sair="/hoje" cor="var(--color-accent)" intro={intro} casca podeComecar={!!f?.total} rotulo={`COMEÇAR (${f?.hoje ?? 0} ${f?.hoje === 1 ? 'ITEM' : 'ITENS'}, ~${f?.minutos ?? 1} MIN)`} tituloFim={() => 'Revisão feita!'} />;
}

export default function RevisaoPage() { return <Suspense><Conteudo /></Suspense>; }
