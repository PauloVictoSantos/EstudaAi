// Harness Python usado no navegador (Pyodide) e no validador local (python do sistema).
// Roda o código do aluno capturando a saída e depois cada linha de teste, com acesso a:
//   saida  → tudo o que o código imprimiu
//   codigo → o texto do código
//   e às funções/variáveis que o código definiu.
export const HARNESS_PY = String.raw`
import sys, io, json, traceback

def __estudaai_run(codigo, testes):
    antigo = sys.stdout
    buf = io.StringIO()
    ns = {"__name__": "__main__"}
    erro = None
    def _sem_input(*_a, **_k):
        raise RuntimeError("input() não é usado nestes exercícios")
    ns["input"] = _sem_input
    sys.stdout = buf
    try:
        exec(compile(codigo, "seu_codigo.py", "exec"), ns)
    except BaseException as e:
        tb = traceback.extract_tb(e.__traceback__)
        linha = next((f.lineno for f in reversed(tb) if f.filename == "seu_codigo.py"), getattr(e, "lineno", None))
        erro = {"tipo": type(e).__name__, "msg": str(e), "linha": linha}
    finally:
        sys.stdout = antigo
    saida = buf.getvalue()
    resultados = []
    for t in [l for l in testes.split("\n") if l.strip() and not l.strip().startswith("#")]:
        env = dict(ns)
        env["saida"] = saida
        env["codigo"] = codigo
        sys.stdout = io.StringIO()
        try:
            exec(t, env)
            resultados.append({"teste": t, "ok": True})
        except AssertionError as e:
            resultados.append({"teste": t, "ok": False, "msg": str(e) or "a asserção falhou"})
        except BaseException as e:
            resultados.append({"teste": t, "ok": False, "msg": type(e).__name__ + ": " + str(e)})
        finally:
            sys.stdout = antigo
    return json.dumps({"saida": saida[:20000], "erro": erro, "testes": resultados}, ensure_ascii=False)
`;

export interface ResultadoExecucao {
  saida: string;
  erro: { tipo: string; msg: string; linha: number | null } | null;
  testes: { teste: string; ok: boolean; msg?: string }[];
  tempoEsgotado?: boolean;
}
