// Fase 1 da expansão: registro de trilhas/áreas, tipos novos de questão e explicação estruturada.
import { describe, expect, it } from 'vitest';
import { AREAS, areaDe, idiomaDe, isMateria, MATERIA_IDS, MATERIAS, materiaDoId, MODULES_PER_TRACK, ttsLangDe } from './materias';
import { STEPS_PER_LESSON } from './coroas';
import { ExercicioArquivo, FrontmatterLicao, normalizarExercicio } from './conteudo';
import { corrigirLacuna, corrigirPares } from './correcao';
import { avaliar, exercicioPublico } from './publico';
import { blocosDaLicao, imagensDosBlocos } from './explicacao';
import { pareceIdioma } from '@/lib/fala';
import type { ExercicioDoc } from './db';

describe('trilhas e áreas', () => {
  it('9 trilhas em 7 áreas; Linguagens tem Inglês, Espanhol e Francês', () => {
    expect(MATERIA_IDS).toEqual(['mat', 'por', 'prog', 'ing', 'esp', 'fra', 'bio', 'fis', 'qui']);
    expect(AREAS.map(a => a.id)).toEqual(['mat', 'por', 'prog', 'ling', 'bio', 'fis', 'qui']);
    expect(AREAS.find(a => a.id === 'ling')!.trilhas).toEqual(['ing', 'esp', 'fra']);
    // toda trilha está em exatamente uma área
    for (const m of MATERIA_IDS) expect(AREAS.filter(a => (a.trilhas as readonly string[]).includes(m))).toHaveLength(1);
    expect(areaDe('esp').id).toBe('ling');
    expect(areaDe('bio').id).toBe('bio');
  });

  it('constantes da estrutura', () => {
    expect(STEPS_PER_LESSON).toBe(3);
    expect(MODULES_PER_TRACK).toBe(5);
  });

  it('cada trilha tem nome, nome curto, ícone e cor; línguas têm voz e bandeira', () => {
    for (const m of MATERIA_IDS) {
      const t = MATERIAS[m];
      expect(t.nome.length).toBeGreaterThan(2);
      expect(t.curto.length).toBeGreaterThan(1);
      expect(t.icone).toMatch(/^[a-z-]+$/);
    }
    expect([ttsLangDe('ing'), ttsLangDe('esp'), ttsLangDe('fra')]).toEqual(['en-US', 'es-ES', 'fr-FR']);
    expect(ttsLangDe('mat')).toBeNull();
    expect([idiomaDe('ing'), idiomaDe('esp'), idiomaDe('fra'), idiomaDe('bio')]).toEqual(['en', 'es', 'fr', 'pt']);
  });

  it('o Inglês mantém o id "ing": lições e progresso antigos continuam valendo', () => {
    expect(isMateria('ing')).toBe(true);
    expect(MATERIAS.ing.slug).toBe('ingles');
    expect(areaDe('ing').id).toBe('ling');
    expect(materiaDoId('ing-1-01-01')).toBe('ing');
    expect(materiaDoId('esp-1-02-03')).toBe('esp');
    expect(materiaDoId('qui-1-05-12-e3')).toBe('qui');
  });

  it('ids das trilhas novas passam no formato de lição', () => {
    const fm = { id: 'bio-1-01-01', titulo: 'O que é a vida', objetivos: ['x'], habilidades: ['bio.cel.organizacao'], status: 'publicado' };
    expect(FrontmatterLicao.safeParse(fm).success).toBe(true);
    expect(FrontmatterLicao.safeParse({ ...fm, id: 'xyz-1-01-01' }).success).toBe(false);
    expect(FrontmatterLicao.safeParse({ ...fm, id: 'bio-1-1-01' }).success).toBe(false);
  });
});

const base = { dificuldade: 1, habilidade: 'esp.a1.saludos', explicacao: 'Porque sim.', dicas: ['a', 'b'] };

describe('tipos de questão nos arquivos', () => {
  it('vf vira escolha Verdadeiro/Falso', () => {
    const e = ExercicioArquivo.parse({ ...base, id: 'esp-1-01-01-e1', tipo: 'vf', enunciado: '"Hola" é um cumprimento.', resposta: true });
    const n = normalizarExercicio(e);
    expect(n).toMatchObject({ tipo: 'escolha', alternativas: ['Verdadeiro', 'Falso'], correta: 0 });
    expect(normalizarExercicio({ ...e, resposta: false }).correta).toBe(1);
    expect(ExercicioArquivo.safeParse({ ...base, id: 'esp-1-01-01-e1', tipo: 'vf', enunciado: 'x' }).success).toBe(false);
  });

  it('ditado vira lacuna com áudio e exige o texto', () => {
    const e = ExercicioArquivo.parse({ ...base, id: 'fra-1-01-01-e2', tipo: 'ditado', enunciado: 'Ouça e escreva:', audio: 'Bonjour', resposta: 'Bonjour' });
    const n = normalizarExercicio(e);
    expect(n.tipo).toBe('lacuna');
    expect(n.enunciado).toContain('___');
    expect(n.respostas).toEqual(['Bonjour']);
    expect(n.audio).toBe('Bonjour');
    expect(ExercicioArquivo.safeParse({ ...base, id: 'fra-1-01-01-e2', tipo: 'ditado', enunciado: 'x', resposta: 'oi' }).success).toBe(false);
  });

  it('pares: 2 a 6, sem repetição; imagens: uma por alternativa, com alt', () => {
    const ok = { ...base, id: 'ing-1-01-01-e9', tipo: 'pares', enunciado: 'Associe', pares: [['dog', 'cachorro'], ['cat', 'gato']] };
    expect(ExercicioArquivo.safeParse(ok).success).toBe(true);
    expect(ExercicioArquivo.safeParse({ ...ok, pares: [['dog', 'cachorro'], ['dog', 'gato']] }).success).toBe(false);
    expect(ExercicioArquivo.safeParse({ ...ok, pares: [['dog', 'cachorro']] }).success).toBe(false);
    const img = { ...base, id: 'ing-1-01-01-e8', tipo: 'escolha', enunciado: 'Qual é o gato?', alternativas: ['a', 'b'], correta: 1 };
    expect(ExercicioArquivo.safeParse({ ...img, imagens: [{ emoji: '🐶', alt: 'um cachorro' }, { emoji: '🐱', alt: 'um gato' }] }).success).toBe(true);
    expect(ExercicioArquivo.safeParse({ ...img, imagens: [{ emoji: '🐶', alt: 'um cachorro' }] }).success).toBe(false);
    expect(ExercicioArquivo.safeParse({ ...img, imagem: { emoji: '🐱', alt: '' } }).success).toBe(false);
    expect(ExercicioArquivo.safeParse({ ...img, imagem: { alt: 'sem fonte' } }).success).toBe(false);
  });

  it('etapa só de 1 a 3', () => {
    const e = { ...base, id: 'esp-1-01-01-e1', tipo: 'vf', enunciado: 'x', resposta: true };
    expect(ExercicioArquivo.safeParse({ ...e, etapa: 3 }).success).toBe(true);
    expect(ExercicioArquivo.safeParse({ ...e, etapa: 4 }).success).toBe(false);
  });
});

describe('correção dos tipos novos', () => {
  const doc = (x: Partial<ExercicioDoc>): ExercicioDoc => ({
    _id: 'esp-1-01-01-e1', licaoId: 'esp-1-01-01', moduloId: 'esp-1-01', materia: 'esp', habilidade: 'esp.a1.saludos', tipo: 'escolha', dificuldade: 1,
    revisao: false, posicao: 1, publico: { dicas: [] }, gabarito: {}, explicacao: 'e', status: 'publicado', flagged: false, ...x,
  });

  it('pares: certo só com todos os pares na ordem da esquerda; a direita chega embaralhada', () => {
    const pares: [string, string][] = [['hola', 'oi'], ['adiós', 'tchau'], ['gracias', 'obrigado']];
    expect(corrigirPares(['oi', 'tchau', 'obrigado'], pares)).toBe(true);
    expect(corrigirPares(['tchau', 'oi', 'obrigado'], pares)).toBe(false);
    expect(corrigirPares(['oi', 'tchau'], pares)).toBe(false);
    const ex = doc({ tipo: 'pares', gabarito: { pares } });
    const pub = exercicioPublico(ex, 0, 42);
    expect(pub.pares!.esquerda).toEqual(['hola', 'adiós', 'gracias']);
    expect([...pub.pares!.direita].sort()).toEqual(['obrigado', 'oi', 'tchau']);
    expect(pub.pares!.direita).not.toEqual(['oi', 'tchau', 'obrigado']);
    expect(avaliar(ex, 42, { pares: ['oi', 'tchau', 'obrigado'] })!.correto).toBe(true);
    expect(avaliar(ex, 42, { pares: ['obrigado', 'tchau', 'oi'] })!.correto).toBe(false);
  });

  it('lacuna no idioma da trilha: espanhol ignora ¡¿ iniciais, francês aceita apóstrofo curvo', () => {
    expect(corrigirLacuna('Hola', ['¡Hola'], 'es')).toBe(true);
    expect(corrigirLacuna('¿Qué tal?', ['qué tal?'], 'es')).toBe(true);
    expect(corrigirLacuna('je m’appelle', ["je m'appelle"], 'fr')).toBe(true);
    expect(corrigirLacuna('je mappelle', ["je m'appelle"], 'fr')).toBe(false);
    const ex = doc({ tipo: 'lacuna', materia: 'fra', gabarito: { respostas: ["je m'appelle"] } });
    expect(avaliar(ex, 1, { valor: 'Je m’appelle' })!.correto).toBe(true);
  });

  it('mídia vai para a tela: imagem, imagens e áudio gravado', () => {
    const ex = doc({ publico: { enunciado: 'Qual?', alternativas: ['a', 'b'], dicas: [], imagem: { emoji: '🍎', alt: 'uma maçã' }, audio: 'manzana', audio_url: '/audio/esp/manzana.mp3' }, gabarito: { correta: 0 } });
    const p = exercicioPublico(ex, 0, 1);
    expect(p).toMatchObject({ imagem: { emoji: '🍎', alt: 'uma maçã' }, audio: 'manzana', audioUrl: '/audio/esp/manzana.mp3' });
  });
});

describe('explicação estruturada', () => {
  const md = `## Objetivo

- Cumprimentar em espanhol

## Por que isso importa

Porque sim.

## Explicação

### Cumprimentos

Texto 1 com ![mapa](/conteudo/esp/mapa.svg).

### Despedidas

Texto 2

\`\`\`python
## isto não é seção
\`\`\`

## Exemplos resolvidos

### Exemplo 1

Passo a passo.

### Exemplo 2

Outro.

## Erros comuns

- Dizer "buenas noches" ao chegar de dia.

## Dicas

- Use "usted" com desconhecidos.

## Vocabulário

- hola | oi | 👋 | ¡Hola, Ana! | Oi, Ana!
- manzana | maçã | /conteudo/esp/manzana.webp

## Frases de exemplo

- ¿Cómo estás? | Como você está?

## Pronúncia

O "h" é mudo.

## Falsos amigos

- exquisito | esquisito | delicioso

## Glossário

- **Cumprimento**: frase para iniciar a conversa.

## Resumo

- Hola é oi.
`;
  const b = blocosDaLicao(md, ['ignorado porque há ## Objetivo']);

  it('cada seção vira um bloco tipado, na ordem do texto', () => {
    expect(b.map(x => x.tipo)).toEqual(['objetivo', 'porQueImporta', 'secao', 'secao', 'exemplo', 'exemplo', 'erros', 'dicas', 'vocabulario', 'frases', 'pronuncia', 'falsosAmigos', 'glossario', 'resumo']);
    expect(b[0]).toEqual({ tipo: 'objetivo', itens: ['Cumprimentar em espanhol'] });
    expect(b[3]).toMatchObject({ tipo: 'secao', titulo: 'Despedidas' });
    expect((b[3] as { md: string }).md).toContain('## isto não é seção'); // cabeçalho dentro de código não quebra seção
  });

  it('vocabulário, frases, falsos amigos e glossário', () => {
    const voc = b.find(x => x.tipo === 'vocabulario')!;
    expect(voc).toEqual({ tipo: 'vocabulario', itens: [
      { palavra: 'hola', traducao: 'oi', imagem: { emoji: '👋', alt: 'hola (oi)' }, exemplo: '¡Hola, Ana!', exemploPt: 'Oi, Ana!' },
      { palavra: 'manzana', traducao: 'maçã', imagem: { src: '/conteudo/esp/manzana.webp', alt: 'manzana (maçã)' } },
    ] });
    expect(b.find(x => x.tipo === 'frases')).toEqual({ tipo: 'frases', itens: [{ frase: '¿Cómo estás?', traducao: 'Como você está?' }] });
    expect(b.find(x => x.tipo === 'falsosAmigos')).toEqual({ tipo: 'falsosAmigos', itens: [{ palavra: 'exquisito', parece: 'esquisito', significa: 'delicioso' }] });
    expect(b.find(x => x.tipo === 'glossario')).toEqual({ tipo: 'glossario', itens: [{ termo: 'Cumprimento', definicao: 'frase para iniciar a conversa.' }] });
  });

  it('imagens citadas (para o validador)', () => {
    expect(imagensDosBlocos(b).map(i => i.src).sort()).toEqual(['/conteudo/esp/manzana.webp', '/conteudo/esp/mapa.svg']);
  });

  it('lição no formato antigo continua funcionando (objetivos do frontmatter, exemplo único)', () => {
    const antigo = blocosDaLicao('## Por que isso importa\n\nX\n\n## Explicação\n\n### A\n\nY\n\n## Exemplo resolvido\n\n1. passo\n\n## Resumo\n\n- r1\n- r2\n', ['obj 1', 'obj 2']);
    expect(antigo.map(x => x.tipo)).toEqual(['objetivo', 'porQueImporta', 'secao', 'exemplo', 'resumo']);
    expect(antigo[0]).toEqual({ tipo: 'objetivo', itens: ['obj 1', 'obj 2'] });
    expect(antigo[3]).toMatchObject({ titulo: 'Exemplo resolvido', md: '1. passo' });
  });
});

describe('detecção do idioma para o botão de ouvir', () => {
  it('espanhol e francês dentro de texto em português', () => {
    expect(pareceIdioma('¡Hola! ¿Cómo estás?', 'es')).toBe(true);
    expect(pareceIdioma('Buenos días, señor', 'es')).toBe(true);
    expect(pareceIdioma('Isso é muito importante', 'es')).toBe(false);
    expect(pareceIdioma("Bonjour, je m'appelle Léa", 'fr')).toBe(true);
    expect(pareceIdioma('Você está bem?', 'fr')).toBe(false);
    expect(pareceIdioma('Good morning', 'en')).toBe(true);
  });
});
