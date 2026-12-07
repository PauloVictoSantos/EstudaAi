// Todos os ícones centrais dos emblemas, por nome (o mesmo nome de IconeEmblema em ../config).
import type { IconeEmblema } from '../config';
import type { DesenhoIcone } from './tipos';
import { balao, caneta, capelo, celular, codigo, fracao, livro, microfone, prancheta } from './estudo';
import { calendario, chama, ciclo, lua, raio, sol } from './tempo';
import { bandeira, bussola, carimbo, coroa, espadas, frasco, inseto, medalha, play, radar, segredo, trofeu } from './premio';

export const ICONES: Record<IconeEmblema, DesenhoIcone> = {
  bussola, livro, balao, radar, play, codigo, prancheta, frasco, carimbo, bandeira, microfone, medalha, trofeu, celular,
  chama, calendario, sol, lua, raio, coroa, espadas, fracao, caneta, inseto, capelo, ciclo, segredo,
};
export type { CoresIcone, DesenhoIcone } from './tipos';
