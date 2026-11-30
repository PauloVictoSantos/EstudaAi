// Registro dos geradores paramétricos. O nome é o que vai em "gerador" no .exercicios.json.
import type { ExGerado } from './util';
import * as M from './matematica';
import * as P from './portugues';
import * as I from './ingles';
import * as G from './programacao';

type Fn = (seed: number, params?: Record<string, unknown>) => ExGerado;
export const GERADORES: Record<string, { habilidade: string; nome: string; fn: Fn }> = {
  'nat.valor_posicional': { habilidade: 'mat.nat.valor-posicional', nome: 'Valor posicional', fn: M.valorPosicional },
  'nat.ordem_operacoes': { habilidade: 'mat.nat.ordem-das-operacoes', nome: 'Ordem das operações', fn: M.ordemOperacoes },
  'nat.operacoes': { habilidade: 'mat.nat.operacoes', nome: 'Multiplicação e divisão', fn: M.multiplicacao },
  'div.mdc': { habilidade: 'mat.div.mdc-mmc', nome: 'MDC', fn: M.mdcGerador },
  'div.mmc': { habilidade: 'mat.div.mdc-mmc', nome: 'MMC', fn: M.mmcGerador },
  'div.primo': { habilidade: 'mat.div.primos', nome: 'Números primos', fn: M.primo },
  'fracoes.soma': { habilidade: 'mat.fracoes.soma', nome: 'Soma de frações', fn: M.somaFracoes },
  'fracoes.equivalente': { habilidade: 'mat.fracoes.equivalencia', nome: 'Frações equivalentes', fn: M.fracaoEquivalente },
  'fracoes.comparar': { habilidade: 'mat.fracoes.comparacao', nome: 'Comparar frações', fn: M.compararFracoes },
  'dec.fracao_decimal': { habilidade: 'mat.dec.conversao', nome: 'Fração → decimal', fn: M.fracaoDecimal },
  'pct.desconto': { habilidade: 'mat.pct.aumento-desconto', nome: 'Aumentos e descontos', fn: M.porcentagem },
  'prop.regra_de_tres': { habilidade: 'mat.prop.regra-de-tres', nome: 'Regra de três', fn: M.regraDeTres },
  'pot.potencia': { habilidade: 'mat.pot.potencias-raizes', nome: 'Potências e raízes', fn: M.potencia },
  'eq.primeiro_grau': { habilidade: 'mat.eq.primeiro-grau', nome: 'Equação do 1º grau', fn: M.equacao1 },
  'geo.area': { habilidade: 'mat.geo.area-perimetro', nome: 'Área e perímetro', fn: M.area },
  'med.conversao': { habilidade: 'mat.med.unidades', nome: 'Conversão de unidades', fn: M.conversaoUnidades },
  'por.tonicidade': { habilidade: 'por.silaba.tonicidade', nome: 'Sílaba tônica', fn: P.tonicidade },
  'por.separacao': { habilidade: 'por.silaba.separacao', nome: 'Separação silábica', fn: P.separacaoSilabica },
  'por.plural': { habilidade: 'por.classes.substantivo-plural', nome: 'Plural', fn: P.plural },
  'ing.to_be': { habilidade: 'ing.a1.to-be', nome: 'Verbo to be', fn: I.toBe },
  'ing.terceira_pessoa': { habilidade: 'ing.a1.presente-simples', nome: '3ª pessoa do presente', fn: I.terceiraPessoa },
  'ing.numeros': { habilidade: 'ing.a1.numeros', nome: 'Números por extenso', fn: I.numeros },
  'prog.saida_expressao': { habilidade: 'prog.py.operadores', nome: 'Qual é a saída? (expressões)', fn: G.saidaExpressao },
  'prog.saida_for': { habilidade: 'prog.py.lacos', nome: 'Qual é a saída? (for/range)', fn: G.saidaFor },
  'prog.saida_fatiamento': { habilidade: 'prog.py.listas', nome: 'Qual é a saída? (fatiamento)', fn: G.saidaFatiamento },
  'prog.saida_if': { habilidade: 'prog.py.condicoes', nome: 'Qual é a saída? (if/elif/else)', fn: G.saidaIf },
};

export function gerar(nome: string, seed: number, params?: Record<string, unknown>): ExGerado {
  const g = GERADORES[nome];
  if (!g) throw new Error(`Gerador desconhecido: ${nome}`);
  return g.fn(seed, params ?? {});
}
export const geradorDaHabilidade = (habilidade: string) => Object.entries(GERADORES).filter(([, g]) => g.habilidade === habilidade).map(([k]) => k);
export { hashSeed } from './util';
export type { ExGerado } from './util';
