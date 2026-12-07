'use client';
// Estado das Configurações compartilhado entre a lista e as subtelas (/config/*): os mesmos campos, a mesma API
// (/api/config) e o mesmo salvar de antes. Salvamento silencioso como no iOS: se falhar, volta ao valor anterior
// e mostra um toast de erro.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { api, atualizarStatus } from '@/components/AppShell';
import { MATERIA_IDS, MATERIAS, type Materia } from '@/lib/trilha/materias';

export type M = Materia;
export interface Prefs { fuso: string; virada: number; metaDiaria: number; orcamentoMin: number; folga: number | null; nivelIngles: string; ordem: M[]; favorita: M; lembrete: string; som: boolean; reduzirAnimacoes: boolean; fonte: number; livre: boolean; inglesIntenso: boolean; maratona: boolean }
export const NOME = Object.fromEntries(MATERIA_IDS.map(m => [m, MATERIAS[m].nome])) as Record<M, string>;
export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const FUSOS = [
  ['America/Noronha', 'Fernando de Noronha (UTC−2)'], ['America/Sao_Paulo', 'Brasília (UTC−3)'], ['America/Bahia', 'Bahia (UTC−3)'],
  ['America/Fortaleza', 'Fortaleza (UTC−3)'], ['America/Recife', 'Recife (UTC−3)'], ['America/Belem', 'Belém (UTC−3)'],
  ['America/Manaus', 'Manaus (UTC−4)'], ['America/Cuiaba', 'Cuiabá (UTC−4)'], ['America/Porto_Velho', 'Porto Velho (UTC−4)'],
  ['America/Boa_Vista', 'Boa Vista (UTC−4)'], ['America/Rio_Branco', 'Rio Branco (UTC−5)'], ['Europe/Lisbon', 'Lisboa'],
] as const;
export const NOME_META: Record<number, string> = { 50: 'Leve', 150: 'Normal', 250: 'Sério' };

interface Ctx {
  p: Prefs | null; erro: string | null; recarregar: () => void;
  nome: string; setNome: (n: string) => void; salvarNome: () => void;
  liga: string | null; notificacoes: boolean | null; setNotificacoes: (v: boolean) => void;
  salvar: (parcial: Partial<Prefs>) => Promise<void>;
}
const Contexto = createContext<Ctx | null>(null);
export const useConfig = () => {
  const c = useContext(Contexto);
  if (!c) throw new Error('useConfig fora do ConfigProvider');
  return c;
};

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Prefs | null>(null), [erro, setErro] = useState<string | null>(null);
  const [nome, setNome] = useState(''), nomeSalvo = useRef('');
  const [liga, setLiga] = useState<string | null>(null), [notificacoes, setNotificacoes] = useState<boolean | null>(null);
  const pRef = useRef<Prefs | null>(null); pRef.current = p;

  const recarregar = useCallback(() => {
    setErro(null);
    api<{ prefs: Prefs; nome: string }>('/api/config')
      .then(d => { setP(d.prefs); setNome(d.nome); nomeSalvo.current = d.nome; })
      .catch(e => setErro((e as Error).message || 'Sem conexão'));
  }, []);
  useEffect(() => {
    recarregar();
    api<{ resumo: { nome: string } }>('/api/liga').then(d => setLiga(d.resumo?.nome ?? null)).catch(() => {});
    (async () => {
      try {
        if (typeof Notification === 'undefined' || !('serviceWorker' in navigator)) return setNotificacoes(false);
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = await reg?.pushManager.getSubscription();
        setNotificacoes(!!sub && Notification.permission === 'granted');
      } catch { setNotificacoes(false); }
    })();
  }, [recarregar]);

  const salvar = useCallback(async (parcial: Partial<Prefs>) => {
    const antes = pRef.current; if (!antes) return;
    setP({ ...antes, ...parcial });
    try { await api('/api/config', { method: 'PUT', json: { prefs: parcial } }); atualizarStatus(); }
    catch (e) { setP(antes); toast.error('Não foi possível salvar', { description: (e as Error).message }); }
  }, []);
  const salvarNome = useCallback(async () => {
    const n = nome.trim(); if (n === nomeSalvo.current) return;
    const antes = nomeSalvo.current;
    try { await api('/api/config', { method: 'PUT', json: { prefs: {}, nome: n } }); nomeSalvo.current = n; atualizarStatus(); }
    catch (e) { setNome(antes); toast.error('Não foi possível salvar o nome', { description: (e as Error).message }); }
  }, [nome]);

  return <Contexto.Provider value={{ p, erro, recarregar, nome, setNome, salvarNome, liga, notificacoes, setNotificacoes, salvar }}>{children}</Contexto.Provider>;
}
