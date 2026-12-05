'use client';
// Página de explicação da lição: desenha os blocos tipados de src/lib/trilha/explicacao.ts (o conteúdo vem da lição,
// nada fica escrito no componente). Línguas: cartões de vocabulário com imagem e áudio, frases com áudio,
// pronúncia e falsos amigos. Programação: código com destaque (Markdown). Ciências: SVG, tabelas e KaTeX no Markdown.
import { Fragment } from 'react';
import { Icon } from '@/components/Icon';
import { Markdown } from './Markdown';
import { AudioButton } from './AudioButton';
import { TITULO_BLOCO, type BlocoExplicacao, type TipoBloco, type Vocab } from '@/lib/trilha/explicacao';
import { idiomaDe, ttsLangDe, type Materia } from '@/lib/trilha/materias';

/** Seções da navegação: a 1ª ocorrência de cada tipo de bloco ganha uma âncora. */
export function secoesDosBlocos(blocos: BlocoExplicacao[]): { id: string; titulo: string; indice: number }[] {
  const vistos = new Set<TipoBloco>();
  const out: { id: string; titulo: string; indice: number }[] = [];
  blocos.forEach((b, i) => {
    if (b.tipo === 'texto') { out.push({ id: `sec-${i}`, titulo: b.titulo, indice: i }); return; }
    if (vistos.has(b.tipo)) return;
    vistos.add(b.tipo);
    out.push({ id: `sec-${b.tipo}`, titulo: TITULO_BLOCO[b.tipo], indice: i });
  });
  return out;
}

const h2 = { margin: 0, fontSize: 20, display: 'flex', alignItems: 'center', gap: 8 } as const;

function Imagem({ v, tam = 64 }: { v: Vocab; tam?: number }) {
  if (!v.imagem) return null;
  if (v.imagem.src) return <img src={v.imagem.src} alt={v.imagem.alt} loading="lazy" decoding="async" width={tam} height={tam} style={{ width: tam, height: tam, objectFit: 'contain', borderRadius: 12 }} />;
  return <span role="img" aria-label={v.imagem.alt} style={{ fontSize: Math.round(tam * 0.7), lineHeight: 1, width: tam, height: tam, display: 'grid', placeItems: 'center' }}>{v.imagem.emoji}</span>;
}

function CartaoVocab({ v, lang, idioma }: { v: Vocab; lang: string | null; idioma: string }) {
  return (
    <li className="cartao vocab" style={{ gap: 8, padding: 12, alignItems: 'center', textAlign: 'center' }}>
      <Imagem v={v} />
      <strong lang={idioma} style={{ fontSize: 18 }}>{v.palavra}</strong>
      <span className="text-muted" style={{ fontSize: 14 }}>{v.traducao}</span>
      {lang && <AudioButton texto={v.palavra} lang={lang} compacto rotulo="Ouvir a palavra" />}
      {v.exemplo && (
        <span style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 2, borderTop: '1px solid var(--line)', paddingTop: 6, width: '100%' }}>
          <span lang={idioma}><em>{v.exemplo}</em></span>
          {v.exemploPt && <span className="text-muted">{v.exemploPt}</span>}
          {lang && <span><AudioButton texto={v.exemplo} lang={lang} compacto rotulo="Ouvir o exemplo" /></span>}
        </span>
      )}
    </li>
  );
}

function Bloco({ b, m, primeiro }: { b: BlocoExplicacao; m: Materia; primeiro: boolean }) {
  const cor = `var(--${m})`, lang = ttsLangDe(m), idioma = idiomaDe(m);
  const ouvir = idioma === 'pt' ? false : idioma;
  switch (b.tipo) {
    case 'objetivo':
      return (
        <section className="exp-objetivo" style={{ borderColor: cor }}>
          <h2 style={{ ...h2, fontSize: 16 }}><Icon name="target" size={18} style={{ color: cor }} />Objetivo</h2>
          <ul style={{ margin: 0, paddingLeft: 20 }}>{b.itens.map(o => <li key={o}><Markdown ouvir={ouvir}>{o}</Markdown></li>)}</ul>
        </section>
      );
    case 'porQueImporta':
      return <section style={{ padding: '12px 16px', borderRadius: 14, background: `color-mix(in srgb, ${cor} 10%, var(--color-surface))` }}><strong style={{ fontSize: 14 }}>Por que isso importa</strong><Markdown ouvir={ouvir}>{b.md}</Markdown></section>;
    case 'secao':
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {primeiro && <span className="text-muted" style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase' }}>Explicação</span>}
          {b.titulo && <h2 style={h2}>{b.titulo}</h2>}
          <Markdown className="md-leitura" ouvir={ouvir}>{b.md}</Markdown>
        </section>
      );
    case 'exemplo':
      return (
        <section className="cartao" style={{ borderLeft: `4px solid ${cor}` }}>
          <h2 style={h2}><Icon name="pencil" size={18} style={{ color: cor }} />{b.titulo === 'Exemplo resolvido' ? b.titulo : `Exemplo resolvido · ${b.titulo}`}</h2>
          <Markdown className="md-leitura" ouvir={ouvir}>{b.md}</Markdown>
        </section>
      );
    case 'erros':
      return (
        <section className="cartao" style={{ background: 'color-mix(in srgb, var(--erro) 7%, var(--color-surface))', borderColor: 'color-mix(in srgb, var(--erro) 35%, var(--line))' }}>
          <h2 style={h2}><Icon name="circle-alert" size={18} style={{ color: 'var(--erro)' }} />Erros comuns</h2>
          <ul className="exp-lista">{b.itens.map(e => <li key={e}><Icon name="x" size={16} style={{ color: 'var(--erro)', marginTop: 3 }} /><Markdown ouvir={ouvir}>{e}</Markdown></li>)}</ul>
        </section>
      );
    case 'dicas':
      return (
        <section className="cartao" style={{ background: 'color-mix(in srgb, var(--xp) 8%, var(--color-surface))', borderColor: 'color-mix(in srgb, var(--xp) 40%, var(--line))' }}>
          <h2 style={h2}><Icon name="lightbulb" size={18} style={{ color: 'var(--xp-texto)' }} />Dicas</h2>
          <ul className="exp-lista">{b.itens.map(d => <li key={d}><Icon name="check" size={16} style={{ color: 'var(--ok-forte)', marginTop: 3 }} /><Markdown ouvir={ouvir}>{d}</Markdown></li>)}</ul>
        </section>
      );
    case 'vocabulario':
      return (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={h2}><Icon name="languages" size={18} style={{ color: cor }} />Vocabulário</h2>
          <ul className="vocab-grade">{b.itens.map(v => <CartaoVocab key={v.palavra} v={v} lang={lang} idioma={idioma} />)}</ul>
        </section>
      );
    case 'frases':
      return (
        <section className="cartao">
          <h2 style={h2}><Icon name="message-square-text" size={18} style={{ color: cor }} />Frases de exemplo</h2>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {b.itens.map(f => (
              <li key={f.frase} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column' }}><strong lang={idioma}>{f.frase}</strong><span className="text-muted" style={{ fontSize: 14 }}>{f.traducao}</span></span>
                {lang && <AudioButton texto={f.frase} lang={lang} compacto />}
              </li>
            ))}
          </ul>
        </section>
      );
    case 'pronuncia':
      return (
        <section className="cartao" style={{ borderColor: cor }}>
          <h2 style={h2}><Icon name="ear" size={18} style={{ color: cor }} />Pronúncia</h2>
          <Markdown className="md-leitura" ouvir={ouvir}>{b.md}</Markdown>
        </section>
      );
    case 'falsosAmigos':
      return (
        <section className="cartao">
          <h2 style={h2}><Icon name="shuffle" size={18} style={{ color: cor }} />Falsos amigos</h2>
          <div style={{ overflowX: 'auto' }}>
            <table className="exp-tabela">
              <thead><tr><th scope="col">Palavra</th><th scope="col">Parece…</th><th scope="col">Mas significa</th>{lang && <th scope="col"><span className="sr-only">Ouvir</span></th>}</tr></thead>
              <tbody>{b.itens.map(f => <tr key={f.palavra}><td lang={idioma}><strong>{f.palavra}</strong></td><td><s style={{ color: 'var(--erro)' }}>{f.parece}</s></td><td><strong style={{ color: 'var(--ok-forte)' }}>{f.significa}</strong></td>{lang && <td><AudioButton texto={f.palavra} lang={lang} compacto devagar={false} /></td>}</tr>)}</tbody>
            </table>
          </div>
        </section>
      );
    case 'glossario':
      return (
        <section className="cartao">
          <h2 style={h2}><Icon name="book-text" size={18} style={{ color: cor }} />Glossário</h2>
          <dl className="exp-glossario">{b.itens.map(g => <Fragment key={g.termo}><dt>{g.termo}</dt><dd><Markdown ouvir={ouvir}>{g.definicao}</Markdown></dd></Fragment>)}</dl>
        </section>
      );
    case 'resumo':
      return (
        <section className="cartao" style={{ borderColor: cor, borderWidth: 2 }}>
          <h2 style={h2}><Icon name="list-checks" size={18} style={{ color: cor }} />Resumo</h2>
          <ul style={{ margin: 0, paddingLeft: 18 }}>{b.itens.map(r => <li key={r}><Markdown ouvir={ouvir}>{r}</Markdown></li>)}</ul>
        </section>
      );
    case 'texto':
      return <section style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><h2 style={h2}>{b.titulo}</h2><Markdown className="md-leitura" ouvir={ouvir}>{b.md}</Markdown></section>;
  }
}

/** A explicação inteira, com uma âncora por seção (para a navegação). */
export function Explicacao({ blocos, materia }: { blocos: BlocoExplicacao[]; materia: Materia }) {
  const ancoras = new Map(secoesDosBlocos(blocos).map(s => [s.indice, s.id]));
  let primeiraSecao = true;
  return (
    <>
      {blocos.map((b, i) => {
        const primeiro = b.tipo === 'secao' && primeiraSecao;
        if (b.tipo === 'secao') primeiraSecao = false;
        return <div key={i} id={ancoras.get(i)} className="exp-bloco"><Bloco b={b} m={materia} primeiro={primeiro} /></div>;
      })}
    </>
  );
}
