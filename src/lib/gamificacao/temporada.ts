// Reset de temporada (Estratégia de Pontuação, seção 9). Usado só pelo script de administração
// scripts/reset-temporada.ts (e pelos testes). Idempotente: quem já está na temporada é pulado.
//
// Zera: XP total, nível (→ 1), XP semanal e participação na liga (→ divisão inicial), ofensiva e seus registros
// (seq, recorde, marcos, recuperação), contadores anti-farm das lições, flags moduleBonusPaid e, por padrão, os
// diamantes (decisão em aberto: --manter-diamantes os preserva).
// Preserva: itens comprados e equipados, protetores (congelamentos), preferências, conta e perfil, conquistas e o
// histórico de lições (status, precisão, nível interno da lição).
// Os livros-razão (xp_eventos, cristal_eventos) não são apagados: recebem um lançamento "reset" que zera o saldo.
import type { Db } from 'mongodb';
import type { UserDoc } from '@/lib/db';
import type { AtividadeDoc, AuditoriaDoc, EventoCristalDoc, EventoXPDoc, LigaGrupoDoc, LigaMembroDoc, ProgressoLicaoDoc, StatsDoc } from '@/lib/trilha/db';
import { lerPrefs } from '@/lib/trilha/prefs';
import * as R from './regras';
import { VERSAO_ECONOMIA } from './economia';

export interface OpcoesReset { temporada: string; dryRun: boolean; por: string; manterDiamantes?: boolean; agora?: Date }
export interface ResumoReset {
  temporada: string; dryRun: boolean; usuarios: number; resetados: number; jaNaTemporada: number; semStats: number;
  xpZerado: number; diamantesZerados: number; membrosLigaRemovidos: number;
}

/** Campos de user_stats depois do reset (o resto do documento fica como está). */
export function camposZerados(temporada: string, agora: Date, dia: string, manterDiamantes: boolean): Partial<StatsDoc> & Record<string, unknown> {
  return {
    xpTotal: 0, nivel: 1, seq: 0, seqMelhor: 0, seqAntesQuebra: null, quebraEm: null, ultimaRecuperacao: null, marcos: [],
    'contadores.seq': 0, 'contadores.nivel': 1,
    divisao: 1, modulosBonusPagos: [],
    economia: VERSAO_ECONOMIA, xpAjusteNivel: 0,
    temporada, temporadaInicioEm: agora, temporadaDia: dia, atualizadoEm: agora,
    ...(manterDiamantes ? {} : { cristais: 0 }),
  };
}

export async function resetarTemporada(d: Db, o: OpcoesReset): Promise<ResumoReset> {
  const agora = o.agora ?? new Date();
  const users = d.collection<UserDoc>('users'), stats = d.collection<StatsDoc>('user_stats');
  const atividade = d.collection<AtividadeDoc>('atividade_diaria'), progresso = d.collection<ProgressoLicaoDoc>('licao_progresso');
  const membros = d.collection<LigaMembroDoc>('liga_membros'), grupos = d.collection<LigaGrupoDoc>('liga_grupos');
  const xp = d.collection<EventoXPDoc>('xp_eventos'), cristais = d.collection<EventoCristalDoc>('cristal_eventos');
  const r: ResumoReset = { temporada: o.temporada, dryRun: o.dryRun, usuarios: 0, resetados: 0, jaNaTemporada: 0, semStats: 0, xpZerado: 0, diamantesZerados: 0, membrosLigaRemovidos: 0 };

  for await (const u of users.find({}, { projection: { _id: 1, prefs: 1 } })) {
    r.usuarios++;
    const prefs = lerPrefs(u.prefs);
    const dia = R.diaDeEstudo(agora, prefs.fuso, prefs.virada), semana = R.segundaDe(dia);
    const st = await stats.findOne({ _id: u._id });
    if (st?.temporada === o.temporada && st.temporadaInicioEm) { r.jaNaTemporada++; continue; }
    if (!st) r.semStats++;
    const xpAntes = st?.xpTotal ?? 0, diamantesAntes = o.manterDiamantes ? 0 : Math.max(0, st?.cristais ?? 0);
    const daSemana = await membros.find({ userId: u._id, semana: { $gte: semana } }).toArray();
    r.resetados++; r.xpZerado += xpAntes; r.diamantesZerados += diamantesAntes; r.membrosLigaRemovidos += daSemana.length;
    if (o.dryRun) continue;

    // 1) stats: zera com guarda de temporada (duas execuções ao mesmo tempo não zeram duas vezes)
    const campos = camposZerados(o.temporada, agora, dia, !!o.manterDiamantes);
    if (st) {
      const feito = await stats.updateOne({ _id: u._id, temporada: st.temporada ?? { $exists: false } } as never, { $set: campos });
      if (!feito.modifiedCount) { r.resetados--; r.jaNaTemporada++; continue; }
    } else {
      // sem stats ainda: cria já na temporada (o XP do sistema antigo não é migrado depois do reset)
      try {
        await stats.insertOne({ _id: u._id, seq: 0, seqMelhor: 0, seqAntesQuebra: null, ultimaRecuperacao: null, cristais: 0, protetores: 0, ultimoDiaAtivo: null, marcos: [], migradoLegado: true, contadores: {}, ...campos } as StatsDoc);
      } catch { r.resetados--; r.jaNaTemporada++; continue; }
    }
    // 2) livros-razão: lançamento de reset (chave única = idempotente)
    if (xpAntes > 0) await xp.insertOne({ userId: u._id, quantia: -xpAntes, motivo: 'reset', fonteTipo: 'temporada', fonteId: o.temporada, materia: null, dia, criadoEm: agora }).catch(() => {});
    if (diamantesAntes > 0) await cristais.insertOne({ userId: u._id, quantia: -diamantesAntes, motivo: 'reset', fonteId: o.temporada, criadoEm: agora }).catch(() => {});
    // 3) XP de hoje e ofensiva: os dias anteriores ficam no histórico, mas a ofensiva só olha a partir de temporadaDia
    await atividade.updateMany({ userId: u._id, dia: { $gte: dia } }, { $set: { xp: 0, conta: false, metaCumprida: false } });
    // 4) liga: sai do grupo desta semana e fecha semanas antigas sem resultado (não sobe nem desce)
    for (const m of daSemana) await grupos.updateOne({ _id: m.grupo }, { $inc: { n: -1 } });
    await membros.deleteMany({ userId: u._id, semana: { $gte: semana } });
    await membros.updateMany({ userId: u._id, resultado: null }, { $set: { resultado: 'reset' } });
    // 5) anti-farm: as lições contam como novas na temporada (o histórico de conclusão continua)
    await progresso.updateMany({ userId: u._id }, { $set: { rep: { t: o.temporada, n: 0 } } });
  }

  if (!o.dryRun) {
    await d.collection<AuditoriaDoc>('auditoria_admin').insertOne({ acao: 'reset_temporada', temporada: o.temporada, por: o.por, em: agora, dryRun: false, resumo: { ...r } });
  }
  return r;
}

/**
 * Verificação pós-reset: perfis fora da temporada e perfis cujo XP total não bate com o XP ganho no livro-razão
 * depois do início da temporada (sinal de pontos antigos reaplicados).
 */
export async function verificarReset(d: Db, temporada: string) {
  const stats = d.collection<StatsDoc>('user_stats'), xp = d.collection<EventoXPDoc>('xp_eventos');
  const foraDaTemporada = await stats.countDocuments({ temporada: { $ne: temporada } });
  let divergentes = 0;
  for await (const st of stats.find({ temporada, temporadaInicioEm: { $type: 'date' } }, { projection: { xpTotal: 1, temporadaInicioEm: 1 } })) {
    const [g] = await xp.aggregate<{ t: number }>([{ $match: { userId: st._id, criadoEm: { $gte: st.temporadaInicioEm }, motivo: { $ne: 'reset' } } }, { $group: { _id: null, t: { $sum: '$quantia' } } }]).toArray();
    if ((g?.t ?? 0) !== st.xpTotal) divergentes++;
  }
  return { foraDaTemporada, divergentes };
}
