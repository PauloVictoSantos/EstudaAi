'use client';
// Plano do dia: lista numerada só de leitura; em "Editar", aparece o (−) vermelho (toque revela "Remover") e a alça
// (≡) para reordenar (dnd-kit: toque, mouse e teclado). As mesmas regras de antes: o plano nunca fica vazio.
import { useState } from 'react';
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Equal, Minus, Plus } from 'lucide-react';
import { Group, PickerRow } from '@/components/ios';
import { MATERIA_IDS } from '@/lib/trilha/materias';
import { NOME, useConfig, type M } from '../contexto';
import { Subtela } from '../Subtela';

function ItemPlano({ m, i, editando, podeTirar, revelado, revelar, tirar }: {
  m: M; i: number; editando: boolean; podeTirar: boolean; revelado: boolean; revelar: (m: M | null) => void; tirar: (m: M) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: m, disabled: !editando });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition, position: 'relative', zIndex: isDragging ? 5 : undefined, background: 'var(--ios-card)', boxShadow: isDragging ? '0 8px 24px rgba(0,0,0,0.18)' : undefined }}>
      <div className="ios-row" style={{ '--ios-inset': editando ? '54px' : '16px' } as React.CSSProperties}>
        {editando && (
          <button type="button" className="ios-menos" disabled={!podeTirar} aria-label={`Remover ${NOME[m]} do plano`} aria-expanded={revelado}
            onClick={() => revelar(revelado ? null : m)} style={{ opacity: podeTirar ? 1 : 0.35, transform: revelado ? 'rotate(-90deg)' : undefined, transition: 'transform 0.2s' }}>
            <Minus size={14} strokeWidth={3.5} />
          </button>
        )}
        <span className="ios-row-texto" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: 'var(--ios-text-2)', minWidth: '1.2em' }}>{i + 1}.</span>
          <span className="ios-bolinha" aria-hidden style={{ background: `var(--${m})` }} />
          {NOME[m]}
        </span>
        {editando && revelado && <button type="button" className="ios-remover" onClick={() => tirar(m)}>Remover</button>}
        {editando && !revelado && (
          <button type="button" ref={setActivatorNodeRef} className="ios-alca" aria-label={`Reordenar ${NOME[m]} (posição ${i + 1})`} {...attributes} {...listeners}>
            <Equal size={22} />
          </button>
        )}
      </div>
    </div>
  );
}

export function TelaPlano() {
  const { p, salvar } = useConfig();
  const [editando, setEditando] = useState(false), [revelado, setRevelado] = useState<M | null>(null);
  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 120, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const fimArrasto = (e: DragEndEvent) => {
    if (!p || !e.over || e.active.id === e.over.id) return;
    const de = p.ordem.indexOf(e.active.id as M), para = p.ordem.indexOf(e.over.id as M);
    salvar({ ordem: arrayMove(p.ordem, de, para) });
  };
  const tirar = (m: M) => { if (p && p.ordem.length > 1) { salvar({ ordem: p.ordem.filter(x => x !== m) }); setRevelado(null); } };
  const por = (m: M) => { if (p && !p.ordem.includes(m)) salvar({ ordem: [...p.ordem, m] }); };
  const acao = (
    <button type="button" className="ios-bar-acao" style={{ fontWeight: editando ? 600 : 400 }} aria-pressed={editando}
      onClick={() => { setEditando(e => !e); setRevelado(null); }}>{editando ? 'OK' : 'Editar'}</button>
  );

  return (
    <Subtela titulo="Plano do dia" grupos={[5, 1]} acao={acao}>
      {p => {
        const fora = MATERIA_IDS.filter(m => !p.ordem.includes(m));
        return <>
          <Group header="Matérias do plano" footer={fora.length ? undefined : 'Quais matérias entram no plano do dia e em que ordem. As outras continuam na trilha.'}>
            <DndContext sensors={sensores} collisionDetection={closestCenter} onDragEnd={fimArrasto}
              accessibility={{ screenReaderInstructions: { draggable: 'Para reordenar, pressione espaço, use as setas e pressione espaço de novo para soltar.' } }}>
              <SortableContext items={p.ordem} strategy={verticalListSortingStrategy}>
                <ol style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-label="Ordem das matérias no plano">
                  {p.ordem.map((m, i) => (
                    <li key={m}><ItemPlano m={m} i={i} editando={editando} podeTirar={p.ordem.length > 1} revelado={revelado === m} revelar={setRevelado} tirar={tirar} /></li>
                  ))}
                </ol>
              </SortableContext>
            </DndContext>
          </Group>
          {fora.length > 0 && (
            <Group header="Adicionar matéria" footer="Quais matérias entram no plano do dia e em que ordem. As outras continuam na trilha.">
              {fora.map(m => (
                <button key={m} type="button" className="ios-row" onClick={() => por(m)} style={{ '--ios-inset': '54px' } as React.CSSProperties} aria-label={`Adicionar ${NOME[m]} ao plano`}>
                  <span className="ios-mais" aria-hidden><Plus size={14} strokeWidth={3.5} /></span>
                  <span className="ios-row-texto" style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span className="ios-bolinha" aria-hidden style={{ background: `var(--${m})` }} />{NOME[m]}</span>
                </button>
              ))}
            </Group>
          )}
          <Group footer={'Usada no modo "dia ruim" (1 lição de 10 min).'} rotulo="Matéria favorita">
            <PickerRow id="favorita" rotulo="Matéria favorita" telaAnterior="Plano do dia" valor={p.favorita} onChange={v => salvar({ favorita: v as M })}
              opcoes={(Object.keys(NOME) as M[]).map(m => ({ v: m, label: NOME[m] }))} />
          </Group>
        </>;
      }}
    </Subtela>
  );
}
