
// Validador do conteúdo das trilhas (Fase 3). Falha (código 1) com:
//   ids repetidos · questão sem resposta certa, explicação ou dica · resposta fora das opções ·
//   lição sem exatamente 3 etapas · etapa com < 6 questões · módulo com < 19 lições · trilha com < 5 módulos ·
//   mídia que não existe · imagem sem alt · mídia sem entrada no CREDITS.md · numérica errada (Mat/Fís/Quím, via Python)
//
//   npm run validate-content                         todas as trilhas (os 5 primeiros módulos do ano 1 de cada)
//   npm run validate-content -- --trilha=esp         só uma trilha
//   npm run validate-content -- --modulo=esp-1-01    só um módulo (sem a regra dos 5 módulos)
//   npm run validate-content -- --status             também regrava a tabela do CONTENT_STATUS.md
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { lerCurriculo, lerLicao, listarArquivosDeLicao, type LicaoCarregada } from '../src/lib/trilha/conteudo';
import { isMateria, type Materia } from '../src/lib/trilha/materias';
import { tabelaStatus, validarConteudo } from '../src/lib/trilha/validarConteudo';
import { python, validarLicao } from '../src/lib/trilha/validar';

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.length ? v.join('=') : true]; })) as Record<string, string | true>;
const RAIZ_PROJETO = process.cwd();

async function main() {
  const trilha = typeof args.trilha === 'string' ? args.trilha : undefined;
  const modulo = typeof args.modulo === 'string' ? args.modulo : undefined;
  if (trilha && !isMateria(trilha)) throw new Error(`trilha desconhecida: ${trilha}`);
  const trilhas = (modulo ? [modulo.split('-')[0]] : trilha ? [trilha] : undefined) as Materia[] | undefined;

  const mods = await lerCurriculo();
  const licoes: LicaoCarregada[] = [];
  const falhas: string[] = [];
  for (const a of await listarArquivosDeLicao()) {
    try { licoes.push(await lerLicao(a)); }
    catch (e) { falhas.push(`${path.relative(RAIZ_PROJETO, a)}: ${e instanceof z.ZodError ? e.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ') : (e as Error).message}`); }
  }

  const creditosArq = path.join(RAIZ_PROJETO, 'CREDITS.md');
  const creditos = new Set(existsSync(creditosArq) ? [...readFileSync(creditosArq, 'utf8').matchAll(/`(\/[^`\s]+)`/g)].map(m => m[1]) : []);
  const existe = (src: string) => existsSync(path.join(RAIZ_PROJETO, 'public', src.replace(/^\//, '')));

  const { problemas, linhas } = validarConteudo({ mods, licoes, existe, creditos, trilhas, modulo });

  // regras de conteúdo já existentes (habilidades, KaTeX, enunciados repetidos) + contas numéricas por Python
  const temPy = !!python();
  const modulosMap = new Map(mods.map(m => [m.id, m])), habs = new Set(mods.flatMap(m => Object.keys(m.habilidades))), vistos = new Map<string, string>();
  const escopo = (id: string) => (modulo ? id.startsWith(`${modulo}-`) : trilhas ? trilhas.some(t => id.startsWith(`${t}-`)) : true);
  for (const l of licoes) {
    const ps = validarLicao(l, modulosMap, habs, vistos, { python: temPy });
    if (!escopo(l.fm.id)) continue;
    for (const p of ps) if (p.nivel === 'erro') problemas.push({ onde: p.id, msg: p.msg });
    // Mat/Fís/Quím: toda numérica precisa da conta conferida por script
    if (/^(mat|fis|qui)-/.test(l.fm.id)) for (const x of l.exercicios) if (x.tipo === 'numerica' && !x.verificacao_python) problemas.push({ onde: x.id, msg: 'numérica sem verificacao_python (a conta precisa ser conferida por script)' });
  }
  if (!temPy) console.warn('⚠ Python 3 não encontrado: as contas (verificacao_python) não foram conferidas.');

  console.log(tabelaStatus(linhas));
  console.log('');
  if (args.status) {
    const arq = path.join(RAIZ_PROJETO, 'CONTENT_STATUS.md');
    const atual = existsSync(arq) ? readFileSync(arq, 'utf8') : '';
    const ini = '<!-- tabela:inicio -->', fim = '<!-- tabela:fim -->';
    const bloco = `${ini}\n${tabelaStatus(linhas)}\n${fim}`;
    writeFileSync(arq, atual.includes(ini) ? atual.replace(new RegExp(`${ini}[\\s\\S]*?${fim}`), bloco) : `${atual}\n${bloco}\n`);
    console.log('CONTENT_STATUS.md atualizado.');
  }
  for (const f of falhas) console.error(`✗ ${f}`);
  for (const p of problemas) console.error(`✗ ${p.onde}: ${p.msg}`);
  const n = problemas.length + falhas.length;
  if (n) { console.error(`\n${n} problema(s).`); process.exitCode = 1; }
  else console.log('✓ Conteúdo válido.');
}

main().catch(e => { console.error(e); process.exitCode = 1; });
