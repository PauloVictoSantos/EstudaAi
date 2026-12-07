'use client';
// Uso de IA: uma linha por recurso com "x/10" e barra fina; em 100% vira "Limite atingido" em vermelho.
import { BarraFina, ButtonRow, Footnote, Group } from '@/components/ios';
import { ComEsqueleto, GroupSkeleton } from '@/components/skeletons';
import { atualizarUsoIA, useUsoIA } from '@/components/UsoIA';
import { Subtela } from '../Subtela';

const MOTIVO: Record<string, string> = {
  sem_ia: 'A IA não está configurada neste servidor.',
  global: 'A IA do app atingiu o limite de hoje. Volta amanhã.',
  teto: 'Você atingiu o limite diário de IA. Volta amanhã.',
};

export function TelaIA() {
  const u = useUsoIA();
  return (
    <Subtela titulo="Uso de IA" semPrefs>
      {() => <>
        <Footnote>Quanto você já usou dos recursos com IA (Gemini). Ao chegar no limite, o recurso volta amanhã.</Footnote>
        <ComEsqueleto carregando={!u} esqueleto={<><GroupSkeleton linhas={4} /><GroupSkeleton linhas={2} /></>} rotulo="Carregando uso de IA…">
          {u && <>
            {!u.disponivel && <Group rotulo="Aviso"><div className="ios-aviso" role="alert">{MOTIVO[u.motivo ?? ''] ?? 'IA indisponível agora.'}</div></Group>}
            <Group header="Hoje" rotulo="Recursos com IA" footer="Sem IA, o app continua corrigindo pelo próprio corretor.">
              {u.recursos.map(r => {
                const pct = (r.usados / Math.max(1, r.limite)) * 100;
                return (
                  <div key={r.id} className="ios-row ios-row-empilhada">
                    <span style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                      <span>{r.nome}</span>
                      <span className="tnum" style={{ color: pct >= 100 ? 'var(--ios-red)' : 'var(--ios-text-2)', fontWeight: pct >= 100 ? 600 : 400 }}>{pct >= 100 ? 'Limite atingido' : `${r.usados}/${r.limite}`}</span>
                    </span>
                    <BarraFina pct={pct} rotulo={`${r.nome}: ${r.usados} de ${r.limite}`} />
                  </div>
                );
              })}
            </Group>
            <Group rotulo="Total">
              <div className="ios-row ios-row-empilhada">
                <span style={{ display: 'flex', justifyContent: 'space-between' }}><span>Uso total de IA hoje</span><span className="tnum" style={{ color: 'var(--ios-text-2)' }}>{Math.round(u.gastoPct * 100)}%</span></span>
                <BarraFina pct={u.gastoPct * 100} rotulo="Uso total de IA hoje" />
              </div>
              <ButtonRow onClick={() => atualizarUsoIA()}>Atualizar</ButtonRow>
            </Group>
          </>}
        </ComEsqueleto>
      </>}
    </Subtela>
  );
}
