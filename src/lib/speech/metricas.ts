// Métricas da fala, guardadas só no aparelho (localStorage `estudaai.fala.metricas`). Sem dados pessoais:
// tempos, contagens e o idioma. Não há analytics no app; se um dia houver, `feedback.on` e `metricasFala()` são a fonte.
import type { IdiomaFala } from './config';

export interface MetricasFala {
  tentativas: number; nada: number; erroPermissao: number; erros: number;
  aceitas: Record<IdiomaFala, number>; avaliadas: Record<IdiomaFala, number>;
  /** últimas 50 medidas, em ms */
  inicio: number[]; resultado: number[];
}
const CHAVE = 'estudaai.fala.metricas';
const vazio = (): MetricasFala => ({ tentativas: 0, nada: 0, erroPermissao: 0, erros: 0, aceitas: { en: 0, es: 0, fr: 0 }, avaliadas: { en: 0, es: 0, fr: 0 }, inicio: [], resultado: [] });

export function metricasFala(): MetricasFala {
  try { return { ...vazio(), ...JSON.parse(localStorage.getItem(CHAVE) ?? '{}') }; } catch { return vazio(); }
}
function salvar(m: MetricasFala) { try { localStorage.setItem(CHAVE, JSON.stringify(m)); } catch { /* sem armazenamento */ } }
const ultimas = (xs: number[], x: number) => [...xs, Math.round(x)].slice(-50);

export function registrarTentativa(r: { tipo: 'ok' | 'nada' | 'erro' | 'cancelado'; codigo?: string; inicioMs?: number; resultadoMs?: number }, idioma: IdiomaFala, aceita?: boolean) {
  if (r.tipo === 'cancelado') return;
  const m = metricasFala();
  m.tentativas++;
  if (r.inicioMs != null && r.inicioMs >= 0) m.inicio = ultimas(m.inicio, r.inicioMs);
  if (r.tipo === 'nada') m.nada++;
  if (r.tipo === 'erro') { m.erros++; if (r.codigo === 'permissao') m.erroPermissao++; }
  if (r.tipo === 'ok') {
    if (r.resultadoMs != null) m.resultado = ultimas(m.resultado, r.resultadoMs);
    m.avaliadas[idioma]++; if (aceita) m.aceitas[idioma]++;
  }
  salvar(m);
}

const mediana = (xs: number[]) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
/** Resumo legível (Configurações → Testar microfone). */
export function resumoMetricas(m = metricasFala()) {
  const taxa = (a: number, b: number) => (b ? Math.round((a / b) * 100) : null);
  return {
    tentativas: m.tentativas,
    inicioMedianoMs: mediana(m.inicio), resultadoMedianoMs: mediana(m.resultado),
    naoOuviPct: taxa(m.nada, m.tentativas), permissaoPct: taxa(m.erroPermissao, m.tentativas),
    aceitePct: { en: taxa(m.aceitas.en, m.avaliadas.en), es: taxa(m.aceitas.es, m.avaliadas.es), fr: taxa(m.aceitas.fr, m.avaliadas.fr) },
  };
}
export const zerarMetricas = () => salvar(vazio());
