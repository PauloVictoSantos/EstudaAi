'use client';
// Lições e enunciados em Markdown com LaTeX (react-markdown + remark-math + rehype-katex).
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export function Markdown({ children, className = '', ingles = false }: { children: string; className?: string; ingles?: boolean }) {
  return (
    <div className={`md ${className}`} lang={ingles ? 'en' : undefined}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false }]]}
        components={{ a: ({ href, children: c }) => <a href={href} target="_blank" rel="noreferrer noopener">{c}</a> }}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
