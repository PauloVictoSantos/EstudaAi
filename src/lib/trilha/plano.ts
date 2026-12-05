// Plano do dia (seção 11.3). Função pura: o servidor junta os dados e chama montarPlano.
import { MATERIAS, RODIZIO_INGLES, type Materia } from './materias';
import { diaDaSemana, XP } from '@/lib/gamificacao/regras';
import { xpLicaoPerfeita } from '@/lib/gamificacao/economia';
import { SEGUNDOS_POR_ITEM, TETO_DIA_RUIM, TETO_REVISAO } from './srs';

export interface ProximaLicao { id: string; titulo: string; minutos: number }
export interface PlanoInput {
  dia: string; folga: number | null; orcamentoMin: number; diaRuim: boolean; favorita: Materia;
  ordem: readonly Materia[]; revisaoPendente: number; palavrasNovas: number;
  proximas: Partial<Record<Materia, ProximaLicao | null>>;
  licoesHoje: Partial<Record<Materia, number>>; licoesSemana: Partial<Record<Materia, number>>;
  chefoes: { moduloId: string; titulo: string; materia: Materia }[];
  feitos: { revisao: boolean; ingles: boolean; vocabulario: boolean };
  /** Modo maratona: depois de uma lição, a próxima da mesma matéria continua no plano. */
  maratona?: boolean;
}
export interface Cartao {
  id: string; tipo: 'revisao' | 'licao' | 'ingles' | 'vocabulario' | 'chefao'; materia: Materia | null;
  titulo: string; subtitulo: string; minutos: number; xp: number; href: string; feito: boolean; itens?: number;
}

export function montarPlano(p: PlanoInput) {
  const semana = diaDaSemana(p.dia), folga = p.folga != null && semana === p.folga;
  const cartoes: Cartao[] = [];
  const teto = p.diaRuim ? TETO_DIA_RUIM : TETO_REVISAO;
  const itens = Math.min(p.revisaoPendente, teto);
  if (itens > 0 || p.feitos.revisao) {
    cartoes.push({ id: 'revisao', tipo: 'revisao', materia: null, titulo: 'Revisão', subtitulo: p.feitos.revisao && !itens ? 'fila zerada' : `${itens} ${itens === 1 ? 'item' : 'itens'}`,
      minutos: Math.max(1, Math.ceil((itens * SEGUNDOS_POR_ITEM) / 60)), xp: XP.revisaoZerada, href: `/revisao${p.diaRuim ? '?dia_ruim=1' : ''}`, feito: p.feitos.revisao && !itens, itens });
  }
  const licao = (m: Materia): Cartao | null => {
    const feitas = p.licoesHoje[m] ?? 0, prox = p.proximas[m];
    if (feitas > 0 && p.maratona && prox) return { id: `licao-${m}`, tipo: 'licao', materia: m, titulo: `${MATERIAS[m].nome} · L${Number(prox.id.split('-')[3])}`, subtitulo: `${prox.titulo} · ${feitas} ${feitas === 1 ? 'feita' : 'feitas'} hoje`, minutos: prox.minutos, xp: xpLicaoPerfeita(), href: `/licao/${prox.id}`, feito: false };
    if (feitas > 0) return { id: `licao-${m}`, tipo: 'licao', materia: m, titulo: MATERIAS[m].nome, subtitulo: 'lição de hoje concluída', minutos: 0, xp: xpLicaoPerfeita(), href: `/trilha?m=${m}`, feito: true };
    if (!prox) return null;
    return { id: `licao-${m}`, tipo: 'licao', materia: m, titulo: `${MATERIAS[m].nome} · L${Number(prox.id.split('-')[3])}`, subtitulo: prox.titulo, minutos: prox.minutos, xp: xpLicaoPerfeita(), href: `/licao/${prox.id}`, feito: false };
  };

  if (p.diaRuim) {
    const m = p.proximas[p.favorita] ? p.favorita : p.ordem.find(x => p.proximas[x]);
    const c = m ? licao(m) : null;
    if (c) cartoes.push(c);
    return fechar(cartoes, folga, p.orcamentoMin);
  }

  for (const ch of p.chefoes) cartoes.push({ id: `chefao-${ch.moduloId}`, tipo: 'chefao', materia: ch.materia, titulo: `Chefão · ${ch.titulo}`, subtitulo: '15 questões · até 3 estrelas', minutos: 12, xp: XP.chefao, href: `/chefao/${ch.moduloId}`, feito: false });

  for (const m of p.ordem) {
    if (!p.maratona && (p.licoesSemana[m] ?? 0) >= 4 && !(p.licoesHoje[m] ?? 0)) continue; // 4 lições por semana por matéria
    const c = licao(m);
    if (c) cartoes.push(c);
    if (m === 'ing') {
      if (p.palavrasNovas > 0 || p.feitos.vocabulario) cartoes.push({ id: 'vocabulario', tipo: 'vocabulario', materia: 'ing', titulo: 'Vocabulário', subtitulo: p.feitos.vocabulario ? 'palavras de hoje feitas' : `${p.palavrasNovas} palavras novas`, minutos: 3, xp: XP.cartoes10, href: '/ingles/vocabulario', feito: p.feitos.vocabulario });
      const r = RODIZIO_INGLES[semana];
      if (r && r.tipo !== 'vocabulario') cartoes.push({ id: 'ingles', tipo: 'ingles', materia: 'ing', titulo: `Inglês · ${r.titulo}`, subtitulo: r.tipo === 'conversa' ? 'texto ou voz' : r.tipo === 'audio' ? 'grave até 90 s' : '80 a 250 palavras',
        minutos: r.minutos, xp: r.tipo === 'conversa' ? XP.conversa : r.tipo === 'audio' ? XP.audio : XP.textoIngles, href: r.tipo === 'conversa' ? '/ingles' : r.tipo === 'audio' ? '/ingles/audio' : '/ingles/escrita', feito: p.feitos.ingles });
    }
  }

  // Orçamento de tempo: corta lições do fim, começando pela matéria mais adiantada na semana.
  const total = () => cartoes.filter(c => !c.feito).reduce((s, c) => s + c.minutos, 0);
  while (total() > p.orcamentoMin) {
    // na maratona as lições ficam: quem escolheu estudar mais não perde lição por causa do tempo do dia
    const cortaveis = p.maratona ? [] : cartoes.filter(c => !c.feito && c.tipo === 'licao');
    if (!cortaveis.length) {
      const extra = [...cartoes].reverse().find(c => !c.feito && (c.tipo === 'ingles' || c.tipo === 'vocabulario'));
      if (!extra) break;
      cartoes.splice(cartoes.indexOf(extra), 1);
      continue;
    }
    const alvo = cortaveis.reduce((a, c) => ((p.licoesSemana[c.materia!] ?? 0) >= (p.licoesSemana[a.materia!] ?? 0) ? c : a));
    cartoes.splice(cartoes.indexOf(alvo), 1);
  }
  return fechar(cartoes, folga, p.orcamentoMin);
}

function fechar(cartoes: Cartao[], folga: boolean, orcamento: number) {
  const pend = cartoes.filter(c => !c.feito);
  return { folga, cartoes, minutos: pend.reduce((s, c) => s + c.minutos, 0), orcamento, proximo: pend[0] ?? null, concluido: cartoes.length > 0 && pend.length === 0 };
}
