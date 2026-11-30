import { escolha, rng, type ExGerado } from './util';

const SUJEITOS: [string, 'am' | 'is' | 'are'][] = [
  ['I', 'am'], ['You', 'are'], ['He', 'is'], ['She', 'is'], ['It', 'is'], ['We', 'are'], ['They', 'are'],
  ['My mother', 'is'], ['The dogs', 'are'], ['Tom and Ana', 'are'], ['My friend', 'is'], ['The students', 'are'],
];
const COMPLEMENTOS = ['happy', 'tired', 'at home', 'from Brazil', 'hungry', 'ready', 'late', 'at school'];

export function toBe(seed: number): ExGerado {
  const r = rng(seed);
  const [s, v] = r.pick(SUJEITOS), c = r.pick(COMPLEMENTOS);
  const ALT = ['am', 'is', 'are'];
  const porque = v === 'am' ? 'com I usamos sempre am' : v === 'is' ? `"${s}" é uma pessoa ou coisa só (he/she/it)` : `"${s}" é ${s === 'You' ? 'you' : 'plural (we/they)'}`;
  return { tipo: 'escolha', alternativas: ALT, correta: ALT.indexOf(v),
    enunciado: `Complete: *${s} ___ ${c}.*`,
    explicacao: `${s} **${v}** ${c}. Usamos "${v}" porque ${porque}.`,
    dicas: ['I → am · he/she/it → is · you/we/they → are.', `Troque "${s}" por um pronome (I, you, he, she, it, we, they).`] };
}

const VERBOS: [string, string, string][] = [
  ['work', 'works', 'regra geral: + s'], ['play', 'plays', 'vogal + y: só + s'], ['read', 'reads', 'regra geral: + s'], ['buy', 'buys', 'vogal + y: só + s'],
  ['watch', 'watches', 'termina em -ch: + es'], ['wash', 'washes', 'termina em -sh: + es'], ['fix', 'fixes', 'termina em -x: + es'], ['miss', 'misses', 'termina em -ss: + es'],
  ['go', 'goes', 'termina em -o: + es'], ['do', 'does', 'termina em -o: + es'], ['study', 'studies', 'consoante + y: troca y por -ies'],
  ['cry', 'cries', 'consoante + y: troca y por -ies'], ['try', 'tries', 'consoante + y: troca y por -ies'], ['have', 'has', 'irregular: have → has'],
];
const COMPL = ['every day', 'on Mondays', 'in the morning', 'after dinner'];

export function terceiraPessoa(seed: number): ExGerado {
  const r = rng(seed);
  const [v, f, regra] = r.pick(VERBOS), suj = r.pick(['She', 'He', 'My brother', 'Ana']);
  const base = v.replace(/y$/, '');
  return escolha(r, f, [v + 's', v + 'es', base + 'ies', v, v + 'ys'], {
    enunciado: `Complete com o verbo **${v}** no presente simples: *${suj} ___ ${r.pick(COMPL)}.*`,
    explicacao: `${suj} **${f}**. Com he/she/it, o verbo muda: ${regra}.`,
    dicas: ['Com he, she e it, o verbo no presente simples ganha -s (ou -es).', 'Verbos em -ch, -sh, -x, -ss, -o: + es. Consoante + y: -ies.'],
  });
}

const UNI = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const DEZ = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export const porExtenso = (n: number) => (n < 20 ? UNI[n] : DEZ[Math.floor(n / 10)] + (n % 10 ? '-' + UNI[n % 10] : ''));

export function numeros(seed: number): ExGerado {
  const r = rng(seed);
  const n = r.int(13, 99), certa = porExtenso(n);
  const troca = n >= 13 && n <= 19 ? porExtenso((n - 10) * 10) : n % 10 === 0 && n <= 90 && n >= 30 ? porExtenso(n / 10 + 10) : porExtenso(n < 99 ? n + 1 : n - 2);
  return escolha(r, certa, [troca, certa.replace('forty', 'fourty'), porExtenso(n - 1), porExtenso(n + 10 > 99 ? n - 10 : n + 10), certa.replace('-', ' ')], {
    enunciado: `Como se escreve **${n}** em inglês?`,
    explicacao: `${n} = ${certa}.${n >= 40 && n < 50 ? ' Atenção: forty não tem "u".' : ''}${n >= 13 && n <= 19 ? ' Números de 13 a 19 terminam em -teen; as dezenas (30, 40…) terminam em -ty.' : ''} Números compostos de 21 a 99 levam hífen.`,
    dicas: ['13 a 19 terminam em -teen; 20, 30, 40… terminam em -ty.', 'De 21 a 99: dezena + hífen + unidade (ex.: twenty-one).'],
  });
}
