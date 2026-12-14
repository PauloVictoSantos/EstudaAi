// Diretor da Gota: código puro e testável. Decide o estado, o clipe e a fala; a marionete (hoje SVG + Motion,
// depois Rive) só executa. Guardas, em ordem: reduzir animações > questão aberta > mensagens desligadas >
// limite de 3 falas > marcos sempre tocam / leves sem repetir os 2 últimos > nada bloqueia o Continuar.

export type EstadoGota = 'escondida' | 'entrando' | 'discreta' | 'reagindo' | 'falando' | 'ajudando' | 'comemorando' | 'saindo' | 'dormindo' | 'acordando';
export type Ancora = 'fora' | 'cartao' | 'canto' | 'folha' | 'centro' | 'medalha' | 'barra';
export type Clipe =
  | 'quique' | 'aceno' | 'piscadela' | 'gelatina' | 'piao'
  | 'surpresaAlegria' | 'saltoDuplo' | 'giro' | 'cambalhota' | 'vooLoop' | 'comemorar' | 'orbitar'
  | 'careta' | 'incentivo' | 'pensar' | 'murcha'
  | 'vooEntrar' | 'vooSair' | 'deslocar' | 'entrar' | 'cochilo' | 'acordar'
  | 'olhar' | 'balanco' | 'quiqueLeve' | 'gelatinaLeve' | 'piscadaDupla' | 'espreguicar' | 'ocioso';
export type Humor = Partial<Record<'alegria' | 'surpresa' | 'preocupacao' | 'foco' | 'tristeza' | 'sono' | 'estrela', number>>;

export const LEVES: Clipe[] = ['quique', 'aceno', 'piscadela', 'gelatina', 'piao'];
export const OCIOSOS_CALMOS: Clipe[] = ['olhar', 'piscadaDupla', 'balanco'];
/** Duração de referência de cada clipe (ms), da biblioteca de movimentos. */
export const DURACAO: Record<Clipe, number> = {
  quique: 700, aceno: 760, piscadela: 680, gelatina: 720, piao: 820, surpresaAlegria: 1050,
  saltoDuplo: 1080, giro: 960, cambalhota: 1050, vooLoop: 1500, comemorar: 1700, orbitar: 1800,
  careta: 520, incentivo: 1000, pensar: 1550, murcha: 1000, vooEntrar: 1050, vooSair: 850, deslocar: 600, entrar: 560,
  cochilo: 2600, acordar: 1750, olhar: 2600, balanco: 2400, quiqueLeve: 800, gelatinaLeve: 900, piscadaDupla: 800, espreguicar: 1800, ocioso: 0,
};
const VARIACOES: Partial<Record<Clipe, number>> = { quique: 3, giro: 3, comemorar: 3, deslocar: 3 };
const MOVEM = new Set<Clipe>(['quique', 'piao', 'surpresaAlegria', 'saltoDuplo', 'giro', 'cambalhota', 'vooLoop', 'comemorar', 'orbitar', 'vooEntrar', 'vooSair', 'deslocar', 'acordar']);
export const LIMITE_FALAS = 3;

export type Evento =
  | { tipo: 'SESSAO_INICIO'; diasFora?: number }
  | { tipo: 'AULA_INICIO' }
  | { tipo: 'QUESTAO_ABERTA'; dificil?: boolean }
  | { tipo: 'QUESTAO_FECHADA' }
  | { tipo: 'RESPOSTA'; certa: boolean; combo: number; dificil?: boolean; errosSeguidos: number }
  | { tipo: 'DICA'; n: number }
  | { tipo: 'PARADO'; segundos: number }
  | { tipo: 'PROGRESSO'; marco: 'metade' | 'meta' }
  | { tipo: 'AULA_FIM'; melhorFato?: string }
  | { tipo: 'CONQUISTA'; nivel: string }
  | { tipo: 'OFENSIVA_ACESA' }
  | { tipo: 'INTENCAO_SAIR'; faltam: number }
  | { tipo: 'VOLTAR_A_TRILHA' }
  | { tipo: 'CONTINUAR' }
  | { tipo: 'TOQUE' }
  | { tipo: 'OCIOSO' }
  | { tipo: 'PREFS'; mensagens?: boolean; reduzirAnimacoes?: boolean };

export interface Contexto {
  estado: EstadoGota;
  questaoAberta: boolean;
  falas: number;
  ultimasLeves: Clipe[];
  ultimasVariacoes: Partial<Record<Clipe, number>>;
  marcosTocados: string[];
  errosNaQuestao: number;
  dicasNaQuestao: number;
  prefs: { mensagens: boolean; reduzido: boolean };
  /** Sorteio injetável (testes): devolve [0, 1). */
  aleatorio: () => number;
}

export interface Decisao {
  estado: EstadoGota;
  ancora: Ancora;
  clipe: Clipe;
  variacao: number;
  intensidade: number;
  humor: Humor;
  fala: string | null;
  motivo: string;
}

export function criarContexto(parcial: Partial<Contexto> = {}): Contexto {
  return {
    estado: 'escondida', questaoAberta: false, falas: 0, ultimasLeves: [], ultimasVariacoes: {}, marcosTocados: [],
    errosNaQuestao: 0, dicasNaQuestao: 0, prefs: { mensagens: true, reduzido: false }, aleatorio: Math.random, ...parcial,
  };
}

const sortear = <T,>(xs: T[], r: () => number) => xs[Math.min(xs.length - 1, Math.floor(r() * xs.length))];

/** Variação nova: só repete quando todas já saíram (aqui: nunca a mesma duas vezes seguidas). */
function variacao(ctx: Contexto, clipe: Clipe): number {
  const n = VARIACOES[clipe] ?? 2;
  const ult = ctx.ultimasVariacoes[clipe];
  const opcoes = Array.from({ length: n }, (_, i) => i).filter(i => i !== ult);
  const v = sortear(opcoes.length ? opcoes : [0], ctx.aleatorio);
  ctx.ultimasVariacoes[clipe] = v;
  return v;
}

function falar(ctx: Contexto, texto: string, sempre = false): string | null {
  if (!ctx.prefs.mensagens) return null;
  if (!sempre && ctx.falas >= LIMITE_FALAS) return null;
  ctx.falas++;
  return texto;
}

function dec(ctx: Contexto, estado: EstadoGota, ancora: Ancora, clipe: Clipe, intensidade: number, humor: Humor, fala: string | null, motivo: string): Decisao {
  ctx.estado = estado;
  // guarda 1: reduzir animações vence tudo: sem voo, giro ou salto; só expressão (deslocamentos viram fade)
  if (ctx.prefs.reduzido && MOVEM.has(clipe)) clipe = 'ocioso';
  return { estado, ancora, clipe, variacao: clipe === 'ocioso' ? 0 : variacao(ctx, clipe), intensidade, humor, fala, motivo };
}

function acerto(ctx: Contexto, ev: Extract<Evento, { tipo: 'RESPOSTA' }>): Decisao {
  const marco = ev.combo === 10 ? 'vooLoop' : ev.combo === 5 ? 'giro' : ev.combo === 3 ? 'saltoDuplo' : null;
  if (marco) {
    const chave = `combo${ev.combo}`;
    if (!ctx.marcosTocados.includes(chave)) {
      ctx.marcosTocados.push(chave);
      return dec(ctx, 'reagindo', 'folha', marco, ev.combo >= 5 ? 1 : 0.7, { alegria: 1, estrela: ev.combo >= 5 ? 1 : 0 }, null, `marco: combo ${ev.combo}`);
    }
  }
  if (ev.dificil) return dec(ctx, 'reagindo', 'folha', 'surpresaAlegria', 0.7, { surpresa: 0.6, alegria: 1 }, null, 'acerto difícil');
  const leve = sortear(LEVES.filter(l => !ctx.ultimasLeves.includes(l)), ctx.aleatorio);
  ctx.ultimasLeves = [leve, ...ctx.ultimasLeves].slice(0, 2);
  return dec(ctx, 'reagindo', 'folha', leve, 0.4, { alegria: 0.8 }, null, 'acerto leve sorteado');
}

function erro(ctx: Contexto, ev: Extract<Evento, { tipo: 'RESPOSTA' }>): Decisao {
  ctx.errosNaQuestao++;
  if (ctx.errosNaQuestao >= 3) return ajuda(ctx, '3 erros');
  if (ev.errosSeguidos >= 2) {
    const f = falar(ctx, 'Quase! Respira e tenta de novo.');
    return dec(ctx, f ? 'falando' : 'reagindo', 'folha', 'incentivo', 0.6, { alegria: 0.5, foco: 0.7 }, f, '2º erro seguido');
  }
  return dec(ctx, 'reagindo', 'folha', 'careta', 0.3, { preocupacao: 0.4 }, null, '1º erro');
}

function ajuda(ctx: Contexto, motivo: string): Decisao {
  const f = falar(ctx, 'Quer uma dica?');
  return dec(ctx, 'ajudando', 'canto', 'pensar', 0.5, { foco: 0.8 }, f, `travou: ${motivo}`);
}

const parada = (ctx: Contexto, motivo: string): Decisao => dec(ctx, 'discreta', 'canto', sortear(OCIOSOS_CALMOS, ctx.aleatorio), 0.5, {}, null, motivo);

export function decidir(ctx: Contexto, ev: Evento): Decisao | null {
  if (ev.tipo === 'PREFS') {
    if (ev.mensagens !== undefined) ctx.prefs.mensagens = ev.mensagens;
    if (ev.reduzirAnimacoes !== undefined) ctx.prefs.reduzido = ev.reduzirAnimacoes;
    return null;
  }
  if (ev.tipo === 'OCIOSO') {
    // ocioso automático a cada 6–14 s; dormindo ou comemorando não interrompe
    if (['dormindo', 'escondida', 'saindo'].includes(ctx.estado)) return null;
    return ctx.questaoAberta ? parada(ctx, 'ocioso calmo') : dec(ctx, 'discreta', 'canto', sortear(['olhar', 'balanco', 'quiqueLeve', 'gelatinaLeve', 'piscadaDupla', 'espreguicar'] as Clipe[], ctx.aleatorio), 0.5, {}, null, 'ocioso');
  }
  if (ev.tipo === 'QUESTAO_ABERTA') {
    ctx.questaoAberta = true; ctx.errosNaQuestao = 0; ctx.dicasNaQuestao = 0;
    if (ev.dificil) {
      const f = falar(ctx, 'Agora fica mais difícil.');
      if (f) return dec(ctx, 'discreta', 'canto', 'olhar', 0.3, { surpresa: 0.4 }, f, 'questão mais difícil');
    }
    return parada(ctx, 'questão aberta');
  }
  // guarda 2: questão aberta → só ociosos calmos e olhar (resposta, dica e travada passam)
  if (ctx.questaoAberta && !['RESPOSTA', 'DICA', 'PARADO', 'QUESTAO_FECHADA', 'INTENCAO_SAIR', 'AULA_FIM'].includes(ev.tipo)) {
    return ev.tipo === 'TOQUE' ? parada(ctx, 'toque com questão aberta') : null;
  }
  switch (ev.tipo) {
    case 'SESSAO_INICIO':
      if ((ev.diasFora ?? 0) >= 3) return dec(ctx, 'dormindo', 'centro', 'cochilo', 0.8, { sono: 1 }, null, `volta após ${ev.diasFora} dias`);
      return dec(ctx, 'entrando', 'cartao', 'vooEntrar', 0.6, { alegria: 0.6 }, falar(ctx, 'Bora continuar de onde parou?'), 'abriu o app');
    case 'TOQUE':
      if (ctx.estado === 'dormindo') return dec(ctx, 'acordando', 'cartao', 'acordar', 1, { surpresa: 0.5, alegria: 1 }, falar(ctx, 'Que bom te ver de novo!'), 'acordou');
      return dec(ctx, ctx.estado === 'escondida' ? 'discreta' : ctx.estado, 'cartao', sortear(LEVES, ctx.aleatorio), 0.4, { alegria: 0.7 }, null, 'toque');
    case 'AULA_INICIO':
      return dec(ctx, 'entrando', 'canto', 'deslocar', 0.6, {}, null, 'início da atividade');
    case 'QUESTAO_FECHADA':
      ctx.questaoAberta = false; return null;
    case 'RESPOSTA':
      ctx.questaoAberta = false;
      return ev.certa ? acerto(ctx, ev) : erro(ctx, ev);
    case 'DICA':
      ctx.dicasNaQuestao = ev.n;
      return ev.n >= 2 ? ajuda(ctx, '2 dicas') : parada(ctx, 'dica vista');
    case 'PARADO':
      return ev.segundos >= 60 ? ajuda(ctx, '60 s parado') : null;
    case 'PROGRESSO': {
      const chave = `progresso:${ev.marco}`;
      if (ctx.marcosTocados.includes(chave)) return null;
      ctx.marcosTocados.push(chave);
      return dec(ctx, 'reagindo', 'barra', 'deslocar', 0.6, { alegria: 0.8 }, null, `progresso: ${ev.marco}`);
    }
    case 'AULA_FIM':
      ctx.questaoAberta = false;
      return dec(ctx, 'comemorando', 'centro', 'comemorar', 1, { alegria: 1, estrela: 1 }, ev.melhorFato ? falar(ctx, ev.melhorFato, true) : null, 'fim da aula');
    case 'CONQUISTA':
      return dec(ctx, 'comemorando', 'medalha', 'orbitar', 1, { estrela: 1, alegria: 1 }, null, `conquista: ${ev.nivel}`);
    case 'OFENSIVA_ACESA':
      return dec(ctx, 'comemorando', 'barra', 'saltoDuplo', 0.7, { estrela: 1 }, falar(ctx, 'Dia de ofensiva!'), 'ofensiva acesa');
    case 'INTENCAO_SAIR':
      return dec(ctx, 'falando', 'centro', 'murcha', 0.6, { tristeza: 0.7 }, falar(ctx, `Faltam ${ev.faltam} ${ev.faltam === 1 ? 'questão' : 'questões'}…`), 'intenção de sair');
    case 'VOLTAR_A_TRILHA':
      return dec(ctx, 'saindo', 'fora', 'vooSair', 0.6, { alegria: 0.6 }, null, 'voltou à trilha');
    case 'CONTINUAR':
      return dec(ctx, 'discreta', 'canto', 'ocioso', 0.5, {}, null, 'continuar');
  }
  return null;
}
