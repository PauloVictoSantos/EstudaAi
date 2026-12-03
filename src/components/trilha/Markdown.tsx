'use client';
// Lições e enunciados em Markdown com LaTeX (react-markdown + remark-math + rehype-katex).
// Nas lições de inglês (`ouvir`), frases em inglês em negrito ou itálico ganham um botão de alto-falante.
import { Children, isValidElement, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Icon } from '@/components/Icon';
import { ouvirIngles, pareceIngles } from '@/lib/fala';

const texto = (n: ReactNode): string => Children.toArray(n).map(c => (typeof c === 'string' || typeof c === 'number' ? String(c) : isValidElement<{ children?: ReactNode }>(c) ? texto(c.props.children) : '')).join('');

function ComOuvir({ children, Tag }: { children: ReactNode; Tag: 'strong' | 'em' }) {
  const t = texto(children);
  if (!pareceIngles(t)) return <Tag>{children}</Tag>;
  return (
    <Tag lang="en" style={{ whiteSpace: 'nowrap' }}>
      {children}
      <button type="button" onClick={() => ouvirIngles(t)} aria-label={`Ouvir: ${t}`} title="Ouvir"
        style={{ all: 'unset', cursor: 'pointer', display: 'inline-grid', placeItems: 'center', width: 26, height: 26, marginLeft: 3, verticalAlign: 'middle', borderRadius: 8, color: 'var(--ing)', background: 'color-mix(in srgb, var(--ing) 12%, transparent)' }}>
        <Icon name="volume" size={14} />
      </button>
    </Tag>
  );
}

export function Markdown({ children, className = '', ingles = false, ouvir = false }: { children: string; className?: string; ingles?: boolean; ouvir?: boolean }) {
  return (
    <div className={`md ${className}`} lang={ingles ? 'en' : undefined}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false }]]}
        components={{
          a: ({ href, children: c }) => <a href={href} target="_blank" rel="noreferrer noopener">{c}</a>,
          ...(ouvir ? { strong: ({ children: c }) => <ComOuvir Tag="strong">{c}</ComOuvir>, em: ({ children: c }) => <ComOuvir Tag="em">{c}</ComOuvir> } : {}),
        }}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
