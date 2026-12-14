// Validadores automáticos do conteúdo (seção 4.7). Rodam antes de qualquer revisão humana.
import { spawnSync } from 'node:child_process';
import katex from 'katex';
import { HARNESS_PY, type ResultadoExecucao } from '@/lib/execucao/harness';
import type { LicaoCarregada, ModuloCarregado } from './conteudo';
import { materiaDoId, moduloDoId } from './materias';
import { tipoCabeNaMateria } from './modelos';
import { diagnostico, MAX_QUESTOES_LICAO, MIN_QUESTOES_LICAO, QUESTOES_REFERENCIA } from './tamanhoLicao';

export interface Problema { id: string; nivel: 'erro' | 'aviso'; msg: string }

// letras, números (inclusive ⁵, ²) e símbolos matemáticos (−, √, ×) contam: "−2 ou −5" ≠ "2⁵ ou 5²"
const normal = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}\p{Sm}]+/gu, ' ').trim();

export function checarKatex(texto: string): string | null {
  // \$ é cifrão literal (R\$ 10), não delimitador de fórmula: o remark-math faz o mesmo
  const semCodigo = texto.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '').replace(/\\\$/g, '');
  for (const m of semCodigo.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g)) {
    try { katex.renderToString(m[1] ?? m[2], { throwOnError: true, strict: 'ignore' }); } catch (e) { return `KaTeX: ${(e as Error).message.slice(0, 120)}`; }
  }
  return null;
}

let pythonCmd: string | null | undefined;
export function python(): string | null {
  if (pythonCmd !== undefined) return pythonCmd;
  for (const c of ['python3', 'python', 'py']) {
    const r = spawnSync(c, ['-c', 'import sys; print(sys.version_info[0])'], { encoding: 'utf8' });
    if (r.status === 0 && r.stdout.trim() === '3') return (pythonCmd = c);
  }
  return (pythonCmd = null);
}

function rodarPython(script: string, entrada: unknown): string | null {
  const py = python();
  if (!py) return null;
  const r = spawnSync(py, ['-I', '-c', script], { input: JSON.stringify(entrada), encoding: 'utf8', timeout: 10000, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  if (r.status !== 0) throw new Error((r.stderr || 'python falhou').trim().split('\n').pop());
  return r.stdout.trim();
}

/** Executa verificacao_python: as linhas são executadas e a última é avaliada. */
export function avaliarVerificacao(codigo: string): number | null {
  const out = rodarPython(String.raw`
import sys, json, math
src = json.load(sys.stdin)
linhas = src.rstrip().split("\n")
ns = {"math": math}
exec("\n".join(linhas[:-1]), ns)
print(repr(float(eval(linhas[-1], ns))))`, codigo);
  return out == null ? null : Number(out);
}

export function rodarTestes(codigo: string, testes: string): ResultadoExecucao | null {
  const out = rodarPython(HARNESS_PY + String.raw`
import sys, json
d = json.load(sys.stdin)
print(__estudaai_run(d["codigo"], d["testes"]))`, { codigo, testes });
  return out == null ? null : JSON.parse(out.split('\n').pop()!);
}

export function validarLicao(l: LicaoCarregada, modulos: Map<string, ModuloCarregado>, habilidades: Set<string>, enunciadosVistos: Map<string, string>, opts: { python: boolean }): Problema[] {
  const p: Problema[] = [];
  const add = (id: string, msg: string, nivel: Problema['nivel'] = 'erro') => p.push({ id, nivel, msg });
  const { fm } = l;
  if (!modulos.has(moduloDoId(fm.id))) add(fm.id, `módulo ${moduloDoId(fm.id)} não existe no curriculo.yaml`);
  if (!l.explicacao) add(fm.id, 'falta a seção "## Explicação"');
  if (!l.exemplo) add(fm.id, 'falta a seção "## Exemplos resolvidos"', 'aviso');
  if (l.resumo.length < 3) add(fm.id, `o resumo deve ter pelo menos 3 itens (tem ${l.resumo.length})`, 'aviso');
  if (l.palavras > 600) add(fm.id, `explicação com ${l.palavras} palavras (máx. 600)`);
  if (l.porQueImporta.length > 300) add(fm.id, '"Por que isso importa" passa de 300 caracteres', 'aviso');
  for (const h of fm.habilidades) if (!habilidades.has(h)) add(fm.id, `habilidade "${h}" não está no curriculo.yaml`);
  const k = checarKatex([l.porQueImporta, l.explicacao, l.exemplo, ...l.resumo].join('\n'));
  if (k) add(fm.id, k);
  if (l.exercicios.length) {
    const d = diagnostico(l.exercicios.length);
    if (d === 'curta') add(fm.id, `${l.exercicios.length} exercícios (abaixo de ${MIN_QUESTOES_LICAO}; a referência é ${QUESTOES_REFERENCIA})`, 'aviso');
    if (d === 'longa') add(fm.id, `${l.exercicios.length} exercícios (acima de ${MAX_QUESTOES_LICAO}; ver npm run content:proposta para dividir)`, 'aviso');
  }

  const ids = new Set<string>();
  for (const e of l.exercicios) {
    if (!e.id.startsWith(fm.id + '-e')) add(e.id, `o ID deve começar com ${fm.id}-e`);
    if (ids.has(e.id)) add(e.id, 'ID repetido'); ids.add(e.id);
    if (!habilidades.has(e.habilidade)) add(e.id, `habilidade "${e.habilidade}" não está no curriculo.yaml`);
    const mat = materiaDoId(e.id);
    if (mat && e.tipo !== 'gerado' && !tipoCabeNaMateria(e.tipo, mat)) add(e.id, `tipo "${e.tipo}" não está nos modelos de ${mat} (modelos.ts)`, 'aviso');
    if (e.enunciado) {
      // questão repetida = mesmo enunciado E mesmo conteúdo (áudio, frase, imagem, opções, blocos, pares):
      // "🎧 Ouça e escreva." com áudios diferentes são questões diferentes
      const n = normal([e.enunciado, e.audio, e.frase, e.imagem?.alt, ...(e.alternativas ?? []), ...(e.blocos ?? []), ...(e.pares ?? []).flat()].filter(Boolean).join(' '));
      const outro = enunciadosVistos.get(n);
      if (outro && outro !== e.id) add(e.id, `questão duplicada de ${outro}`);
      enunciadosVistos.set(n, e.id);
      const kk = checarKatex([e.enunciado, e.explicacao ?? '', ...(e.alternativas ?? []), ...(e.dicas ?? [])].join('\n'));
      if (kk) add(e.id, kk);
    }
    if (e.tipo === 'escolha' && e.alternativas && e.correta != null && e.explicacao) {
      // a explicação cita outra alternativa curta e não cita a marcada como certa → gabarito provavelmente trocado
      const limpa = (t: string) => t.replace(/\$|\\[a-z]+|[{}]/g, ' ').replace(/\s+/g, ' ').trim();
      const curtas = e.alternativas.map(limpa).filter(t => t.length <= 12);
      if (curtas.length === e.alternativas.length) {
        const escapar = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const exp = ` ${limpa(e.explicacao)} `, cita = (t: string) => new RegExp(`(^|[^\\d\\p{L}])${escapar(t)}([^\\d\\p{L}]|$)`, 'u').test(exp);
        const certa = curtas[e.correta], outras = curtas.filter((_, i) => i !== e.correta && cita(curtas[i]));
        if (!cita(certa) && outras.length === 1) add(e.id, `a explicação aponta para "${outras[0]}", mas a alternativa marcada é "${certa}"`);
      }
    }
    if (e.tipo === 'numerica' && opts.python && e.verificacao_python) {
      try {
        const v = avaliarVerificacao(e.verificacao_python), r = typeof e.resposta === 'number' ? e.resposta : Number(String(e.resposta).replace(',', '.'));
        if (v != null && Math.abs(v - r) > (e.tolerancia ?? 0.001)) add(e.id, `verificacao_python dá ${v}, mas a resposta é ${e.resposta}`);
      } catch (err) { add(e.id, `verificacao_python falhou: ${(err as Error).message}`); }
    }
    if (e.tipo === 'numerica' && !e.verificacao_python) add(e.id, 'numérica sem verificacao_python', 'aviso');
    if (e.tipo === 'codigo' && opts.python && e.linguagem === 'python') {
      const todos = `${e.testes_visiveis}\n${e.testes_ocultos}`;
      const t0 = Date.now();
      const ok = rodarTestes(e.solucao_referencia!, todos);
      if (ok) {
        const falhas = ok.testes.filter(t => !t.ok);
        if (ok.erro || falhas.length) add(e.id, `a solução de referência falha: ${ok.erro?.msg ?? falhas.map(f => f.teste).join(' | ')}`);
        if (Date.now() - t0 > 3000) add(e.id, 'os testes demoram mais de 1 s', 'aviso');
        const ini = rodarTestes(e.codigo_inicial ?? '', todos);
        if (ini && !ini.erro && ini.testes.every(t => t.ok)) add(e.id, 'o código inicial já passa em todos os testes');
      }
    }
  }
  return p;
}
