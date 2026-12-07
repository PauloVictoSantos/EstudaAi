'use client';
// Grade de conquistas do /perfil: 4 colunas no desktop, 3 no celular, conquistadas primeiro. Tocar abre um Dialog
// com o emblema grande, a descrição e as versões acesa/apagada lado a lado.
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BadgeConquista } from './BadgeConquista';
import { visualConquista } from './config';

export interface ConquistaGrade { id: string; nome: string; descricao: string; categoria?: string; cristais?: number; em?: string | null }

export function GradeConquistas({ conquistas, secretas = 0 }: { conquistas: ConquistaGrade[]; secretas?: number }) {
  const [aberta, setAberta] = useState<ConquistaGrade | null>(null);
  const ordem = [...conquistas].sort((a, b) => Number(!!b.em) - Number(!!a.em));
  const v = aberta ? visualConquista(aberta.id) : null;

  return (
    <>
      <ul className="tw:grid tw:grid-cols-3 tw:sm:grid-cols-4 tw:gap-3 tw:list-none tw:p-0 tw:m-0">
        {ordem.map(c => (
          <li key={c.id}>
            <button type="button" onClick={() => setAberta(c)}
              className="tw:flex tw:w-full tw:flex-col tw:items-center tw:gap-1 tw:rounded-xl tw:border-0 tw:bg-transparent tw:p-2 tw:text-center tw:text-inherit tw:cursor-pointer tw:hover:bg-secondary tw:focus-visible:outline-2 tw:focus-visible:outline-ring">
              <BadgeConquista {...visualConquista(c.id)} estado={c.em ? 'acesa' : 'apagada'} tamanho={72} titulo={c.nome} />
              <span className="tw:text-[13px] tw:font-bold tw:leading-tight">{c.nome}</span>
            </button>
          </li>
        ))}
        {secretas > 0 && (
          <li className="tw:flex tw:flex-col tw:items-center tw:gap-1 tw:p-2 tw:text-center">
            <BadgeConquista icone="segredo" nivel={1} paleta="roxo" estado="apagada" tamanho={72} titulo="Secreta" />
            <span className="tw:text-[13px] tw:font-bold tw:leading-tight">Secreta{secretas > 1 ? ` (${secretas})` : ''}</span>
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
    </>
  );
}
