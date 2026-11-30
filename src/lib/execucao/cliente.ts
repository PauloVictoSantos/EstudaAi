'use client';
// Roda código do aluno num Web Worker, com tempo limite de 5 s (o worker é encerrado se passar).
import { HARNESS_PY, type ResultadoExecucao } from './harness';

const LIMITE_MS = 5000;
const workers: Partial<Record<string, Worker>> = {};
let seq = 0;

export type Estado = 'carregando' | 'rodando';

export function executar(linguagem: 'python' | 'javascript', codigo: string, testes = '', onEstado?: (e: Estado) => void): Promise<ResultadoExecucao> {
  const w = (workers[linguagem] ??= new Worker(`/workers/${linguagem}.js`));
  const id = ++seq;
  return new Promise(resolve => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const fim = (r: ResultadoExecucao) => { if (timer) clearTimeout(timer); w.removeEventListener('message', ouvir); resolve(r); };
    const ouvir = (e: MessageEvent) => {
      const d = e.data;
      if (d.id !== id) return;
      if (d.estado) {
        onEstado?.(d.estado);
        if (d.estado === 'rodando' && !timer) timer = setTimeout(() => {
          w.terminate(); delete workers[linguagem]; // próximo uso cria um worker novo
          fim({ saida: '', erro: { tipo: 'TempoEsgotado', msg: 'O código passou de 5 segundos. Provável laço infinito.', linha: null }, testes: testes.split('\n').filter(l => l.trim()).map(t => ({ teste: t, ok: false, msg: 'tempo esgotado' })), tempoEsgotado: true });
        }, LIMITE_MS);
        return;
      }
      if (d.falha) { if (/Failed to fetch|NetworkError|importScripts/i.test(d.falha)) delete workers[linguagem]; fim({ saida: '', erro: { tipo: 'Falha', msg: /importScripts|fetch|NetworkError/i.test(d.falha) ? 'Não consegui baixar o Python (Pyodide). Verifique a internet: ele é baixado uma vez e depois funciona offline.' : d.falha, linha: null }, testes: [] }); return; }
      fim(d.resultado as ResultadoExecucao);
    };
    w.addEventListener('message', ouvir);
    w.postMessage({ id, codigo, testes, harness: HARNESS_PY });
  });
}

/** Carrega o Pyodide em segundo plano (chamado ao abrir um exercício de código). */
export function preaquecer(linguagem: 'python' | 'javascript') {
  if (linguagem === 'python' && !workers.python) executar('python', '', '').catch(() => {});
}
