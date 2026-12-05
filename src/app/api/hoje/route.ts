import { z } from 'zod';
import { corpo, rota } from '@/lib/api';
import { estadoJogo, novidades, progredirMissao } from '@/lib/gamificacao/motor';
import { diffDias, segundaDe, somaDias } from '@/lib/gamificacao/regras';
import { montarPlano } from '@/lib/trilha/plano';
import { palavrasNovasHoje, proximasLicoes, revisaoPendente } from '@/lib/trilha/servidor';
import { MATERIA_IDS, type Materia } from '@/lib/trilha/materias';
import { TETO_DIA_RUIM, TETO_REVISAO } from '@/lib/trilha/srs';

/** Tela "Hoje": plano do dia + estado do jogo (seção 6.5.1 e 11.3). */
export const GET = rota(async x => {
  const { c, user, dia, prefs } = x;
  const jogo = await estadoJogo(x);
  const st = await c.stats.findOne({ _id: user._id });
  const diaRuim = st?.diaRuimEm === dia;
  const [{ proximas, chefoes }, hoje, pend, palavras, semanaProg] = await Promise.all([
    proximasLicoes(x, [...new Set([...x.prefs.ordem, x.prefs.favorita])]),
    c.atividade.findOne({ userId: user._id, dia }),
    revisaoPendente(x, diaRuim ? TETO_DIA_RUIM : TETO_REVISAO),
    palavrasNovasHoje(x),
    c.progresso.find({ userId: user._id, diaConclusao: { $gte: segundaDe(dia), $lte: somaDias(segundaDe(dia), 6) } }).toArray(),
  ]);
  const licoesSemana: Partial<Record<Materia, number>> = {};
  for (const p of semanaProg) licoesSemana[p.materia] = (licoesSemana[p.materia] ?? 0) + 1;
  const plano = montarPlano({
    dia, folga: prefs.folga, orcamentoMin: prefs.orcamentoMin, diaRuim, favorita: prefs.favorita, ordem: prefs.ordem,
    revisaoPendente: pend, palavrasNovas: palavras, proximas, chefoes, licoesSemana,
    licoesHoje: hoje?.licoesPorMateria ?? {}, maratona: prefs.maratona,
    feitos: { revisao: !!hoje?.revisaoZerada, ingles: !!hoje?.inglesFeito, vocabulario: !!hoje?.vocabularioFeito },
  });
  const nov = jogo.novidades.xp ? jogo.novidades : novidades();
  if (plano.concluido) await progredirMissao(x, 'termine_plano', 1, 'inc', nov);
  // volta depois de ausência (≥ 3 dias): boas-vindas, sem sermão
  const ausente = st?.ultimoDiaAtivo ? diffDias(dia, st.ultimoDiaAtivo) : 0;
  // semanas de conteúdo pronto à frente, por matéria (regra das 4 semanas, seção 4.9)
  const folgaConteudo: Partial<Record<Materia, number>> = {};
  for (const m of MATERIA_IDS) {
    const [pub, feitas] = await Promise.all([c.licoes.countDocuments({ materia: m, status: 'publicado' }), c.progresso.countDocuments({ userId: user._id, materia: m, status: 'concluida' })]);
    folgaConteudo[m] = Math.round(((pub - feitas) / 4) * 10) / 10;
  }
  const hora = Number(new Intl.DateTimeFormat('en-GB', { timeZone: prefs.fuso, hour: '2-digit', hourCycle: 'h23' }).format(x.agora));
  return {
    saudacao: hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite',
    nome: user.nome ?? null, dia, diaRuim, plano, jogo: { ...jogo, novidades: nov }, ausente: ausente >= 3 ? ausente : 0, folgaConteudo,
    semana: { xp: hoje?.xp ?? 0 },
  };
});

/** Liga/desliga o modo "dia ruim" para hoje. */
export const POST = rota(async (x, req) => {
  const b = await corpo(req, z.object({ diaRuim: z.boolean() }));
  await x.c.stats.updateOne({ _id: x.user._id }, { $set: { diaRuimEm: b.diaRuim ? x.dia : null } });
  return { ok: true };
});
