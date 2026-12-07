'use client';
// Vocabulário (seção 3.6): 8 palavras novas por dia de estudo (seg a qui) + cartões vencidos. "Lembrei" / "Não lembrei".
import { useEffect, useState } from 'react';
import { api } from '@/components/AppShell';
import { Icon } from '@/components/Icon';
import { SessaoPagina } from '@/components/trilha/SessaoPagina';
import { Esqueleto, TextSkeleton, useProntoSemPiscar } from '@/components/skeletons';

interface Info { vocabulario: { novasHoje: number; devidas: number; conhecidas: number; total: number; feito: boolean } }

export default function VocabularioPage() {
  const [i, setI] = useState<Info | null>(null);
  useEffect(() => { api<Info>('/api/ingles').then(setI).catch(() => {}); }, []);
  const v = i?.vocabulario;
  const pronto = useProntoSemPiscar(!!v);
  const pode = !!v && v.novasHoje + v.devidas > 0;
  return (
    <SessaoPagina tipo="vocabulario" sair="/ingles" cor="var(--ing)" podeComecar={pode} rotulo={v ? `COMEÇAR (${v.novasHoje + Math.min(20, v.devidas)} CARTÕES)` : 'COMEÇAR'} tituloFim={() => 'Palavras do dia feitas!'}
      intro={
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ display: 'grid', placeItems: 'center', width: 64, height: 64, borderRadius: 18, background: 'var(--ing)', color: 'var(--texto-sobre-materia)' }}><Icon name="languages" size={32} /></span>
          <h1 style={{ margin: 0, fontSize: 28 }}>Vocabulário</h1>
          {!pronto || !v ? <Esqueleto rotulo="Carregando vocabulário…"><TextSkeleton linhas={3} /></Esqueleto> : (
            <>
              <p style={{ margin: 0 }}><strong>{v.novasHoje}</strong> palavras novas hoje · <strong>{v.devidas}</strong> para revisar · {v.conhecidas} de {v.total} já estudadas.</p>
              {!pode && <p className="cartao" style={{ margin: 0, background: 'var(--ok-100)', borderColor: 'transparent' }}>Tudo em dia! Palavras novas entram de segunda a quinta (ligue o modo intenso nas Configurações para todos os dias).</p>}
              <p className="text-muted" style={{ margin: 0, fontSize: 13 }}>Seja honesto no &quot;lembrei&quot;: é ele que decide quando a palavra volta (1, 3, 8, 21… dias). Toque em &quot;Ouvir&quot; para a pronúncia.</p>
            </>
          )}
        </div>
      } />
  );
}
