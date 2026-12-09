'use client';
// Grade de conquistas do /perfil: 4 colunas no desktop, 3 no celular, conquistadas primeiro. Tocar abre um Dialog
// com o emblema grande, a descrição e as versões acesa/apagada lado a lado.
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BadgeConquista } from './BadgeConquista';
import { visualConquista } from './config';

export interface ConquistaGrade { id: string; nome: string; descricao: string; categoria?: string; cristais?: number; em?: string | null }

export function GradeConquistas({ conquistas, secretas = 0, nivel }: {
  conquistas: ConquistaGrade[]; secretas?: number;
  /** cartão roxo do topo (DS · 12): nível atual, título e % até o próximo */
  nivel?: { nivel: number; titulo: string; pct: number };
}) {
  const [aberta, setAberta] = useState<ConquistaGrade | null>(null);
  const [cat, setCat] = useState<string>('Todas');
  const cats = ['Todas', ...Array.from(new Set(conquistas.map(c => c.categoria).filter((x): x is string => !!x)))];
  const ordem = [...conquistas].filter(c => cat === 'Todas' || c.categoria === cat).sort((a, b) => Number(!!b.em) - Number(!!a.em));
  const ganhas = conquistas.filter(c => c.em).length, total = conquistas.length + secretas;
  const recente = conquistas.filter(c => c.em).sort((a, b) => (b.em ?? '').localeCompare(a.em ?? ''))[0];
  const v = aberta ? visualConquista(aberta.id) : null;
  const pct = nivel ? Math.round(nivel.pct * 100) : 0;

  return (
    <div className="tw:flex tw:flex-col tw:gap-3.5">
      <div className="tw:flex tw:items-center tw:justify-between">
        <span className="tw:text-sm tw:font-extrabold" style={{ color: 'var(--purple-800, #6A2F94)' }}>{ganhas} de {total} medalhas</span>
      </div>

      {nivel && (
        <section className="tw:flex tw:items-center tw:gap-3.5 tw:rounded-[20px] tw:px-4 tw:py-3.5" style={{ background: 'var(--purple-50, #F8EEFF)' }}>
          <span className="tw:grid tw:size-[52px] tw:shrink-0 tw:place-items-center tw:rounded-full tw:text-[19px] tw:font-black" style={{ background: 'var(--purple-100, #F0DCFF)', border: '3px solid var(--purple-500)', color: 'var(--purple-900, #431D5E)' }}>{nivel.nivel}</span>
          <span className="tw:flex tw:flex-1 tw:flex-col tw:gap-1.5">
            <span className="tw:flex tw:justify-between tw:text-[15px] tw:font-black" style={{ color: 'var(--purple-900, #431D5E)' }}><span>Nível {nivel.nivel} · {nivel.titulo}</span><span>{pct}%</span></span>
            <span className="tw:h-2.5 tw:overflow-hidden tw:rounded-full" style={{ background: 'var(--purple-100, #F0DCFF)' }}><span className="tw:block tw:h-full tw:rounded-full" style={{ width: `${pct}%`, background: 'var(--purple-500)' }} /></span>
            <span className="tw:text-[13px] tw:font-bold" style={{ color: 'var(--purple-800, #6A2F94)' }}>{ganhas} de {total} conquistas desbloqueadas</span>
          </span>
        </section>
      )}

      {recente && (
        <button type="button" onClick={() => setAberta(recente)} className="tw:flex tw:cursor-pointer tw:items-center tw:gap-3 tw:rounded-[20px] tw:px-3.5 tw:py-3 tw:text-left"
          style={{ border: '2px solid var(--yellow-500, #FFC800)', boxShadow: '0 4px 0 var(--yellow-600, #E5A800)', background: 'var(--yellow-50, #FFF9E0)', fontFamily: 'inherit', color: 'inherit' }}>
          <BadgeConquista {...visualConquista(recente.id)} estado="acesa" tamanho={64} titulo={recente.nome} />
          <span className="tw:flex tw:flex-1 tw:flex-col tw:gap-0.5">
            <span className="tw:text-xs tw:font-extrabold tw:uppercase tw:tracking-[0.08em]" style={{ color: 'var(--yellow-800, #7A5900)' }}>Em destaque · mais recente</span>
            <span className="tw:text-lg tw:font-black" style={{ color: 'var(--text-heading)' }}>{recente.nome}</span>
            <span className="tw:text-[13px] tw:font-bold">{recente.descricao}{recente.cristais ? ` · +${recente.cristais} cristais` : ''}</span>
          </span>
        </button>
      )}

      {cats.length > 2 && (
        <div role="tablist" aria-label="Filtrar por categoria" className="tw:-mx-1 tw:flex tw:gap-2 tw:overflow-x-auto tw:px-1 tw:pb-1">
          {cats.map(c => {
            const on = c === cat;
            return (
              <button key={c} type="button" role="tab" aria-selected={on} onClick={() => setCat(c)}
                className="tw:h-9 tw:shrink-0 tw:cursor-pointer tw:rounded-full tw:px-3.5 tw:text-[13px] tw:font-extrabold"
                style={{ border: `2px solid ${on ? 'var(--color-secondary)' : 'var(--border-default)'}`, background: on ? 'var(--blue-50)' : 'var(--surface-card)', color: on ? 'var(--blue-800)' : 'var(--text-secondary)', fontFamily: 'inherit' }}>
                {c}
              </button>
            );
          })}
        </div>
      )}

      <ul className="tw:m-0 tw:grid tw:list-none tw:grid-cols-3 tw:gap-2.5 tw:p-0 tw:sm:grid-cols-4">
        {ordem.map(c => (
          <li key={c.id}>
            <button type="button" onClick={() => setAberta(c)} aria-label={`${c.nome}, ${c.em ? 'conquistada' : 'bloqueada'}`}
              className="tw:flex tw:h-full tw:w-full tw:cursor-pointer tw:flex-col tw:items-center tw:gap-1.5 tw:rounded-[18px] tw:px-1 tw:pb-3 tw:pt-2.5 tw:text-center tw:focus-visible:outline-2"
              style={{ border: '2px solid var(--border-default)', background: 'var(--surface-card)', fontFamily: 'inherit', color: 'inherit' }}>
              <BadgeConquista {...visualConquista(c.id)} estado={c.em ? 'acesa' : 'apagada'} tamanho={72} titulo={c.nome} />
              <span className="tw:text-[13px] tw:font-extrabold tw:leading-[17px]" style={{ color: c.em ? 'var(--text-heading)' : 'var(--text-secondary)' }}>{c.nome}</span>
            </button>
          </li>
        ))}
        {secretas > 0 && cat === 'Todas' && (
          <li className="tw:flex tw:flex-col tw:items-center tw:gap-1.5 tw:rounded-[18px] tw:px-1 tw:pb-3 tw:pt-2.5 tw:text-center" style={{ border: '2px dashed var(--border-default)' }}>
            <BadgeConquista icone="segredo" nivel={1} paleta="roxo" estado="apagada" tamanho={72} titulo="Secreta" />
            <span className="tw:text-[13px] tw:font-extrabold tw:leading-[17px]" style={{ color: 'var(--text-secondary)' }}>Secreta{secretas > 1 ? ` (${secretas})` : ''}</span>
          </li>
        )}
      </ul>
      <Dialog open={!!aberta} onOpenChange={o => { if (!o) setAberta(null); }}>
        {aberta && v && (
          <DialogContent className="tw:sm:max-w-md">
            <DialogHeader className="tw:items-center tw:text-center">
              <BadgeConquista {...v} estado={aberta.em ? 'acesa' : 'apagada'} tamanho={128} titulo={aberta.nome} />
              <DialogTitle>{aberta.nome}</DialogTitle>
              <DialogDescription>{aberta.descricao}</DialogDescription>
              <p className="tw:m-0 tw:text-sm tw:text-muted-foreground">
                {aberta.em ? `Conquistada em ${new Date(aberta.em).toLocaleDateString('pt-BR')}` : 'Ainda não conquistada'}
                {aberta.cristais ? ` · +${aberta.cristais} cristais` : ''}
              </p>
            </DialogHeader>
            <div className="tw:flex tw:justify-center tw:gap-8">
              {(['acesa', 'apagada'] as const).map(e => (
                <figure key={e} className="tw:m-0 tw:flex tw:flex-col tw:items-center tw:gap-1">
                  <BadgeConquista {...v} estado={e} tamanho={72} titulo={aberta.nome} />
                  <figcaption className="tw:text-xs tw:font-semibold tw:text-muted-foreground">{e === 'acesa' ? 'Conquistada' : 'Bloqueada'}</figcaption>
                </figure>
              ))}
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
