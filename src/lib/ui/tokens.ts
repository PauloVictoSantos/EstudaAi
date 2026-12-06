// Cores da biblioteca visual para uso dentro de SVG (fill/stroke). Cada valor é a variável --g-* de src/app/game.css
// com o hex padrão como reserva, para funcionar também fora do app (testes, exportação). Nenhuma cor solta nos
// componentes: tudo sai daqui. Regra 60-30-10: 60% preto-azulado, 30% azul, 10% laranja; verde/amarelo/vermelho só
// para estados.
const v = (nome: string, hex: string) => `var(--g-${nome}, ${hex})`;

export const C = {
  bg: v('bg', '#0B0F1A'), surface: v('surface', '#121A2B'), surface2: v('surface2', '#1A2540'), line: v('line', '#2A3550'),
  muted: v('muted', '#A9B4CC'), locked: v('locked', '#5A6A8F'), text: v('text', '#FFFFFF'), sombra: v('sombra', '#12275E'),
  white: v('white', '#FFFFFF'), ice: v('ice', '#3A4766'),
  blue200: v('blue-200', '#BFD4FF'), blue400: v('blue-400', '#5B8DFF'), blue500: v('blue-500', '#2F6BFF'), blue700: v('blue-700', '#1F4BD1'), blue900: v('blue-900', '#12275E'),
  orange200: v('orange-200', '#FFD9A8'), orange300: v('orange-300', '#FFC27A'), orange400: v('orange-400', '#FFA94D'),
  orange500: v('orange-500', '#FF8A1F'), orange600: v('orange-600', '#E56F00'), orange700: v('orange-700', '#B85400'),
  success: v('success', '#22C55E'), successDark: v('success-dark', '#15803D'), onSuccess: v('on-success', '#052E16'),
  pending: v('pending', '#FACC15'), onPending: v('on-pending', '#1F1500'), danger: v('danger', '#DC2626'),
  /** núcleo da chama e creme da moeda: tons de laranja muito claros (parte do 10%) */
  cream: v('cream', '#FFE3B8'), core: v('core', '#FFB347'),
  /** preto e cinza-azulado fixos (não mudam com o tema): identidade das ligas Rubi, Obsidiana e Prata */
  night: v('night', '#0B0F1A'), steel: v('steel', '#A9B4CC'),
} as const;

export type Cor = keyof typeof C;
