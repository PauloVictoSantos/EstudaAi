// Pilha de navegação das Configurações: sabe de onde o aluno veio para que "‹ Voltar" desempilhe (history.back)
// quando a tela anterior é a de cima, e só substitua a rota quando a subtela foi aberta direto (link profundo).
let historico: string[] = [];
let navegar: ((href: string, modo: 'push' | 'replace') => void) | null = null;

export function registrarNavegacao(path: string, fn: typeof navegar) {
  navegar = fn;
  if (historico[historico.length - 2] === path) historico.pop();
  else if (historico[historico.length - 1] !== path) historico.push(path);
}

/** Profundidade da rota (/config = 1, /config/estudo = 2): decide se a transição é "ir" ou "voltar". */
export const profundidade = (path: string) => path.split('/').filter(Boolean).length;

export function voltar(destino: string) {
  if (historico[historico.length - 2] === destino) history.back();
  else navegar?.(destino, 'replace');
}
