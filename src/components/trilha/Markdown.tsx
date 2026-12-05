'use client';
// Lições e enunciados em Markdown com LaTeX (react-markdown + remark-math + rehype-katex).
// Nas lições de línguas (`ouvir` = en, es ou fr), frases do idioma em negrito ou itálico ganham um botão de alto-falante.
// Blocos de código ```python / ```js ganham destaque de sintaxe (src/lib/destaque.ts).
import { Children, isValidElement, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Icon } from '@/components/Icon';
import { ouvir as falar, pareceIdioma } from '@/lib/fala';
import { destacar, temDestaque } from '@/lib/destaque';

type IdiomaOuvir = 'en' | 'es' | 'fr';
const VOZ: Record<IdiomaOuvir, string> = { en: 'en-US', es: 'es-ES', fr: 'fr-FR' };

const texto = (n: ReactNode): string => Children.toArray(n).map(c => (typeof c === 'string' || typeof c === 'number' ? String(c) : isValidElement<{ children?: ReactNode }>(c) ? texto(c.props.children) : '')).join('');

function ComOuvir({ children, Tag, idioma }: { children: ReactNode; Tag: 'strong' | 'em'; idioma: IdiomaOuvir }) {
  const t = texto(children);
  if (!pareceIdioma(t, idioma)) return <Tag>{children}</Tag>;
  const c = idioma === 'en' ? 'var(--ing)' : idioma === 'es' ? 'var(--esp)' : 'var(--fra)';
  return (
    <Tag lang={idioma} style={{ whiteSpace: 'nowrap' }}>
      {children}
      <button type="button" onClick={() => falar(t, VOZ[idioma])} aria-label={`Ouvir: ${t}`} title="Ouvir"
        style={{ all: 'unset', cursor: 'pointer', display: 'inline-grid', placeItems: 'center', width: 26, height: 26, marginLeft: 3, verticalAlign: 'middle', borderRadius: 8, color: c, background: `color-mix(in srgb, ${c} 12%, transparent)` }}>
        <Icon name="volume" size={14} />
      </button>
    </Tag>
  );
}

function Codigo({ className, children }: { className?: string; children?: ReactNode }) {
  const lang = className?.match(/language-(\w+)/)?.[1];
  if (!temDestaque(lang)) return <code className={className}>{children}</code>;
  return <code className={className}>{destacar(texto(children).replace(/\n$/, ''), lang!).map((tk, i) => tk.t === 'txt' ? tk.v : <span key={i} className={`tk-${tk.t}`}>{tk.v}</span>)}</code>;
}

export function Markdown({ children, className = '', ingles = false, ouvir = false }: { children: string; className?: string; ingles?: boolean; ouvir?: boolean | IdiomaOuvir | 'pt' }) {
  const idioma: IdiomaOuvir | null = ouvir === true ? 'en' : ouvir === 'en' || ouvir === 'es' || ouvir === 'fr' ? ouvir : null;
  return (
    <div className={`md ${className}`} lang={ingles ? 'en' : undefined}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false }]]}
        components={{
          a: ({ href, children: c }) => <a href={href} target="_blank" rel="noreferrer noopener">{c}</a>,
          code: ({ className: k, children: c }) => <Codigo className={k}>{c}</Codigo>,
          img: ({ src, alt }) => <img src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} loading="lazy" decoding="async" style={{ maxWidth: '100%', height: 'auto' }} />,
          ...(idioma ? { strong: ({ children: c }) => <ComOuvir Tag="strong" idioma={idioma}>{c}</ComOuvir>, em: ({ children: c }) => <ComOuvir Tag="em" idioma={idioma}>{c}</ComOuvir> } : {}),
        }}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
