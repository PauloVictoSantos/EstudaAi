// Catálogo fixo: conquistas (5.7), missões (5.6) e loja (5.5).

/** Contadores guardados em user_stats.contadores; as conquistas leem daqui. */
export type Contador =
  | 'licoes' | 'licoesPerfeitas' | 'licoesSemDica' | 'semDicaSeguidos' | 'semDicaRecorde' | 'revisaoZeradaSeguidos' | 'revisaoZeradaRecorde'
  | 'diasAntes7' | 'diasDepois22' | 'chefoes' | 'chefaoPerfeito' | 'redacoes' | 'maiorRedacao' | 'codigoCorrigido' | 'projetos'
  | 'conversas' | 'audios' | 'palavrasEstudadas' | 'palavras3' | 'habilidades5' | 'retornos' | 'nivel' | 'seq' | 'fracoesDominadas' | 'ano1Concluido'
  // medalhas (GAM-002): acertos na 1ª tentativa, de programação, módulos concluídos e semanas com a meta em 5 dias
  | 'acertos' | 'acertosProg' | 'modulos' | 'semanasMeta';

export type Gatilho = 'licao' | 'exercicio' | 'dia' | 'revisao' | 'chefao' | 'redacao' | 'codigo' | 'conversa' | 'palavra' | 'coroas' | 'nivel' | 'retorno';

export interface Conquista {
  id: string; nome: string; descricao: string; icone: string; categoria: string; gatilhos: Gatilho[];
  teste: (c: Partial<Record<Contador, number>>) => boolean; xp: number; cristais: number; secreta?: boolean;
}
const ge = (k: Contador, n: number) => (c: Partial<Record<Contador, number>>) => (c[k] ?? 0) >= n;

export const CONQUISTAS: Conquista[] = [
  { id: 'primeiro_passo', nome: 'Primeiro passo', descricao: 'Concluir a 1ª lição', icone: 'footprints', categoria: 'Constância', gatilhos: ['licao'], teste: ge('licoes', 1), xp: 0, cristais: 10 },
  { id: 'sequencia_7', nome: 'Semana cheia', descricao: '7 dias de sequência', icone: 'flame', categoria: 'Constância', gatilhos: ['dia'], teste: ge('seq', 7), xp: 0, cristais: 10 },
  { id: 'sequencia_30', nome: 'Hábito formado', descricao: '30 dias de sequência', icone: 'flame', categoria: 'Constância', gatilhos: ['dia'], teste: ge('seq', 30), xp: 0, cristais: 30 },
  { id: 'sequencia_100', nome: 'Centenário', descricao: '100 dias de sequência', icone: 'flame', categoria: 'Constância', gatilhos: ['dia'], teste: ge('seq', 100), xp: 0, cristais: 50 },
  { id: 'sequencia_365', nome: 'Um ano inteiro', descricao: '365 dias de sequência', icone: 'calendar', categoria: 'Constância', gatilhos: ['dia'], teste: ge('seq', 365), xp: 0, cristais: 100 },
  { id: 'madrugador', nome: 'Madrugador', descricao: 'Estudar antes das 7h em 10 dias', icone: 'sun', categoria: 'Constância', gatilhos: ['dia'], teste: ge('diasAntes7', 10), xp: 0, cristais: 20 },
  { id: 'coruja', nome: 'Coruja', descricao: 'Estudar depois das 22h em 10 dias', icone: 'moon', categoria: 'Constância', gatilhos: ['dia'], teste: ge('diasDepois22', 10), xp: 0, cristais: 20 },
  { id: 'sem_rodinhas', nome: 'Sem rodinhas', descricao: '20 exercícios seguidos sem dica', icone: 'zap', categoria: 'Domínio', gatilhos: ['exercicio'], teste: ge('semDicaRecorde', 20), xp: 0, cristais: 20 },
  { id: 'coroa_ouro', nome: 'Coroa de ouro', descricao: 'Primeira habilidade com 5 coroas', icone: 'crown', categoria: 'Domínio', gatilhos: ['coroas'], teste: ge('habilidades5', 1), xp: 0, cristais: 30 },
  { id: 'chefao_perfeito', nome: 'Chefão perfeito', descricao: '3 estrelas em um chefão', icone: 'swords', categoria: 'Domínio', gatilhos: ['chefao'], teste: ge('chefaoPerfeito', 1), xp: 0, cristais: 30 },
  { id: 'revisao_em_dia', nome: 'Revisão em dia', descricao: 'Fila zerada 7 dias seguidos', icone: 'rotate-ccw', categoria: 'Domínio', gatilhos: ['revisao'], teste: ge('revisaoZeradaRecorde', 7), xp: 0, cristais: 20 },
  { id: 'mestre_fracoes', nome: 'Mestre das frações', descricao: 'Todas as habilidades de frações com 4+ coroas', icone: 'sigma', categoria: 'Matemática', gatilhos: ['coroas'], teste: ge('fracoesDominadas', 1), xp: 0, cristais: 30 },
  { id: 'redator', nome: 'Redator', descricao: '10 redações corrigidas', icone: 'pen-line', categoria: 'Português', gatilhos: ['redacao'], teste: ge('redacoes', 10), xp: 0, cristais: 30 },
  { id: 'nota_900', nome: 'Nota 900', descricao: 'Redação com 900 pontos ou mais', icone: 'trophy', categoria: 'Português', gatilhos: ['redacao'], teste: ge('maiorRedacao', 900), xp: 0, cristais: 50 },
  { id: 'cacador_bugs', nome: 'Caçador de bugs', descricao: 'Corrigir 10 códigos que falhavam nos testes', icone: 'bug', categoria: 'Programação', gatilhos: ['codigo'], teste: ge('codigoCorrigido', 10), xp: 0, cristais: 30 },
  { id: 'primeiro_projeto', nome: 'Primeiro projeto', descricao: 'Entregar o 1º projeto de módulo', icone: 'code', categoria: 'Programação', gatilhos: ['codigo'], teste: ge('projetos', 1), xp: 0, cristais: 30 },
  { id: 'primeira_conversa', nome: 'Primeira conversa', descricao: 'Concluir 1 conversa em inglês', icone: 'message-circle', categoria: 'Inglês', gatilhos: ['conversa'], teste: ge('conversas', 1), xp: 0, cristais: 10 },
  { id: 'tagarela', nome: 'Tagarela', descricao: '50 conversas em inglês', icone: 'message-circle', categoria: 'Inglês', gatilhos: ['conversa'], teste: ge('conversas', 50), xp: 0, cristais: 50 },
  { id: 'palavras_500', nome: '500 palavras', descricao: '500 palavras com 3+ coroas', icone: 'languages', categoria: 'Inglês', gatilhos: ['palavra'], teste: ge('palavras3', 500), xp: 0, cristais: 50 },
  { id: 'ngsl_completa', nome: 'NGSL completa', descricao: 'As 2.809 palavras da NGSL estudadas', icone: 'book-open', categoria: 'Inglês', gatilhos: ['palavra'], teste: ge('palavrasEstudadas', 2809), xp: 0, cristais: 100 },
  { id: 'ano1_concluido', nome: 'Ano 1 concluído', descricao: 'Todos os módulos do Ano 1 de uma matéria', icone: 'graduation-cap', categoria: 'Marco', gatilhos: ['chefao'], teste: ge('ano1Concluido', 1), xp: 0, cristais: 100 },
  { id: 'de_volta', nome: 'De volta ao jogo', descricao: 'Voltar depois de 7+ dias parado e cumprir 3 dias seguidos', icone: 'rotate-cw', categoria: 'Volta', gatilhos: ['retorno'], teste: ge('retornos', 1), xp: 0, cristais: 20 },
  { id: 'lenda', nome: 'Lenda', descricao: 'Chegar ao nível 50', icone: 'medal', categoria: 'Secreta', gatilhos: ['nivel'], teste: ge('nivel', 50), xp: 0, cristais: 100, secreta: true },
];
export const conquista = (id: string) => CONQUISTAS.find(c => c.id === id);

// ---------- missões ----------
export interface Missao { id: string; titulo: string; alvo: number; xp: number; cristais: number; tipo: 'diaria' | 'semanal'; requer?: 'revisao' | 'conversa' }
export const MISSOES_DIARIAS: Missao[] = [
  { id: 'acerte_5_seguidos', titulo: 'Acerte 5 seguidos', alvo: 5, xp: 10, cristais: 5, tipo: 'diaria' },
  { id: 'zere_revisao', titulo: 'Zere a revisão', alvo: 1, xp: 10, cristais: 5, tipo: 'diaria', requer: 'revisao' },
  { id: 'licao_sem_dica', titulo: 'Faça uma lição sem usar dica', alvo: 1, xp: 15, cristais: 5, tipo: 'diaria' },
  { id: 'fale_ingles', titulo: 'Mande 8 falas numa conversa em inglês', alvo: 8, xp: 15, cristais: 5, tipo: 'diaria', requer: 'conversa' },
  { id: 'antes_das_8', titulo: 'Estude antes das 8h', alvo: 1, xp: 10, cristais: 5, tipo: 'diaria' },
  { id: 'termine_plano', titulo: 'Termine o plano do dia', alvo: 1, xp: 20, cristais: 10, tipo: 'diaria' },
  { id: 'duas_licoes', titulo: 'Conclua 2 lições', alvo: 2, xp: 15, cristais: 5, tipo: 'diaria' },
];
export const DESAFIOS_SEMANAIS: Missao[] = [
  { id: 'semana_meta_5', titulo: 'Cumpra a meta 5 dias', alvo: 5, xp: 100, cristais: 30, tipo: 'semanal' },
  { id: 'semana_chefao', titulo: 'Vença um chefão', alvo: 1, xp: 100, cristais: 30, tipo: 'semanal' },
  { id: 'semana_redacao', titulo: 'Envie 1 redação', alvo: 1, xp: 100, cristais: 30, tipo: 'semanal' },
  { id: 'semana_32_palavras', titulo: 'Aprenda 32 palavras', alvo: 32, xp: 100, cristais: 30, tipo: 'semanal' },
];
export const missao = (id: string) => [...MISSOES_DIARIAS, ...DESAFIOS_SEMANAIS].find(m => m.id === id);

// ---------- loja ----------
import { PRECOS_LOJA as P } from './economyConfig';

export interface ItemLoja { id: string; nome: string; tipo: 'protetor' | 'tema' | 'moldura'; preco: number; descricao: string; cor?: string; nivel?: number }
export const LOJA: ItemLoja[] = [
  { id: 'protetor', nome: 'Congelamento da ofensiva', tipo: 'protetor', preco: P.protetor, descricao: 'Protege sua ofensiva se você faltar um dia (usado sozinho). Guarde até 2.' },
  { id: 'moldura_neon', nome: 'Moldura neon', tipo: 'moldura', preco: P.moldura_neon, descricao: 'Moldura de avatar.', cor: '#22d3ee' },
  { id: 'moldura_floresta', nome: 'Moldura floresta', tipo: 'moldura', preco: P.moldura_floresta, descricao: 'Moldura de avatar.', cor: '#16a34a' },
  { id: 'tema_oceano', nome: 'Tema oceano', tipo: 'tema', preco: P.tema_oceano, descricao: 'Troca a cor de destaque do app.', cor: '#0369a1' },
  { id: 'tema_por_do_sol', nome: 'Tema pôr do sol', tipo: 'tema', preco: P.tema_por_do_sol, descricao: 'Troca a cor de destaque do app.', cor: '#c2410c' },
  // recompensas de nível (não estão à venda)
  { id: 'moldura_bronze', nome: 'Moldura bronze', tipo: 'moldura', preco: 0, descricao: 'Nível 5 · Aprendiz', cor: '#b45309', nivel: 5 },
  { id: 'moldura_prata', nome: 'Moldura prata', tipo: 'moldura', preco: 0, descricao: 'Nível 10 · Estudante', cor: '#94a3b8', nivel: 10 },
  { id: 'moldura_ouro', nome: 'Moldura ouro', tipo: 'moldura', preco: 0, descricao: 'Nível 20 · Dedicado', cor: '#eab308', nivel: 20 },
  { id: 'tema_veterano', nome: 'Tema veterano', tipo: 'tema', preco: 0, descricao: 'Nível 30 · Veterano', cor: '#7c3aed', nivel: 30 },
  { id: 'moldura_animada', nome: 'Moldura animada', tipo: 'moldura', preco: 0, descricao: 'Nível 40 · Mestre', cor: 'conic-gradient(#f59e0b,#ec4899,#8b5cf6,#f59e0b)', nivel: 40 },
];
export const itemLoja = (id: string) => LOJA.find(i => i.id === id);
