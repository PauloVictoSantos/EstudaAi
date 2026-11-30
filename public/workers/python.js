/* Web Worker: Python no navegador com Pyodide (CPython em WebAssembly). Seção 3.5 do documento v2.
   O Pyodide é baixado do CDN na primeira vez e fica no cache do service worker. */
/* global loadPyodide */
var PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';
var py = null;

self.onmessage = async function (e) {
  var d = e.data;
  try {
    if (!py) {
      self.postMessage({ id: d.id, estado: 'carregando' });
      importScripts(PYODIDE + 'pyodide.js');
      py = await loadPyodide({ indexURL: PYODIDE });
      py.runPython(d.harness);
    }
    self.postMessage({ id: d.id, estado: 'rodando' });
    py.globals.set('__codigo', d.codigo);
    py.globals.set('__testes', d.testes || '');
    var out = py.runPython('__estudaai_run(__codigo, __testes)');
    self.postMessage({ id: d.id, resultado: JSON.parse(out) });
  } catch (err) {
    self.postMessage({ id: d.id, falha: String((err && err.message) || err) });
  }
};
