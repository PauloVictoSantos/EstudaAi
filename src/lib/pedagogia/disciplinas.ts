// Orientação específica por disciplina, injetada no prompt de geração e de revisão.
// Só as matérias que existem em content/curriculo-1000/curriculo.json. Sem Humanas: não há matéria de Humanas no currículo.
const LINGUAS = [
  'Ensine pelo uso em contexto: diálogo curto, frase autêntica ou situação comunicativa, nunca lista solta de palavras.',
  'Trabalhe semântica e intenção comunicativa (quem fala, para quem, com que objetivo, em que registro).',
  'Gramática sempre explicada pelo efeito no sentido, com contraste entre formas que o aluno confunde (falsos cognatos, tempos verbais, preposições).',
  'Tradução e respostas abertas: liste em respostas_aceitas TODAS as formulações equivalentes válidas e dê criterios_correcao (o que é obrigatório, o que é tolerado).',
  'Distratores típicos: falso cognato, transferência literal da língua materna, registro inadequado, tempo/forma verbal errada.',
];
const CIENCIAS = [
  'Parta de um fenômeno observável e explique causa → efeito, dizendo o porquê, não só o nome do conceito.',
  'Inclua interpretação de experimento, tabela ou gráfico com dados plausíveis e unidades corretas.',
  'Sinalize simplificações didáticas como modelos ("neste nível, consideramos...").',
  'Distratores típicos: concepções alternativas conhecidas, troca de causa por efeito, unidade ou ordem de grandeza errada.',
];
const PROG = [
  'Use trechos de código curtos e executáveis; peça para prever saída, achar o bug ou completar a solução.',
  'Explique o estado das variáveis passo a passo (teste de mesa) nos exemplos resolvidos.',
  'Quando fizer sentido, compare duas soluções (legibilidade, complexidade).',
  'Distratores típicos: erro de off-by-one, confusão entre atribuição e comparação, escopo, tipo, ordem de execução.',
  'Respostas abertas de código: critérios de correção por comportamento (entradas/saídas), não por texto idêntico.',
];

export const ORIENTACOES: Record<string, string[]> = {
  subj_mat: [
    'Desenvolva cada exemplo passo a passo, justificando cada passo pela propriedade usada.',
    'Inclua interpretação do problema (o que é pedido, quais dados importam) antes do cálculo.',
    'Mostre como verificar o resultado (estimativa, operação inversa, substituição).',
    'Distratores = erros de cálculo reais: troca de operação, posição do algarismo, vai-um esquecido, sinal, unidade. O feedback diz QUAL foi o erro e como evitá-lo.',
    'Respostas numéricas: aceite formas equivalentes (1000 e 1.000; 0,5 e 1/2) em respostas_aceitas.',
  ],
  subj_ple: LINGUAS, subj_ing: LINGUAS, subj_fra: LINGUAS, subj_esp: LINGUAS,
  subj_fis: CIENCIAS, subj_qui: CIENCIAS, subj_bio: CIENCIAS,
  subj_prog: PROG, subj_logica: PROG,
};

export const orientacao = (subjectId: string) => (ORIENTACOES[subjectId] ?? []).map(l => `- ${l}`).join('\n') || '- (sem orientação específica)';
