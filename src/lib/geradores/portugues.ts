import { escolha, rng, type ExGerado } from './util';

// Lista curada (grafia conferida no VOLP). Sílabas separadas e posição da tônica contada do fim (0 = última).
const PALAVRAS: [string, string, number][] = [
  ['café', 'ca-fé', 0], ['sofá', 'so-fá', 0], ['jacaré', 'ja-ca-ré', 0], ['avó', 'a-vó', 0], ['você', 'vo-cê', 0],
  ['amor', 'a-mor', 0], ['papel', 'pa-pel', 0], ['comer', 'co-mer', 0], ['feliz', 'fe-liz', 0], ['urubu', 'u-ru-bu', 0],
  ['ninguém', 'nin-guém', 0], ['também', 'tam-bém', 0], ['robô', 'ro-bô', 0], ['chulé', 'chu-lé', 0], ['caju', 'ca-ju', 0],
  ['casa', 'ca-sa', 1], ['mesa', 'me-sa', 1], ['livro', 'li-vro', 1], ['fácil', 'fá-cil', 1], ['açúcar', 'a-çú-car', 1],
  ['lápis', 'lá-pis', 1], ['caráter', 'ca-rá-ter', 1], ['órfão', 'ór-fão', 1], ['hífen', 'hí-fen', 1], ['jovem', 'jo-vem', 1],
  ['táxi', 'tá-xi', 1], ['escola', 'es-co-la', 1], ['janela', 'ja-ne-la', 1], ['cadeira', 'ca-dei-ra', 1], ['problema', 'pro-ble-ma', 1],
  ['lâmpada', 'lâm-pa-da', 2], ['médico', 'mé-di-co', 2], ['pássaro', 'pás-sa-ro', 2], ['árvore', 'ár-vo-re', 2], ['música', 'mú-si-ca', 2],
  ['sábado', 'sá-ba-do', 2], ['número', 'nú-me-ro', 2], ['matemática', 'ma-te-má-ti-ca', 2], ['fôlego', 'fô-le-go', 2], ['lágrima', 'lá-gri-ma', 2],
  ['ônibus', 'ô-ni-bus', 2], ['exército', 'e-xér-ci-to', 2], ['público', 'pú-bli-co', 2], ['química', 'quí-mi-ca', 2], ['relâmpago', 're-lâm-pa-go', 2],
];
const CLASSE = ['Oxítona', 'Paroxítona', 'Proparoxítona'];
const QUAL = ['última', 'penúltima', 'antepenúltima'];

export function tonicidade(seed: number): ExGerado {
  const r = rng(seed);
  const [p, sep, t] = r.pick(PALAVRAS);
  const sil = sep.split('-'), tonica = sil[sil.length - 1 - t];
  return { tipo: 'escolha', alternativas: [...CLASSE], correta: t,
    enunciado: `Classifique a palavra **${p}** quanto à posição da sílaba tônica.`,
    explicacao: `${sep.replace(/-/g, ' · ')}: a sílaba mais forte é "${tonica}", a ${QUAL[t]}. Por isso, ${p} é ${CLASSE[t].toLowerCase()}.`,
    dicas: ['Fale a palavra em voz alta, chamando alguém de longe: a sílaba que você "estica" é a tônica.', 'Separe as sílabas e conte a partir do fim: última, penúltima, antepenúltima.'] };
}

/** Separações erradas plausíveis: juntar duas sílabas ou deslocar uma letra de fronteira. */
function variantes(sil: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < sil.length - 1; i++) {
    out.push([...sil.slice(0, i), sil[i] + sil[i + 1], ...sil.slice(i + 2)].join('-'));
    if (sil[i].length > 1) out.push([...sil.slice(0, i), sil[i].slice(0, -1), sil[i].slice(-1) + sil[i + 1], ...sil.slice(i + 2)].join('-'));
    if (sil[i + 1].length > 1) out.push([...sil.slice(0, i), sil[i] + sil[i + 1][0], sil[i + 1].slice(1), ...sil.slice(i + 2)].join('-'));
  }
  return out;
}

export function separacaoSilabica(seed: number): ExGerado {
  const r = rng(seed);
  let [p, sep] = r.pick(PALAVRAS);
  while (sep.split('-').length < 3) [p, sep] = r.pick(PALAVRAS); // 2 sílabas dão poucas variantes
  const sil = sep.split('-');
  return escolha(r, sep, r.shuffle(variantes(sil)), {
    enunciado: `Qual é a separação silábica correta de **${p}**?`,
    explicacao: `${p} → ${sep} (${sil.length} sílabas). Cada sílaba tem uma vogal como centro; dígrafos como ss e rr se separam.`,
    dicas: ['Fale devagar, batendo palmas a cada pedaço da palavra.', 'Toda sílaba tem vogal. Letras dobradas (ss, rr) ficam em sílabas diferentes.'],
  });
}

const PLURAIS: [string, string, string][] = [
  ['casa', 'casas', 'terminada em vogal: acrescenta -s'], ['jardim', 'jardins', 'terminada em -m: troca por -ns'],
  ['flor', 'flores', 'terminada em -r: acrescenta -es'], ['luz', 'luzes', 'terminada em -z: acrescenta -es'],
  ['jornal', 'jornais', 'terminada em -al: troca por -ais'], ['papel', 'papéis', 'terminada em -el tônico: troca por -éis'],
  ['funil', 'funis', 'terminada em -il tônico: troca por -is'], ['bombom', 'bombons', 'terminada em -m: troca por -ns'],
  ['mar', 'mares', 'terminada em -r: acrescenta -es'], ['rapaz', 'rapazes', 'terminada em -z: acrescenta -es'],
  ['animal', 'animais', 'terminada em -al: troca por -ais'], ['hotel', 'hotéis', 'terminada em -el tônico: troca por -éis'],
  ['nuvem', 'nuvens', 'terminada em -m: troca por -ns'], ['colher', 'colheres', 'terminada em -r: acrescenta -es'],
  ['lençol', 'lençóis', 'terminada em -ol tônico: troca por -óis'], ['farol', 'faróis', 'terminada em -ol tônico: troca por -óis'],
  ['livro', 'livros', 'terminada em vogal: acrescenta -s'], ['café', 'cafés', 'terminada em vogal: acrescenta -s'],
];
export function plural(seed: number): ExGerado {
  const r = rng(seed);
  const [s, pl, regra] = r.pick(PLURAIS);
  const sem = s.replace(/[lmrz]$/, '');
  return escolha(r, pl, [s + 's', s + 'es', sem + 'is', sem + 'ns', s + 'ses', pl.normalize('NFD').replace(/[́]/g, '').normalize('NFC')], {
    enunciado: `Qual é o plural de **${s}**?`,
    explicacao: `${s} → ${pl}. Regra: ${regra}.`,
    dicas: ['Olhe a última letra da palavra: a regra do plural depende dela.', 'Palavras em -m fazem -ns; em -r e -z fazem -es; em -l trocam o l por -is.'],
  });
}
