import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { compareSpeech, dicaPronuncia, normalizarFala } from './compare';
import { limites, speechConfig } from './config';
import { escutar, type ReconhecedorLike } from './escuta';
import { avaliar } from '@/lib/trilha/publico';
import type { ExercicioDoc } from '@/lib/trilha/db';

describe('compareSpeech: normalização', () => {
  it('ignora maiúsculas, pontuação e apóstrofos tipográficos', () => {
    expect(normalizarFala('Good evening! How are you?')).toBe('good evening how are you');
    expect(compareSpeech('I’m from Brazil', "I'm from Brazil.").accepted).toBe(true);
  });
  it('expande contrações dos dois lados', () => {
    expect(compareSpeech('I am not tired', "I'm not tired.").accepted).toBe(true);
    expect(compareSpeech("she isn't at home", 'She is not at home.').accepted).toBe(true);
    expect(compareSpeech("they're from Mexico", 'They are from Mexico.').score).toBe(1);
  });
  it('números por extenso e algarismos', () => {
    expect(compareSpeech('I am 14 years old', "I'm fourteen years old.").accepted).toBe(true);
    expect(compareSpeech('the bus leaves at 21', 'The bus leaves at twenty-one.').score).toBe(1);
    expect(compareSpeech('tengo 31 años', 'Tengo treinta y un años.', { idioma: 'es' }).score).toBe(1);
    expect(compareSpeech('j ai 21 ans', "J'ai vingt et un ans.", { idioma: 'fr' }).score).toBe(1);
  });
  it('acentos, ñ, ç e elisão do francês não quebram as palavras', () => {
    expect(normalizarFala('¿Cómo está? Año, mañana', 'es')).toBe('como esta ano manana');
    expect(compareSpeech('ça va très bien', 'Ça va très bien !', { idioma: 'fr' }).score).toBe(1);
    expect(compareSpeech('sa va tres bien', 'Ça va très bien !', { idioma: 'fr' }).accepted).toBe(true); // reconhecedor sem acento
    expect(compareSpeech("l'ami de Paul", "L'ami de Paul.", { idioma: 'fr' }).score).toBe(1);
    expect(compareSpeech('el niño está en el jardín', 'El niño está en el jardín.', { idioma: 'es' }).accepted).toBe(true);
  });
  it('homófonos comuns', () => {
    expect(compareSpeech('there house is big', 'Their house is big.').score).toBe(1);
    expect(compareSpeech('I have 2 cats', 'I have two cats.').score).toBe(1);
    expect(compareSpeech('I want to go', 'I want too go').score).toBe(1);
    expect(compareSpeech('c est son livre', 'Ce sont son livre', { idioma: 'fr' }).accepted).toBe(false);
  });
  it('ignora palavras de preenchimento e repetições', () => {
    expect(compareSpeech('uh I I am um from Brazil', "I'm from Brazil.").score).toBe(1);
    expect(compareSpeech('euh je suis brésilien', 'Je suis brésilien.', { idioma: 'fr' }).score).toBe(1);
  });
});

describe('compareSpeech: aceite e limites', () => {
  it('aceita frase quase igual e recusa outra frase', () => {
    expect(compareSpeech('good evening how are', 'Good evening! How are you?').accepted).toBe(true);
    expect(compareSpeech('good morning', 'Good evening! How are you?').accepted).toBe(false);
    expect(compareSpeech('', 'Hello').accepted).toBe(false);
  });
  it('usa a melhor alternativa e a melhor resposta aceita', () => {
    const r = compareSpeech(['I fink so', 'I think so'], 'I think so.');
    expect(r.accepted).toBe(true);
    expect(r.bestAlternative).toBe('I think so');
    const m = compareSpeech('my name is Ana', ["I'm Ana.", 'My name is Ana.']);
    expect(m.bestExpected).toBe('My name is Ana.');
    expect(m.score).toBe(1);
  });
  it('marca palavras certas, quase e faltando', () => {
    const r = compareSpeech('I fink so', 'I think so.');
    expect(r.words.map(w => w.estado)).toEqual(['ok', 'quase', 'ok']);
    expect(r.nearWords).toEqual(['think']);
    const f = compareSpeech('where is', 'Where is the bathroom?');
    expect(f.missingWords).toEqual(['the', 'bathroom']);
    expect(f.accepted).toBe(false);
  });
  it('rigor e dificuldade mudam os limites', () => {
    expect(limites('tolerante', 1).frase).toBeLessThan(limites('normal', 2).frase);
    expect(limites('rigido', 3).frase).toBeGreaterThan(limites('normal', 2).frase);
    const ouvido = 'my brother is a enginer', alvo = 'My brother is an engineer.';
    expect(compareSpeech(ouvido, alvo, { rigor: 'tolerante', dificuldade: 1 }).accepted).toBe(true);
    expect(compareSpeech(ouvido, alvo, { rigor: 'rigido', dificuldade: 3 }).accepted).toBe(false);
  });
  it('frase muito comprida não passa só pelas palavras-chave', () => {
    expect(compareSpeech('hello my name is Bia and I like pizza and soccer and music a lot', 'Hello!').accepted).toBe(false);
  });
  it('dica de pronúncia específica', () => {
    expect(dicaPronuncia(compareSpeech('I fink so', 'I think so and you'), 'en')).toMatch(/think.*th/);
    expect(dicaPronuncia(compareSpeech('el pero', 'El perro', { idioma: 'es' }), 'es')).toMatch(/perro/);
  });
});

describe('avaliar (servidor e aparelho): tipo falar', () => {
  const ex = (materia: string, frase: string, respostas?: string[]) => ({
    _id: 'x', tipo: 'falar', materia, habilidade: 'h', dificuldade: 1, publico: { enunciado: 'Fale', frase }, gabarito: { respostas },
  }) as unknown as ExercicioDoc;
  it('corrige em espanhol com acentos e com as alternativas', () => {
    expect(avaliar(ex('esp', '¿Dónde está la estación?'), 1, { valor: 'donde esta la estacion' })!.correto).toBe(true);
    expect(avaliar(ex('esp', 'Buenos días.'), 1, { valor: 'buenas noches', alternativas: ['buenos días'] })!.correto).toBe(true);
  });
  it('aceita as respostas extras do conteúdo', () => {
    expect(avaliar(ex('ing', "I'm Leo.", ['My name is Leo.']), 1, { valor: 'my name is Leo' })!.correto).toBe(true);
  });
  it('pular não conta como erro', () => {
    expect(avaliar(ex('ing', 'Hello.'), 1, { pular: true })!.correto).toBeNull();
  });
});

// ---------- captação com reconhecedor falso ----------

class Falso implements ReconhecedorLike {
  lang = ''; continuous = false; interimResults = false; maxAlternatives = 1; processLocally?: boolean = false;
  onresult: ReconhecedorLike['onresult'] = null; onerror: ReconhecedorLike['onerror'] = null; onend: ReconhecedorLike['onend'] = null; onstart: (() => void) | null = null;
  inicios = 0; parado = false;
  start() { this.inicios++; this.parado = false; queueMicrotask(() => this.onstart?.()); }
  stop() { this.parado = true; setTimeout(() => this.onend?.(), 100); }
  abort() { this.parado = true; }
  dizer(...alts: string[][]) {
    const results = alts.map(a => Object.assign(a.map(t => ({ transcript: t })), { isFinal: true }));
    this.onresult?.({ results });
  }
}

describe('escutar: tempos e reinício', () => {
  let t = 0;
  beforeEach(() => { vi.useFakeTimers(); t = 0; });
  afterEach(() => { vi.useRealTimers(); });
  const agora = () => t;
  const avancar = async (ms: number) => { for (let i = 0; i < ms; i += 50) { t += 50; await vi.advanceTimersByTimeAsync(50); } };

  it('configura contínuo, parciais e várias alternativas', () => {
    const f = new Falso();
    escutar({ lang: 'fr-FR', criar: () => f, agora });
    expect(f.lang).toBe('fr-FR'); expect(f.continuous).toBe(true); expect(f.interimResults).toBe(true);
    expect(f.maxAlternatives).toBeGreaterThanOrEqual(3);
  });
  it('sem fala em 5 s: "nada" (não é erro)', async () => {
    const f = new Falso();
    const s = escutar({ lang: 'en-US', criar: () => f, agora, nivel: () => 0.001 });
    await avancar(speechConfig.tempos.semFalaMs + 100);
    expect((await s.promessa).tipo).toBe('nada');
  });
  it('fim automático depois de 1,2 s de silêncio, com todas as alternativas', async () => {
    const f = new Falso();
    let nv = 0.001;
    const s = escutar({ lang: 'en-US', criar: () => f, agora, nivel: () => nv });
    await avancar(300); nv = 0.1; await avancar(600);
    f.dizer(['I think so', 'I fink so']);
    nv = 0.001;
    await avancar(speechConfig.tempos.silencioFimMs + 400);
    const r = await s.promessa;
    expect(r.tipo).toBe('ok');
    if (r.tipo === 'ok') { expect(r.alternativas).toEqual(['I think so', 'I fink so']); expect(r.resultadoMs).toBeLessThan(1000); }
  });
  it('para no tempo máximo de 10 s', async () => {
    const f = new Falso();
    const s = escutar({ lang: 'en-US', criar: () => f, agora, nivel: () => 0.2 });
    await avancar(500); f.dizer(['blah']);
    await avancar(speechConfig.tempos.maxFalaMs + 1000);
    expect((await s.promessa).tipo).toBe('ok');
    expect(f.parado).toBe(true);
  });
  it('reinicia sozinho se o reconhecedor parar no meio (até 2 vezes) e junta os trechos', async () => {
    const f = new Falso();
    let nv = 0.2;
    const s = escutar({ lang: 'en-US', criar: () => f, agora, nivel: () => nv });
    await avancar(300); f.dizer(['good evening']);
    f.onend?.(); // parou sozinho
    expect(f.inicios).toBe(2);
    f.dizer(['how are you']);
    nv = 0.001;
    await avancar(speechConfig.tempos.silencioFimMs + 400);
    const r = await s.promessa;
    expect(r.tipo === 'ok' && r.texto).toBe('good evening how are you');
    expect(r.tipo === 'ok' && r.reinicios).toBe(1);
  });
  it('permissão negada e falta de suporte viram erro com código (a tela oferece digitar)', async () => {
    const f = new Falso();
    const s = escutar({ lang: 'en-US', criar: () => f, agora });
    f.onerror?.({ error: 'not-allowed' });
    expect(await s.promessa).toEqual({ tipo: 'erro', codigo: 'permissao' });
    const s2 = escutar({ lang: 'en-US', criar: () => null, agora });
    await vi.advanceTimersByTimeAsync(0);
    expect(await s2.promessa).toEqual({ tipo: 'erro', codigo: 'sem-suporte' });
  });
  it('no-speech e aborted não são erro', async () => {
    const f = new Falso();
    const s = escutar({ lang: 'en-US', criar: () => f, agora, nivel: () => 0.001 });
    f.onerror?.({ error: 'no-speech' }); f.onerror?.({ error: 'aborted' });
    await avancar(speechConfig.tempos.semFalaMs + 100);
    expect((await s.promessa).tipo).toBe('nada');
  });
  it('idioma sem reconhecimento no aparelho volta para a nuvem', async () => {
    const f = new Falso();
    const s = escutar({ lang: 'es-ES', criar: () => f, agora, local: true, nivel: () => 0.2 });
    expect(f.processLocally).toBe(true);
    f.onerror?.({ error: 'language-not-supported' });
    f.onend?.();
    expect(f.inicios).toBe(2);
    s.cancelar();
    expect((await s.promessa).tipo).toBe('cancelado');
  });
});
