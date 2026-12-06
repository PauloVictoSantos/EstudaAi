// Preferências da fala, por aparelho (o microfone e o ambiente mudam de um aparelho para outro).
import type { Rigor, SensMic } from './config';

export interface PrefsFala { rigor: Rigor; sensMic: SensMic; modo: 'falar' | 'digitar'; permissaoExplicada: boolean }
const CHAVE = 'estudaai.fala.prefs';
const PADRAO: PrefsFala = { rigor: 'normal', sensMic: 'normal', modo: 'falar', permissaoExplicada: false };

export function lerPrefsFala(): PrefsFala {
  try {
    const p = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<PrefsFala>;
    return {
      rigor: ['tolerante', 'normal', 'rigido'].includes(p.rigor as string) ? p.rigor! : PADRAO.rigor,
      sensMic: ['baixa', 'normal', 'alta'].includes(p.sensMic as string) ? p.sensMic! : PADRAO.sensMic,
      modo: p.modo === 'digitar' ? 'digitar' : 'falar',
      permissaoExplicada: !!p.permissaoExplicada,
    };
  } catch { return { ...PADRAO }; }
}
export function salvarPrefsFala(p: Partial<PrefsFala>) {
  try { localStorage.setItem(CHAVE, JSON.stringify({ ...lerPrefsFala(), ...p })); } catch { /* sem armazenamento */ }
}
