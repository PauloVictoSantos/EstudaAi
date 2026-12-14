// Fase 3 (recursos inteligentes), partes puras: pronúncia palavra a palavra, dificuldade adaptativa,
// treino personalizado e o gatilho da correção semântica.
import { describe, expect, it } from 'vitest';
import { avaliarPronuncia } from './pronuncia';
import { nivelAlvo, ordenarPorNivel, vagasPorHabilidade } from './adaptativo';
import { avaliar, normalizarSemantica } from './publico';
import { ExercicioArquivo } from './conteudo';
import type { ExercicioDoc } from './db';

describe('Fase 3: pronúncia palavra a palavra', () => {
  it('tudo reconhecido: 100%, nada a treinar', () => {
    expect(avaliarPronuncia('I live in Brazil', 'I live in Brazil.')).toMatchObject({ nota: 100, treinar: [] });
  });
  it('marca a palavra que o reconhecimento não entendeu', () => {
    const a = avaliarPronuncia('I leave in Brazil', 'I live in Brazil.');
    expect(a.palavras.map(p => p.ok)).toEqual([true, false, true, true]);
    expect(a.nota).toBe(75);
    expect(a.treinar).toEqual(['live']);
  });
  it('ignora maiúsculas, pontuação e acentos; dígitos valem o número por extenso', () => {
    expect(avaliarPronuncia("it's 3 o'clock", "It's three o'clock!").nota).toBe(100);
  });
  it('palavras a mais não tiram nota; ordem trocada tira', () => {
    expect(avaliarPronuncia('um I live in uh Brazil', 'I live in Brazil').nota).toBe(100);
    expect(avaliarPronuncia('Brazil in live I', 'I live in Brazil').nota).toBe(25);
  });
  it('nada dito: 0%', () => {
    expect(avaliarPronuncia('', 'Hello').nota).toBe(0);
  });
});

describe('Fase 3: desafios adaptativos', () => {
  it('nível-alvo pelas últimas 10 tentativas', () => {
    expect(nivelAlvo([])).toBe(2);
    expect(nivelAlvo([true, true])).toBe(2);
    expect(nivelAlvo(Array(10).fill(true))).toBe(5);
    expect(nivelAlvo(Array(10).fill(false))).toBe(1);
    expect(nivelAlvo([true, false, true, false, true, false])).toBe(3);
    expect(nivelAlvo([...Array(10).fill(false), ...Array(10).fill(true)])).toBe(5); // só as recentes contam
  });
  it('ordena pela distância até o alvo, sorteando dentro do mesmo nível', () => {
    const xs = [1, 2, 3, 4, 5, 3].map((dificuldade, i) => ({ id: i, dificuldade }));
    const o = ordenarPorNivel(xs, 3, a => a.reverse());
    expect(o.map(x => x.dificuldade)).toEqual([3, 3, 4, 2, 5, 1]);
    expect(o.slice(0, 2).map(x => x.id)).toEqual([5, 2]); // empate: a ordem sorteada
  });
  it('treino personalizado reparte as vagas entre as habilidades fracas', () => {
    expect(vagasPorHabilidade(['a', 'b'], 5)).toEqual(['a', 'b', 'a', 'b', 'a']);
    expect(vagasPorHabilidade([], 5)).toEqual([]);
  });
});

describe('Fase 3: correção semântica (gatilho)', () => {
  const doc = (x: Record<string, unknown>): ExercicioDoc => {
    const e = ExercicioArquivo.parse({ id: 'ing-1-01-01-e1', etapa: 1, dificuldade: 2, habilidade: 'ing.a1.to-be', explicacao: 'x', dicas: ['d1', 'd2'], tipo: 'lacuna', enunciado: 'Traduza "Eu estou cansado": ___', respostas: ["I'm tired", 'I am tired'], ...x });
    return { _id: e.id, licaoId: 'ing-1-01-01', moduloId: 'ing-1-01', materia: 'ing', habilidade: e.habilidade, tipo: 'lacuna', etapa: 1, dificuldade: 2, publico: { enunciado: e.enunciado, formato: e.formato }, gabarito: { respostas: e.respostas, semantica: e.semantica }, explicacao: e.explicacao, dicas: [], status: 'publicado', flagged: false } as unknown as ExercicioDoc;
  };
  it('resposta exata: corrige sem IA', () => {
    expect(avaliar(doc({ semantica: true }), 1, { valor: 'I am tired' })).toMatchObject({ correto: true });
    expect(avaliar(doc({ semantica: true }), 1, { valor: 'I am tired' })!.precisaIA).toBeUndefined();
  });
  it('a exata recusou e a lacuna é semântica: pede a IA (mas já vem com correto=false, para o modo offline)', () => {
    expect(avaliar(doc({ semantica: true }), 1, { valor: "I'm feeling tired" })).toMatchObject({ correto: false, precisaIA: true });
  });
  it('lacuna comum e resposta vazia nunca pedem IA', () => {
    expect(avaliar(doc({}), 1, { valor: "I'm feeling tired" })!.precisaIA).toBeUndefined();
    expect(avaliar(doc({ semantica: true }), 1, { valor: '  ' })!.precisaIA).toBeUndefined();
  });
  it('o arquivo só aceita semantica em lacuna/corrigir de texto', () => {
    expect(ExercicioArquivo.safeParse({ id: 'mat-1-01-01-e1', etapa: 1, dificuldade: 1, habilidade: 'mat.nat.operacoes', explicacao: 'x', dicas: ['d1', 'd2'], tipo: 'numerica', enunciado: '1+1', resposta: 2, semantica: true }).error?.issues.map(i => i.path[0])).toEqual(['semantica']);
    expect(ExercicioArquivo.safeParse({ id: 'mat-1-01-01-e1', etapa: 1, dificuldade: 1, habilidade: 'mat.nat.operacoes', explicacao: 'x', dicas: ['d1', 'd2'], tipo: 'lacuna', formato: 'expressao', enunciado: '___', respostas: ['x'], semantica: true }).error?.issues.map(i => i.path[0])).toEqual(['semantica']);
    expect(ExercicioArquivo.safeParse({ id: 'por-1-01-01-e1', etapa: 1, dificuldade: 1, habilidade: 'mat.nat.operacoes', explicacao: 'x', dicas: ['d1', 'd2'], tipo: 'corrigir', enunciado: 'Corrija', texto: 'nós vai', respostas: ['nós vamos'], semantica: true }).success).toBe(true);
  });
  it('a chave do cache ignora caixa, acento e pontuação', () => {
    expect(normalizarSemantica("  I'm  Feeling, TIRED! ")).toBe('i m feeling tired');
    expect(normalizarSemantica('Você está')).toBe('voce esta');
  });
});
