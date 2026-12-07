'use client';
// Blocos da tela de Configurações (shadcn/ui): card de seção, linha "rótulo + descrição | controle" e grupo de
// opções exclusivas (ToggleGroup) com rótulo associado.
import { Fragment, useId, type ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

/** Card de uma seção; as linhas filhas ganham um Separator entre si. */
export function Secao({ titulo, descricao, children }: { titulo: string; descricao?: string; children: ReactNode }) {
  const filhos = (Array.isArray(children) ? children : [children]).flat().filter(Boolean);
  return (
    <Card className="tw:gap-4">
      <CardHeader>
        <CardTitle className="tw:text-lg">{titulo}</CardTitle>
        {descricao && <CardDescription>{descricao}</CardDescription>}
      </CardHeader>
      <CardContent className="tw:flex tw:flex-col">
        {filhos.map((c, i) => (
          <Fragment key={i}>
            {i > 0 && <Separator className="tw:my-4" />}
            {c}
          </Fragment>
        ))}
      </CardContent>
    </Card>
  );
}

/**
 * Uma configuração: rótulo e descrição à esquerda, controle à direita (no celular, o controle vai embaixo).
 * `htmlFor` liga o rótulo a um campo; sem ele, passe `id` e use `aria-labelledby` no controle.
 */
export function Linha({ titulo, descricao, htmlFor, id, children, empilhar }: {
  titulo: string; descricao?: ReactNode; htmlFor?: string; id?: string; children: ReactNode;
  /** controle largo (listas, medidores): sempre embaixo do rótulo */
  empilhar?: boolean;
}) {
  return (
    <div className={cn('tw:flex tw:flex-col tw:gap-3', !empilhar && 'tw:sm:flex-row tw:sm:items-center tw:sm:justify-between tw:sm:gap-6')}>
      <div className="tw:flex tw:min-w-0 tw:flex-col tw:gap-1">
        <Label htmlFor={htmlFor} id={id} className="tw:text-[15px] tw:font-semibold">{titulo}</Label>
        {descricao && <div className="tw:text-sm tw:text-muted-foreground">{descricao}</div>}
      </div>
      <div className={cn('tw:flex tw:shrink-0', empilhar ? 'tw:w-full tw:flex-col tw:gap-3' : 'tw:sm:justify-end')}>{children}</div>
    </div>
  );
}

/** Opções exclusivas (ToggleGroup type="single"); nunca fica sem valor. */
export function Opcoes<T extends string>({ rotulo, valor, onChange, opcoes }: {
  rotulo: string; valor: T; onChange: (v: T) => void; opcoes: { v: T; label: string }[];
}) {
  return (
    <ToggleGroup type="single" variant="outline" value={valor} onValueChange={v => { if (v) onChange(v as T); }} aria-label={rotulo}
      className="tw:flex-wrap tw:justify-start">
      {opcoes.map(o => (
        <ToggleGroupItem key={o.v} value={o.v} aria-label={o.label}
          className="tw:min-h-9 tw:px-3 tw:data-[state=on]:bg-primary tw:data-[state=on]:text-primary-foreground">
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/** Id estável para ligar Label e controle. */
export const useIdCampo = (nome: string) => `${nome}-${useId().replace(/:/g, '')}`;
