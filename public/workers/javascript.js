/* Web Worker: JavaScript isolado da página (sem DOM, sem cookies). Mesmo contrato do worker de Python:
   o código roda primeiro; depois cada linha de teste, com acesso a `saida`, `codigo` e às funções definidas. */
function fmt(v) {
  if (typeof v === 'string') return v;
  try { return JSON.stringify(v); } catch (e) { return String(v); }
}
self.onmessage = function (e) {
  var d = e.data;
  self.postMessage({ id: d.id, estado: 'rodando' });
  var logs = [];
  var consoleFalso = { log: function () { logs.push(Array.prototype.map.call(arguments, fmt).join(' ')); } };
  consoleFalso.error = consoleFalso.log; consoleFalso.info = consoleFalso.log;
  var testes = (d.testes || '').split('\n').filter(function (l) { return l.trim() && l.trim().indexOf('//') !== 0; });
  var corpo = 'var __r = [], __erro = null;\n' +
    'try {\n' + d.codigo + '\n} catch (e) { __erro = { tipo: e.name, msg: e.message, linha: null }; }\n' +
    'var saida = __logs.join("\\n") + (__logs.length ? "\\n" : "");\n' +
    testes.map(function (t) {
      return 'try { ' + t + '; __r.push({ teste: ' + JSON.stringify(t) + ', ok: true }); } catch (e) { __r.push({ teste: ' + JSON.stringify(t) + ', ok: false, msg: String((e && e.message) || e) }); }';
    }).join('\n') + '\nreturn { saida: saida, erro: __erro, testes: __r };';
  try {
    var assert = function (c, m) { if (!c) throw new Error(m || 'a asserção falhou'); };
    var r = new Function('console', 'assert', '__logs', 'codigo', corpo)(consoleFalso, assert, logs, d.codigo);
    self.postMessage({ id: d.id, resultado: r });
  } catch (err) {
    self.postMessage({ id: d.id, resultado: { saida: logs.join('\n'), erro: { tipo: err.name, msg: err.message, linha: null }, testes: testes.map(function (t) { return { teste: t, ok: false, msg: 'o código não compilou' }; }) } });
  }
};
