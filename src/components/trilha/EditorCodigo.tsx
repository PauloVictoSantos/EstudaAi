'use client';
// CodeMirror 6 (funciona no celular e no desktop), carregado sob demanda. Barra de símbolos acima do teclado no celular.
import { useEffect, useRef } from 'react';
import type { EditorView } from '@codemirror/view';

const SIMBOLOS = ['(', ')', '[', ']', '{', '}', ':', '"', "'", '=', 'Tab'];

export function EditorCodigo({ valor, onChange, linguagem, onExecutar, onEnviar }: {
  valor: string; onChange: (v: string) => void; linguagem: 'python' | 'javascript'; onExecutar?: () => void; onEnviar?: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const cb = useRef({ onChange, onExecutar, onEnviar });
  cb.current = { onChange, onExecutar, onEnviar };

  useEffect(() => {
    let vivo = true;
    (async () => {
      const [{ EditorView, basicSetup }, { keymap }, { indentWithTab }, { python }, { javascript }, { oneDark }, { EditorState, Prec }] = await Promise.all([
        import('codemirror'), import('@codemirror/view'), import('@codemirror/commands'), import('@codemirror/lang-python'), import('@codemirror/lang-javascript'), import('@codemirror/theme-one-dark'), import('@codemirror/state'),
      ]);
      if (!vivo || !host.current) return;
      const escuro = document.documentElement.dataset.theme === 'dark';
      view.current = new EditorView({
        parent: host.current,
        state: EditorState.create({
          doc: valor,
          extensions: [
            basicSetup, keymap.of([indentWithTab]), linguagem === 'python' ? python() : javascript({ typescript: false }),
            ...(escuro ? [oneDark] : []),
            Prec.highest(keymap.of([
              { key: 'Mod-Shift-Enter', run: () => { cb.current.onEnviar?.(); return true; } },
              { key: 'Mod-Enter', run: () => { cb.current.onExecutar?.(); return true; } },
            ])),
            EditorView.updateListener.of(u => { if (u.docChanged) cb.current.onChange(u.state.doc.toString()); }),
            EditorView.contentAttributes.of({ 'aria-label': 'Editor de código', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
          ],
        }),
      });
    })();
    return () => { vivo = false; view.current?.destroy(); view.current = null; };
    // o editor é criado uma vez; mudanças externas de `valor` chegam pelo efeito abaixo
  }, [linguagem]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== valor) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: valor } });
  }, [valor]);

  const inserir = (s: string) => {
    const v = view.current;
    if (!v) return;
    const t = s === 'Tab' ? '    ' : s;
    v.dispatch(v.state.replaceSelection(t));
    v.focus();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div ref={host} />
      <div className="barra-simbolos so-celular" role="toolbar" aria-label="Símbolos">
        {SIMBOLOS.map(s => <button key={s} type="button" onMouseDown={e => e.preventDefault()} onClick={() => inserir(s)} aria-label={s === 'Tab' ? 'Inserir tabulação' : `Inserir ${s}`}>{s}</button>)}
      </div>
    </div>
  );
}
