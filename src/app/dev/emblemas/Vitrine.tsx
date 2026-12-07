'use client';
import { useState } from 'react';
import { CONQUISTAS } from '@/lib/gamificacao/catalogo';
import { BadgeConquista } from '@/components/emblemas/BadgeConquista';
import { EmblemaLiga } from '@/components/emblemas/EmblemaLiga';
import { VISUAL_LIGA, visualConquista } from '@/components/emblemas/config';

const T_CONQ = [48, 72, 96, 128];
const T_LIGA = [32, 48, 96, 160];

export function Vitrine() {
  const [escuro, setEscuro] = useState(false);
  const [chave, setChave] = useState(0);
  const alternar = () => { const v = !escuro; setEscuro(v); document.documentElement.dataset.theme = v ? 'dark' : 'light'; };
  const linha: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 16, padding: '12px 0', borderBottom: '1px solid #8884' };
  return (
    <main style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--color-bg, inherit)', minHeight: '100vh' }}>
      <h1 style={{ margin: 0 }}>Emblemas</h1>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={alternar}>Tema: {escuro ? 'escuro' : 'claro'}</button>
        <button onClick={() => setChave(k => k + 1)}>Repetir comemoração</button>
      </div>
      <h2>Comemoração (128)</h2>
      <div key={chave} style={linha}><BadgeConquista icone="trofeu" nivel={6} paleta="amarelo" tamanho={128} titulo="Teste" celebrar /></div>
      <h2>Conquistas ({CONQUISTAS.length})</h2>
      {CONQUISTAS.map(c => {
        const v = visualConquista(c.id);
        return (
          <div key={c.id} style={linha}>
            <span style={{ width: 220 }}><strong>{c.nome}</strong><br /><small>{c.id} · LV-{v.nivel} · {v.paleta} · {v.icone}</small></span>
            {T_CONQ.map(t => <BadgeConquista key={t} {...v} tamanho={t} titulo={c.nome} />)}
            {T_CONQ.map(t => <BadgeConquista key={'x' + t} {...v} estado="apagada" tamanho={t} titulo={c.nome} />)}
          </div>
        );
      })}
      <h2>Ligas (10)</h2>
      {VISUAL_LIGA.map((l, i) => (
        <div key={l.nome} style={linha}>
          <span style={{ width: 220 }}><strong>{i + 1}. {l.nome}</strong></span>
          {T_LIGA.map(t => <EmblemaLiga key={t} divisao={i + 1} tamanho={t} />)}
          <EmblemaLiga divisao={i + 1} tamanho={48} bloqueada />
        </div>
      ))}
    </main>
  );
}
