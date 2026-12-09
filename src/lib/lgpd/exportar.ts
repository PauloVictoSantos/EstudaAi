// SEC-002 §5 — Direito de acesso e portabilidade (LGPD art. 18, II e V): exporta tudo o que é do titular.
// Varre TODAS as coleções do banco (as que surgirem depois entram sozinhas) e pega os documentos do aluno:
// `userId` = ele, `_id` = ele (users, user_stats, avatares) ou `seguidorId` = ele (quem ele segue).
// Fica de fora o que é segredo (hash de senha, tokens de redefinição, chaves de push) e o que é dado de outras
// pessoas (quem segue o aluno vira só uma contagem).
import { Binary, ObjectId, type Db, type Document } from 'mongodb';

/** Coleções que nunca entram: só guardam segredos de acesso. */
const FORA = new Set(['resets']);
/** Campos removidos em qualquer documento (segredos). */
const SEGREDOS = new Set(['passwordHash', 'hash', 'senha', 'token', 'keys', 'auth', 'p256dh']);
/** Coleções globais (conteúdo, sem dado pessoal) puladas para não varrer à toa. */
const GLOBAIS = new Set(['sources', 'questions', 'images', 'trilha_modulos', 'trilha_licoes', 'trilha_exercicios', 'trilha_habilidades', 'vocabulario', 'liga_grupos', 'auditoria_admin']);

export const VERSAO_EXPORTACAO = 1;

/** Converte para JSON legível: ObjectId → string, Binary → base64, Date → ISO, e tira os segredos. */
function limpar(v: unknown): unknown {
  if (v instanceof ObjectId) return v.toHexString();
  if (v instanceof Binary) return { base64: Buffer.from(v.buffer).toString('base64') };
  if (v instanceof Date) return v.toISOString();
  if (Array.isArray(v)) return v.map(limpar);
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) if (!SEGREDOS.has(k)) o[k] = limpar(x);
    return o;
  }
  return v;
}

export interface Exportacao {
  versao: number; geradoEm: string; titular: string;
  aviso: string;
  colecoes: Record<string, unknown[]>;
  /** dados de terceiros resumidos (sem identificar ninguém) */
  resumos: { seguidores: number };
}

export async function exportarDados(d: Db, userId: ObjectId, agora = new Date()): Promise<Exportacao> {
  const nomes = (await d.listCollections({}, { nameOnly: true }).toArray()).map(c => c.name).filter(n => !n.startsWith('system.') && !FORA.has(n) && !GLOBAIS.has(n)).sort();
  const colecoes: Record<string, unknown[]> = {};
  for (const n of nomes) {
    const docs: Document[] = await d.collection(n).find({ $or: [{ userId }, { _id: userId }, { seguidorId: userId }] }).toArray();
    if (docs.length) colecoes[n] = docs.map(limpar) as unknown[];
  }
  const seguidores = nomes.includes('seguindo') ? await d.collection('seguindo').countDocuments({ seguidoId: userId }) : 0;
  return {
    versao: VERSAO_EXPORTACAO, geradoEm: agora.toISOString(), titular: userId.toHexString(),
    aviso: 'Cópia dos seus dados no EstudaAI (LGPD, art. 18). Senhas e chaves de acesso não são incluídas. Quem segue você aparece só como contagem, porque esses dados são de outras pessoas.',
    colecoes, resumos: { seguidores },
  };
}
