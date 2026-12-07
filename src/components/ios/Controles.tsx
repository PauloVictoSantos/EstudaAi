'use client';
// Controles no estilo iOS: switch 51×31, segmentado, escolha em subtela (PickerRow, no lugar do Select) e horário.
import { useEffect, useId, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Check, type LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { Switch as SwitchP, ToggleGroup as ToggleP } from 'radix-ui';
import { useMotionSafe } from '@/lib/ui/motion';
import { Group, IosScreen, LargeTitleHeader, Row, useVibrar } from './Base';

export function IosSwitch({ id, checked, onChange, rotuloId, disabled }: { id?: string; checked: boolean; onChange: (v: boolean) => void; rotuloId?: string; disabled?: boolean }) {
  const vibrar = useVibrar();
  return (
    <SwitchP.Root id={id} className="ios-switch" checked={checked} disabled={disabled} aria-labelledby={rotuloId} onCheckedChange={v => { vibrar(); onChange(v); }}>
      <SwitchP.Thumb className="ios-switch-botao" />
    </SwitchP.Root>
  );
}

export function SwitchRow({ rotulo, checked, onChange, icone, cor, disabled }: { rotulo: string; checked: boolean; onChange: (v: boolean) => void; icone?: LucideIcon; cor?: string; disabled?: boolean }) {
  const id = useId();
  return (
    <Row rotulo={rotulo} icone={icone} cor={cor} idRotulo={`${id}-r`}>
      <IosSwitch checked={checked} onChange={onChange} rotuloId={`${id}-r`} disabled={disabled} />
    </Row>
  );
}

/** Segmentado (2 a 5 opções curtas) que ocupa a largura da linha. Com `rotulo`, o rótulo vem acima. */
export function SegmentedRow<T extends string>({ rotulo, valor, opcoes, onChange, extra }: {
  rotulo: string; valor: T; opcoes: { v: T; label: string }[]; onChange: (v: T) => void; extra?: ReactNode;
}) {
  const vibrar = useVibrar();
  return (
    <div className="ios-row ios-row-empilhada">
      <span className="ios-row-texto" aria-hidden>{rotulo}</span>
      <ToggleP.Root type="single" className="ios-seg" value={valor} aria-label={rotulo} onValueChange={v => { if (v && v !== valor) { vibrar(); onChange(v as T); } }}>
        {opcoes.map(o => <ToggleP.Item key={o.v} value={o.v} className="ios-seg-item">{o.label}</ToggleP.Item>)}
      </ToggleP.Root>
      {extra}
    </div>
  );
}

/** Rótulo + "pílula" com o horário (input nativo: abre o seletor do celular). */
export function TimeRow({ rotulo, valor, onChange, icone, cor }: { rotulo: string; valor: string; onChange: (v: string) => void; icone?: LucideIcon; cor?: string }) {
  const id = useId();
  const [v, setV] = useState(valor);
  useEffect(() => setV(valor), [valor]);
  return (
    <Row rotulo={rotulo} htmlFor={id} icone={icone} cor={cor}>
      <input id={id} type="time" className="ios-time" value={v} onChange={e => setV(e.target.value)}
        onBlur={() => { if (v && v !== valor) onChange(v); }} />
    </Row>
  );
}

/**
 * Valor atual em cinza + chevron; ao tocar, empurra uma subtela (?escolher=id, então o "voltar" do navegador
 * funciona) com as opções e um ✓ azul na escolhida. Ao escolher, salva e volta.
 */
export function PickerRow<T extends string>({ id, rotulo, valor, opcoes, onChange, telaAnterior, icone, cor, footer }: {
  id: string; rotulo: string; valor: T; opcoes: { v: T; label: string }[]; onChange: (v: T) => void;
  /** título da tela onde a linha está (vira o "‹ Voltar" da lista) */
  telaAnterior: string; icone?: LucideIcon; cor?: string; footer?: ReactNode;
}) {
  const router = useRouter(), path = usePathname(), busca = useSearchParams();
  const aberta = busca.get('escolher') === id;
  const atual = opcoes.find(o => o.v === valor)?.label ?? valor;
  const [alvo, setAlvo] = useState<HTMLElement | null>(null);
  useEffect(() => { setAlvo(document.getElementById('ios-picker-alvo')); }, []);
  const abrir = () => router.push(`${path}?escolher=${id}`, { scroll: false });
  const fechar = () => history.back();
  return (
    <>
      <Row rotulo={rotulo} valor={atual} icone={icone} cor={cor} onClick={abrir} chevron />
      {aberta && alvo && createPortal(
        <TelaEscolha titulo={rotulo} anterior={telaAnterior} path={path} footer={footer}>
          {opcoes.map(o => (
            <Row key={o.v} rotulo={o.label} atual={o.v === valor} onClick={() => { if (o.v !== valor) onChange(o.v); fechar(); }}>
              {o.v === valor && <Check className="ios-check" size={20} strokeWidth={2.6} aria-label="selecionado" />}
            </Row>
          ))}
        </TelaEscolha>, alvo)}
    </>
  );
}

function TelaEscolha({ titulo, anterior, path, footer, children }: { titulo: string; anterior: string; path: string; footer?: ReactNode; children: ReactNode }) {
  const { reduzido } = useMotionSafe();
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <motion.div className="ios-picker" initial={reduzido ? false : { x: '100%' }} animate={{ x: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.9, 0.3, 1] }}
      style={{ position: 'absolute', inset: 0, zIndex: 16, display: 'flex', flexDirection: 'column', background: 'var(--ios-bg)' }}>
      <IosScreen>
        <LargeTitleHeader titulo={titulo} anterior={{ rotulo: anterior, href: path, aoVoltar: () => history.back() }} />
        <Group footer={footer} rotulo={titulo}>{children}</Group>
      </IosScreen>
    </motion.div>
  );
}
