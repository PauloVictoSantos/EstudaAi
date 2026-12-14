'use client';
// Blocos da tela de Configurações no estilo do design system (DS · 15): título de grupo em caixa alta,
// cartão branco com borda de 2px e linhas separadas por um fio; opções em botões com base 3D.
import { Fragment, useId, type ReactNode } from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

/** Um grupo de configurações; as linhas filhas ficam no mesmo cartão, separadas por um fio. */
export function Secao({ id, titulo, descricao, children }: { id?: string; titulo: string; descricao?: string; children: ReactNode }) {
  const filhos = (Array.isArray(children) ? children : [children]).flat().filter(Boolean);
  return (
    <section id={id} aria-labelledby={id ? `${id}-t` : undefined} className="tw:flex tw:scroll-mt-20 tw:flex-col tw:gap-2">
      <h2 id={id ? `${id}-t` : undefined} className="tw:mx-1 tw:my-0 tw:text-xs tw:font-extrabold tw:uppercase tw:tracking-[0.08em]" style={{ color: 'var(--text-secondary)' }}>{titulo}</h2>
      {descricao && <p className="tw:mx-1 tw:my-0 tw:text-[13px] tw:font-semibold" style={{ color: 'var(--text-secondary)' }}>{descricao}</p>}
      <div className="tw:overflow-hidden tw:rounded-[18px]" style={{ background: 'var(--surface-card)', border: '2px solid var(--border-default)' }}>
        {filhos.map((c, i) => (
          <Fragment key={i}>
            <div className="tw:px-4 tw:py-3.5" style={i > 0 ? { borderTop: '2px solid var(--surface-sunken)' } : undefined}>{c}</div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}

/**
 * Uma configuração: rótulo e descrição à esquerda, controle à direita (no celular, controles largos vão embaixo).
 * `htmlFor` liga o rótulo a um campo; sem ele, passe `id` e use `aria-labelledby` no controle.
 */
export function Linha({ titulo, descricao, htmlFor, id, children, empilhar }: {
  titulo: string; descricao?: ReactNode; htmlFor?: string; id?: string; children: ReactNode;
  /** controle largo (listas, medidores): sempre embaixo do rótulo */
  empilhar?: boolean;
}) {
  return (
    <div className={cn('tw:flex tw:min-h-7 tw:flex-col tw:gap-2.5', !empilhar && 'tw:sm:flex-row tw:sm:items-center tw:sm:justify-between tw:sm:gap-6')}>
      <div className="tw:flex tw:min-w-0 tw:flex-1 tw:flex-col">
        <Label htmlFor={htmlFor} id={id} className="tw:text-base tw:font-extrabold" style={{ color: 'var(--text-heading)' }}>{titulo}</Label>
        {descricao && <div className="tw:text-[13px] tw:font-semibold tw:leading-[18px]" style={{ color: 'var(--text-secondary)' }}>{descricao}</div>}
      </div>
      <div className={cn('tw:flex tw:shrink-0', empilhar ? 'tw:w-full tw:flex-col tw:gap-3' : 'tw:sm:justify-end')}>{children}</div>
    </div>
  );
}

/** Opções exclusivas (DS: botões com base 3D; o escolhido fica verde). Nunca fica sem valor. */
export function Opcoes<T extends string>({ rotulo, valor, onChange, opcoes }: {
  rotulo: string; valor: T; onChange: (v: T) => void; opcoes: { v: T; label: string }[];
}) {
  return (
    <div role="radiogroup" aria-label={rotulo} className="tw:grid tw:w-full tw:gap-1.5 tw:sm:w-auto" style={{ gridTemplateColumns: `repeat(${opcoes.length}, minmax(0, 1fr))` }}>
      {opcoes.map(o => {
        const on = o.v === valor;
        return (
          <button key={o.v} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.v)}
            className="tw:min-h-11 tw:cursor-pointer tw:rounded-xl tw:px-3 tw:text-[13px] tw:font-extrabold tw:transition-colors"
            style={{ border: `2px solid ${on ? 'var(--color-primary)' : 'var(--border-default)'}`, background: on ? 'var(--color-success-surface)' : 'var(--surface-card)',
              boxShadow: `0 3px 0 ${on ? 'var(--color-primary-edge)' : 'var(--border-default)'}`, color: on ? 'var(--color-success-text)' : 'var(--text-heading)', fontFamily: 'inherit' }}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Id estável para ligar Label e controle. */
export const useIdCampo = (nome: string) => `${nome}-${useId().replace(/:/g, '')}`;
