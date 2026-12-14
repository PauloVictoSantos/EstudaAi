// Motor da Gota portado do Mascot.dc.html (Etapa A · laboratório de movimentos).
// Camadas: locomoção, corpo (squash/stretch), rosto (mistura de expressões) e efeitos (partículas).
/* eslint-disable */
export function criarMotor() {
var PI = Math.PI;
function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function seg(t, a, b) { return cl((t - a) / (b - a), 0, 1); }
function sm(t) { return t * t * (3 - 2 * t); }
function io(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function ob(t) { var c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
function bell(t, c, w) { var d = (t - c) / w; return Math.exp(-d * d); }
function damp(t, f, k) { return Math.sin(2 * PI * f * t) * Math.exp(-k * t); }
function hop(t, a, b, h) { var u = seg(t, a, b); return u > 0 && u < 1 ? -4 * h * u * (1 - u) : 0; }
function env(t, a, b) { return sm(seg(t, 0, a)) * (1 - sm(seg(t, b, 1))); }
function rnd(a, b) { return a + Math.random() * (b - a); }
function sgn(v) { return v < 0 ? -1 : 1; }
function S(t) { return Math.sin(PI * t); }

var KEYS = ['joy', 'surp', 'worry', 'focus', 'sad', 'sleep', 'star', 'wince', 'cheer', 'lookX', 'lookY', 'winkL', 'winkR', 'bulb', 'thought', 'flame', 'confetti', 'surpLines', 'spark'];
var RAW = { winkL: 1, winkR: 1 };
var MOODS = {
normal: {},
feliz: { joy: 0.9, cheer: 0.15 },
pensativo: { focus: 0.6, lookX: 0.7, lookY: -0.7, thought: 1 },
surpreso: { surp: 1, surpLines: 1 },
comemorando: { joy: 1, cheer: 1, confetti: 1 },
triste: { sad: 1 },
incentivando: { joy: 0.6, focus: 0.25, spark: 1 },
explicando: { joy: 0.35, cheer: 0.35, bulb: 1, lookX: -0.3 },
sequencia: { star: 1, joy: 1, cheer: 0.6, flame: 1 },
dormindo: { sleep: 1 }
};
function moodF(m) { var f = {}; KEYS.forEach(function (k) { f[k] = 0; }); var s = MOODS[m] || {}; Object.keys(s).forEach(function (k) { f[k] = s[k]; }); return f; }

function face(f, bl, br, talk) {
var happy = sm(cl((f.joy - 0.5) / 0.35, 0, 1)) * (1 - f.star) * (1 - f.sleep) * (1 - f.wince);
var es = 1 + 0.22 * f.surp;
var lx = f.lookX * 5, ly = f.lookY * 4;
var o = {};
o.gEL = { transform: 'translate(' + (82 + lx).toFixed(2) + ' ' + (82 + ly).toFixed(2) + ')' };
o.gER = { transform: 'translate(' + (118 + lx).toFixed(2) + ' ' + (82 + ly).toFixed(2) + ')' };
function eye(b) {
var shut = cl(b, 0, 1);
var open = (1 - shut) * (1 - f.sleep) * (1 - f.wince) * (1 - happy) * (1 - f.star);
var closed = Math.max(f.sleep, (1 - happy) * (1 - f.star) * (1 - f.wince) * (shut > 0.6 ? 1 : 0));
return { ball: { rx: (9 * es).toFixed(2), ry: Math.max(0.01, 12 * es * open).toFixed(2), opacity: open > 0.04 ? 1 : 0 }, closed: { opacity: cl(closed, 0, 1).toFixed(2) } };
}
var L = eye(Math.max(bl, f.winkL)), R = eye(Math.max(br, f.winkR));
o.bL = L.ball; o.bR = R.ball; o.cL = L.closed; o.cR = R.closed;
var hL = happy * (1 - cl(f.winkL * 2 - 1, 0, 1)), hR = happy * (1 - cl(f.winkR * 2 - 1, 0, 1));
o.hL = { opacity: hL.toFixed(2) }; o.hR = { opacity: hR.toFixed(2) };
o.wL = { opacity: f.wince.toFixed(2) }; o.wR = { opacity: f.wince.toFixed(2) };
o.sL = { opacity: (f.star * (1 - f.sleep)).toFixed(2) }; o.sR = { opacity: (f.star * (1 - f.sleep)).toFixed(2) };
var yo = 63 - 9 * f.surp + 2 * f.sad - f.worry + ly, yi = 63 - 9 * f.surp - 8 * f.worry - 5 * f.sad + 7 * f.focus + ly;
var bop = cl(f.surp + f.worry + f.focus + f.sad * 1.2, 0, 1) * (1 - f.sleep * 0.6);
o.brL = { d: 'M' + (70 + lx) + ' ' + yo.toFixed(2) + 'Q' + (81 + lx) + ' ' + (Math.min(yo, yi) - 3).toFixed(2) + ' ' + (92 + lx) + ' ' + yi.toFixed(2), opacity: bop.toFixed(2) };
o.brR = { d: 'M' + (130 + lx) + ' ' + yo.toFixed(2) + 'Q' + (119 + lx) + ' ' + (Math.min(yo, yi) - 3).toFixed(2) + ' ' + (108 + lx) + ' ' + yi.toFixed(2), opacity: bop.toFixed(2) };
var my = 106 + ly * 0.5, mx = 100 + lx * 0.4;
var w = 9 + 7 * f.joy + 3 * f.cheer - 3 * f.worry - 2 * f.focus + f.surp;
w = lerp(w, 6, f.surp * 0.6 * (1 - f.joy));
var c = 9 * f.joy + 4 * f.cheer - 8 * f.sad - 3 * f.worry;
var op = talk * 7 + f.surp * 13 * (1 - f.joy * 0.6) + f.cheer * 11 + f.sleep * 2;
w = lerp(w, 10, f.wince); c = lerp(c, -2, f.wince); op = lerp(op, 1, f.wince);
w = lerp(w, 6, f.sleep);
o.mo = { d: 'M' + (mx - w).toFixed(2) + ' ' + my.toFixed(2) + 'Q' + mx.toFixed(2) + ' ' + (my + c - op * 0.3).toFixed(2) + ' ' + (mx + w).toFixed(2) + ' ' + my.toFixed(2) + 'Q' + mx.toFixed(2) + ' ' + (my + c + op * 1.6).toFixed(2) + ' ' + (mx - w).toFixed(2) + ' ' + my.toFixed(2) + 'Z' };
o.chL = { opacity: (f.joy * 0.55).toFixed(2) }; o.chR = { opacity: (f.joy * 0.55).toFixed(2) };
o.tear = { opacity: cl((f.sad - 0.5) * 2, 0, 1).toFixed(2) };
o.sweat = { opacity: cl(f.wince + f.worry * 0.6 - 0.3, 0, 1).toFixed(2) };
['bulb', 'thought', 'flame', 'confetti', 'surpLines', 'spark'].forEach(function (k) { o[k] = { opacity: cl(f[k], 0, 1).toFixed(2) }; });
return o;
}

var C = {};
C.quique = { label: 'Quique', dur: 700, layers: { loc: 'salto curto', corpo: 'achata → estica → achata', rosto: 'alegria', fx: '—' },
variants: [{ name: 'baixo e largo', h: 0.12, sq: 0.2, st: 0.08, tw: 0 }, { name: 'alto e fino', h: 0.28, sq: 0.12, st: 0.22, tw: 0 }, { name: 'com torção', h: 0.18, sq: 0.15, st: 0.12, tw: 16 }],
fn: function (t, p, U) { var h = p.h * p.j, u = seg(t, 0.18, 0.64), pre = bell(t, 0.1, 0.07) * p.sq, land = bell(t, 0.7, 0.06) * p.sq * 1.2, wob = t > 0.72 ? damp((t - 0.72) / 0.28, 2.2, 3.5) * 0.07 : 0;
return { y: hop(t, 0.18, 0.64, h) * U, sx: 1 + pre * 0.8 + land * 0.9 - wob - p.st * 0.5 * S(u), sy: 1 - pre - land + wob + p.st * S(u), r: p.tw * p.dir * S(u), f: { joy: 0.85, cheer: 0.35 }, w: env(t, 0.15, 0.8) }; } };
C.aceno = { label: 'Aceno de corpo', dur: 760, layers: { loc: 'leve elevação', corpo: 'inclina de um lado ao outro', rosto: 'alegria + olhar', fx: '—' },
variants: [{ name: 'inclinação dupla', a: 13, n: 2, look: 0 }, { name: 'balanço com olhar', a: 9, n: 3, look: 1 }],
fn: function (t, p, U) { return { r: p.a * p.dir * damp(t, p.n * 0.9, 2.2) * 1.6, y: -0.05 * U * S(t), sx: 1 + 0.04 * Math.sin(2 * PI * t * p.n), sy: 1 - 0.03 * Math.sin(2 * PI * t * p.n), f: { joy: 0.9, cheer: 0.2, lookX: p.look ? p.dir * 0.6 : 0 }, w: env(t, 0.12, 0.78) }; } };
C.piscadela = { label: 'Piscadela', dur: 680, layers: { loc: '—', corpo: 'inclina para o lado do olho', rosto: 'piscada + sorriso', fx: 'brilho no olho' },
variants: [{ name: 'olho direito', eye: 1 }, { name: 'olho esquerdo', eye: -1 }],
fn: function (t, p, U, c) { var k = cl(bell(t, 0.45, 0.16) * 1.6, 0, 1); var o = { r: 9 * p.eye * sm(seg(t, 0, 0.3)) * (1 - sm(seg(t, 0.7, 1))), y: -0.03 * U * S(t), f: { joy: 0.75, cheer: 0.25, winkR: p.eye > 0 ? k : 0, winkL: p.eye < 0 ? k : 0 }, w: env(t, 0.1, 0.85) };
if (t > 0.42 && c.once('s')) { o.emit = [['spark', 3, { dx: p.eye * 0.18, dy: -0.16, sp: 0.6 }]]; } return o; } };
C.gelatina = { label: 'Tremida de gelatina', dur: 720, layers: { loc: '—', corpo: 'oscilação elástica amortecida', rosto: 'alegria', fx: '—' },
variants: [{ name: 'vertical', ax: 'v' }, { name: 'lateral', ax: 'h' }],
fn: function (t, p, U) { var d = damp(t, 3, 3.2); if (p.ax === 'v') { return { sy: 1 + 0.16 * d, sx: 1 - 0.12 * d, f: { joy: 0.75, cheer: 0.2 }, w: env(t, 0.1, 0.8) }; }
return { x: 0.05 * U * d, r: 7 * d * p.dir, sx: 1 + 0.05 * Math.abs(d), f: { joy: 0.75, cheer: 0.3 }, w: env(t, 0.1, 0.8) }; } };
C.piao = { label: 'Pião', dur: 820, layers: { loc: 'pulinho', corpo: 'gira no próprio eixo', rosto: 'alegria (some de costas)', fx: '—' },
variants: [{ name: 'uma volta', turns: 1, h: 0.08 }, { name: 'duas voltas rápidas', turns: 2, h: 0.14 }],
fn: function (t, p, U) { var u = io(seg(t, 0.05, 0.85)); return { turn: Math.cos(2 * PI * p.turns * u), y: hop(t, 0.05, 0.85, p.h) * U, sy: 1 + 0.06 * S(u) - 0.12 * bell(t, 0.9, 0.05), sx: 1 + 0.1 * bell(t, 0.9, 0.05), f: { joy: 0.85, cheer: 0.3 }, w: env(t, 0.1, 0.85) }; } };
C.surpresaAlegria = { label: 'Surpresa → alegria', dur: 1050, layers: { loc: 'salto de susto', corpo: 'estica para cima e treme', rosto: 'surpresa que vira alegria', fx: 'faíscas' },
variants: [{ name: 'pula de surpresa', back: 0 }, { name: 'recua e comemora', back: 1 }],
fn: function (t, p, U, c) { var o = { f: t < 0.4 ? { surp: 1 } : { joy: 1, cheer: 0.6 }, w: env(t, 0.06, 0.88) };
if (p.back) { o.x = -p.dir * 0.12 * U * sm(seg(t, 0, 0.25)) * (1 - sm(seg(t, 0.45, 0.7))); o.y = hop(t, 0.55, 0.85, 0.18) * U; o.sy = 1 - 0.1 * bell(t, 0.2, 0.08) + 0.12 * bell(t, 0.7, 0.08); o.sx = 1 + 0.08 * bell(t, 0.2, 0.08); }
else { o.y = hop(t, 0.02, 0.36, 0.16) * U; o.sy = 1 + 0.14 * bell(t, 0.17, 0.1) + 0.12 * damp(seg(t, 0.4, 1), 2.5, 3); o.sx = 1 - 0.08 * bell(t, 0.17, 0.1) - 0.08 * damp(seg(t, 0.4, 1), 2.5, 3); }
if (t > 0.4 && c.once('s')) { o.emit = [['spark', 7, { dx: 0, dy: -0.1, sp: 1 }]]; } return o; } };
C.saltoDuplo = { label: 'Salto duplo', dur: 1080, layers: { loc: 'dois saltos, o 2º mais alto', corpo: 'achata entre os saltos', rosto: 'alegria aberta', fx: 'faíscas no topo' },
variants: [{ name: 'dois pulos', flip: 0 }, { name: 'segundo com cambalhota', flip: 360 }],
fn: function (t, p, U, c) { var u2 = seg(t, 0.48, 0.88); var o = { y: (hop(t, 0.08, 0.42, 0.22) + hop(t, 0.48, 0.88, 0.4)) * U, r: p.flip ? p.flip * p.dir * io(u2) : 7 * p.dir * S(u2), sy: 1 - 0.16 * bell(t, 0.06, 0.04) - 0.2 * bell(t, 0.45, 0.04) - 0.22 * bell(t, 0.92, 0.05) + 0.12 * S(u2), sx: 1 + 0.14 * bell(t, 0.06, 0.04) + 0.16 * bell(t, 0.45, 0.04) + 0.18 * bell(t, 0.92, 0.05), f: { joy: 1, cheer: 0.55 }, w: env(t, 0.06, 0.9) };
if (t > 0.68 && c.once('s')) { o.emit = [['spark', 6, { dx: 0, dy: -0.2, sp: 0.9 }]]; } return o; } };
C.giro = { label: 'Giro no ar', dur: 960, layers: { loc: 'salto alto', corpo: 'gira 360°, estica no ar', rosto: 'olhos de estrela no topo', fx: 'explosão de faíscas' },
variants: [{ name: 'horário', d: 1, pi: 0 }, { name: 'anti-horário', d: -1, pi: 0 }, { name: 'em pião', d: 1, pi: 1 }],
fn: function (t, p, U, c) { var u = io(seg(t, 0.2, 0.76)); var o = { y: hop(t, 0.14, 0.82, 0.46) * U, sy: 1 - 0.13 * bell(t, 0.1, 0.05) - 0.22 * bell(t, 0.87, 0.05) + 0.1 * S(seg(t, 0.14, 0.82)), sx: 1 + 0.1 * bell(t, 0.1, 0.05) + 0.18 * bell(t, 0.87, 0.05), f: { joy: 1, cheer: 0.6, star: bell(t, 0.48, 0.16) > 0.5 ? 1 : 0 }, w: env(t, 0.08, 0.9) };
if (p.pi) { o.turn = Math.cos(2 * PI * u); } else { o.r = 360 * p.d * u; }
if (t > 0.48 && c.once('s')) { o.emit = [['spark', 10, { dx: 0, dy: -0.1, sp: 1.3 }]]; } return o; } };
C.cambalhota = { label: 'Cambalhota', dur: 1050, layers: { loc: 'avança em arco e volta', corpo: 'rola 360° para frente', rosto: 'alegria', fx: '—' },
variants: [{ name: 'para frente', k: 1 }, { name: 'para trás', k: -1 }],
fn: function (t, p, U) { var u = io(seg(t, 0.1, 0.72)); return { x: p.dir * 0.3 * U * (sm(seg(t, 0.1, 0.72)) - sm(seg(t, 0.8, 1))), y: (hop(t, 0.1, 0.72, 0.34) + hop(t, 0.8, 1, 0.06)) * U, r: 360 * p.dir * p.k * u, sy: 1 - 0.18 * bell(t, 0.07, 0.04) - 0.2 * bell(t, 0.75, 0.04), sx: 1 + 0.14 * bell(t, 0.07, 0.04) + 0.16 * bell(t, 0.75, 0.04), f: { joy: 0.9, cheer: 0.4 }, w: env(t, 0.08, 0.9) }; } };
C.vooLoop = { label: 'Voo em loop', dur: 1500, layers: { loc: 'trajetória fechada no ar', corpo: 'inclina na curva', rosto: 'estrela + alegria', fx: 'rastro + faíscas' },
variants: [{ name: 'loop vertical', m: 0 }, { name: 'oito no ar', m: 1 }],
fn: function (t, p, U, c) { var u = io(seg(t, 0.08, 0.88)), R = 0.7 * U * p.j; var o = { f: { star: 1, joy: 1, cheer: 0.7 }, w: env(t, 0.08, 0.9), trail: t > 0.08 && t < 0.88 };
if (p.m) { o.x = p.dir * R * Math.sin(2 * PI * u); o.y = -0.6 * U * S(u) - 0.3 * U * Math.sin(4 * PI * u); o.r = p.dir * 25 * Math.cos(2 * PI * u); }
else { o.x = p.dir * R * Math.sin(2 * PI * u); o.y = -R * (1 - Math.cos(2 * PI * u)) - 0.25 * U * S(u); o.r = p.dir * 360 * u; }
o.sy = 1 - 0.16 * bell(t, 0.05, 0.03) - 0.22 * bell(t, 0.93, 0.04); o.sx = 1 + 0.12 * bell(t, 0.05, 0.03) + 0.18 * bell(t, 0.93, 0.04);
if (t > 0.9 && c.once('s')) { o.emit = [['spark', 8, { dx: 0, dy: 0, sp: 1.1 }]]; } return o; } };
C.careta = { label: 'Careta de “ops”', dur: 520, layers: { loc: 'recua um pouco', corpo: 'encolhe e treme', rosto: 'olhos apertados → preocupação leve', fx: 'gotinha de suor' },
variants: [{ name: 'recuo', sh: 0 }, { name: 'tremidinha', sh: 1 }],
fn: function (t, p, U, c) { var o = { f: t < 0.55 ? { wince: 1 } : { worry: 0.45 }, w: env(t, 0.05, 0.85), r: -6 * p.dir * env(t, 0.1, 0.7) };
if (p.sh) { o.x = 0.025 * U * Math.sin(2 * PI * 7 * t) * (1 - t); } else { o.y = 0.035 * U * sm(seg(t, 0, 0.15)) * (1 - sm(seg(t, 0.6, 1))); }
o.sx = 1 + 0.1 * bell(t, 0.12, 0.08); o.sy = 1 - 0.12 * bell(t, 0.12, 0.08);
if (t > 0.2 && c.once('s')) { o.emit = [['drop', 1, { dx: 0.22, dy: -0.28, sp: 0.2 }]]; } return o; } };
C.incentivo = { label: 'Incentivo', dur: 1000, layers: { loc: 'assente com o corpo', corpo: 'inclina e “acena com a cabeça”', rosto: 'sorriso + foco', fx: 'faíscas' },
variants: [{ name: 'aceno de cabeça', m: 0 }, { name: 'punho de gelatina', m: 1 }],
fn: function (t, p, U, c) { var o = { w: env(t, 0.1, 0.85) };
if (p.m) { o.sy = 1 + 0.2 * bell(t, 0.35, 0.1) + 0.08 * damp(seg(t, 0.45, 1), 2.5, 3); o.sx = 1 - 0.1 * bell(t, 0.35, 0.1); o.y = -0.1 * U * bell(t, 0.35, 0.1); o.f = { joy: 0.7, cheer: 0.3, focus: 0.3 }; }
else { o.y = 0.03 * U * Math.abs(Math.sin(3 * PI * t)); o.r = 5 * p.dir * S(t); o.f = { joy: 0.6, focus: 0.35 }; }
if (t > 0.38 && c.once('s')) { o.emit = [['spark', 5, { dx: 0.25 * p.dir, dy: -0.3, sp: 0.7 }]]; } return o; } };
C.pensar = { label: 'Pensar → ideia', dur: 1550, layers: { loc: 'pulinho na ideia', corpo: 'inclina, depois estica', rosto: 'foco olhando para cima → alegria', fx: 'lâmpada + faíscas' },
variants: [{ name: 'olha para cima', m: 0 }],
fn: function (t, p, U, c) { var a = t < 0.55; var o = { r: 10 * p.dir * sm(seg(t, 0, 0.25)) * (1 - sm(seg(t, 0.55, 0.7))), y: hop(t, 0.56, 0.76, 0.12) * U, sy: 1 + 0.1 * bell(t, 0.62, 0.06), f: a ? { focus: 0.85, lookX: p.dir * 0.8, lookY: -0.85, thought: 1 } : { joy: 0.45, cheer: 0.3, surp: bell(t, 0.62, 0.07) * 0.7, bulb: 1 }, w: env(t, 0.08, 0.92) };
if (t > 0.58 && c.once('s')) { o.emit = [['spark', 5, { dx: 0.32, dy: -0.5, sp: 0.6 }]]; } return o; } };
C.murcha = { label: 'Murcha', dur: 1000, layers: { loc: 'afunda', corpo: 'achata devagar', rosto: 'tristeza olhando para baixo', fx: 'lágrima' },
variants: [{ name: 'afunda devagar' }],
fn: function (t, p, U, c) { var k = sm(seg(t, 0, 0.4)); var o = { sy: 1 - 0.1 * k, sx: 1 + 0.06 * k, y: 0.04 * U * k, r: -4 * p.dir * k, f: { sad: 1, lookY: 0.7, lookX: p.dir * 0.3 }, w: env(t, 0.1, 0.98) };
if (t > 0.55 && c.once('s')) { o.emit = [['drop', 1, { dx: -0.14, dy: -0.12, sp: 0.1 }]]; } return o; } };
C.comemorar = { label: 'Comemoração', dur: 1700, layers: { loc: 'salto grande + quiques', corpo: 'gira / pião / sequência de pulos', rosto: 'estrela + boca aberta', fx: 'confete' },
variants: [{ name: 'giro com confete', m: 0 }, { name: 'pulos de festa', m: 1 }, { name: 'pião com confete', m: 2 }],
fn: function (t, p, U, c) { var o = { f: { joy: 1, cheer: 1, star: t > 0.25 && t < 0.72 ? 1 : 0 }, w: env(t, 0.06, 0.92) };
if (p.m === 1) { o.y = (hop(t, 0.05, 0.33, 0.25) + hop(t, 0.36, 0.64, 0.32) + hop(t, 0.67, 0.95, 0.38)) * U; o.r = 12 * (S(seg(t, 0.05, 0.33)) - S(seg(t, 0.36, 0.64)) + S(seg(t, 0.67, 0.95))) * p.dir;
o.sy = 1 - 0.16 * (bell(t, 0.34, 0.03) + bell(t, 0.65, 0.03) + bell(t, 0.96, 0.03)); o.sx = 2 - o.sy;
if (t > 0.2 && c.once('a')) { o.emit = [['confetti', 8, { dx: 0, dy: -0.3 }]]; } if (t > 0.5 && c.once('b')) { o.emit = [['confetti', 8, { dx: 0, dy: -0.3 }]]; } if (t > 0.8 && c.once('c')) { o.emit = [['confetti', 10, { dx: 0, dy: -0.3 }]]; } return o; }
o.y = (hop(t, 0.1, 0.62, 0.55) + hop(t, 0.7, 0.82, 0.1) + hop(t, 0.84, 0.96, 0.05)) * U;
o.sy = 1 - 0.2 * bell(t, 0.07, 0.04) - 0.24 * bell(t, 0.66, 0.04) + 0.12 * S(seg(t, 0.1, 0.62)); o.sx = 1 + 0.16 * bell(t, 0.07, 0.04) + 0.2 * bell(t, 0.66, 0.04);
if (p.m === 2) { o.turn = Math.cos(4 * PI * io(seg(t, 0.15, 0.6))); } else { o.r = 360 * p.dir * io(seg(t, 0.15, 0.58)); }
if (t > 0.36 && c.once('a')) { o.emit = [['confetti', 22, { dx: 0, dy: -0.2 }]]; } return o; } };
C.entrar = { label: 'Surgir', dur: 560, layers: { loc: '—', corpo: 'cresce com elástico', rosto: 'alegria', fx: '—' },
variants: [{ name: 'pop elástico' }],
fn: function (t, p, U) { var k = ob(seg(t, 0, 0.75)); return { bs: Math.max(0.01, p.s0 * k), op: cl(t * 4, 0, 1), sy: 1 + 0.08 * damp(seg(t, 0.5, 1), 2, 4), f: { joy: 0.6 }, w: env(t, 0.1, 0.85) }; } };
function bez(a, b, c, u) { return (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * c; }
C.vooEntrar = { label: 'Entrada voando', dur: 1050, move: 1, layers: { loc: 'curva de fora da tela até o ponto', corpo: 'inclina na curva, achata no pouso', rosto: 'olha para onde vai → alegria', fx: 'rastro' },
variants: [{ name: 'mergulho', m: 0 }, { name: 'rasante', m: 1 }],
fn: function (t, p, U) { var sx0 = p.x0 + (p.m ? p.dir * p.W * 1.2 : p.dir * p.W * 0.45), sy0 = p.y0 - (p.m ? 0.15 * U : p.H * 1.3);
var cx = p.m ? p.x0 + p.dir * 0.3 * U : sx0, cy = p.m ? p.y0 - 0.6 * U : p.y0 - 0.4 * U;
var u = 1 - Math.pow(1 - seg(t, 0, 0.78), 2.2), ov = p.m ? -p.dir * 0.12 * U * bell(t, 0.82, 0.07) : 0;
var dx = bez(sx0, cx, p.x0, Math.min(1, u + 0.02)) - bez(sx0, cx, p.x0, u);
return { bx: bez(sx0, cx, p.x0, u) + ov, by: bez(sy0, cy, p.y0, u), r: cl(-dx * 1.4, -28, 28) * (1 - sm(seg(t, 0.6, 0.85))), sy: 1 - 0.07 * S(seg(t, 0, 0.78)) - 0.22 * bell(t, 0.84, 0.05), sx: 1 + 0.1 * S(seg(t, 0, 0.78)) + 0.2 * bell(t, 0.84, 0.05), trail: t < 0.76, f: t < 0.75 ? { joy: 0.5, lookX: -p.dir * 0.8 } : { joy: 0.9, cheer: 0.3 }, w: 1 - sm(seg(t, 0.9, 1)) }; } };
C.vooSair = { label: 'Saída voando', dur: 850, move: 1, layers: { loc: 'decola e sai da tela', corpo: 'antecipa achatando, estica ao subir', rosto: 'alegria olhando o destino', fx: 'rastro' },
variants: [{ name: 'para cima', m: 0 }, { name: 'para o lado', m: 1 }],
fn: function (t, p, U) { var tx = p.x0 + p.dir * (p.m ? p.W * 1.3 : p.W * 0.5), ty = p.y0 - (p.m ? 0.4 * U : p.H * 1.4);
var u = Math.pow(seg(t, 0.2, 1), 1.8), cx = p.x0 + p.dir * 0.1 * U, cy = ty;
return { bx: bez(p.x0, cx, tx, u), by: bez(p.y0, cy, ty, u), sy: 1 - 0.2 * bell(t, 0.12, 0.06) + 0.16 * S(seg(t, 0.2, 0.7)), sx: 1 + 0.16 * bell(t, 0.12, 0.06) - 0.1 * S(seg(t, 0.2, 0.7)), r: p.dir * 22 * sm(seg(t, 0.2, 0.5)), trail: t > 0.2, f: { joy: 0.7, lookX: p.dir * 0.8, lookY: -0.4 }, w: 1 }; } };
C.deslocar = { label: 'Deslocar até um ponto', dur: 0, move: 1, layers: { loc: 'arco até o alvo (camada Motion)', corpo: 'antecipa, estica no ar, pousa', rosto: 'olha para o destino', fx: 'rastro em distâncias longas' },
variants: [{ name: 'voo em arco', m: 0 }, { name: 'quicando', m: 1 }, { name: 'disparada', m: 2 }],
fn: function (t, p, U) { var dist = Math.hypot(p.tx - p.x0, p.ty - p.y0), u = io(seg(t, 0.12, 0.86)), h = cl(dist * 0.35, 0.15 * U, 0.7 * U);
var o = { bx: lerp(p.x0, p.tx, u), by: lerp(p.y0, p.ty, u), bs: lerp(p.s0, p.ts, u), f: { joy: 0.5, lookX: sgn(p.tx - p.x0) * 0.8, lookY: cl((p.ty - p.y0) / U, -1, 1) * 0.5 }, w: env(t, 0.06, 0.9) };
if (p.m === 1) { o.y = -h * 0.55 * Math.abs(Math.sin(2 * PI * u)); }
else if (p.m === 2) { o.y = -0.08 * U * S(u); o.sx = 1 + 0.32 * S(u); o.sy = 1 - 0.2 * S(u); }
else { o.y = -4 * h * u * (1 - u); }
o.r = cl((p.tx - p.x0) / U * 10, -22, 22) * S(u);
o.sy = (o.sy || 1) - 0.18 * bell(t, 0.07, 0.04) - 0.2 * bell(t, 0.92, 0.04) + (p.m === 2 ? 0 : 0.1 * S(u)); o.sx = (o.sx || 1) + 0.14 * bell(t, 0.07, 0.04) + 0.18 * bell(t, 0.92, 0.04);
o.trail = dist > 0.7 * U && t > 0.12 && t < 0.86; return o; } };
C.orbitar = { label: 'Órbita da conquista', dur: 1800, move: 1, layers: { loc: 'circula em volta do objeto', corpo: 'cresce na frente, diminui atrás', rosto: 'estrela', fx: 'rastro + faíscas' },
variants: [{ name: 'uma volta e pousa', laps: 1 }, { name: 'volta e meia', laps: 1.5 }],
fn: function (t, p, U, c) { var ccx = p.x0 + (p.cx || 0), ccy = p.y0 + (p.cy == null ? -0.95 * U : p.cy), rx = p.rx || 0.95 * U, ry = 0.3 * U;
var u = io(seg(t, 0.12, 0.82)), a = PI / 2 + p.dir * 2 * PI * p.laps * u, ox = ccx + rx * Math.cos(a), oy = ccy + ry * Math.sin(a);
var k1 = sm(seg(t, 0, 0.12)), k2 = sm(seg(t, 0.82, 1)), d = Math.sin(a);
var o = { bx: lerp(lerp(p.x0, ox, k1), p.x0, k2), by: lerp(lerp(p.y0, oy, k1), p.y0, k2), bs: p.s0 * (1 + 0.14 * d * (1 - k2) * k1), op: 1 - 0.3 * cl(-d, 0, 1) * k1 * (1 - k2), r: -p.dir * 18 * Math.cos(a) * k1 * (1 - k2), sy: 1 - 0.2 * bell(t, 0.95, 0.03), sx: 1 + 0.18 * bell(t, 0.95, 0.03), trail: t > 0.1 && t < 0.85, f: { star: 1, joy: 1, cheer: 0.6 }, w: env(t, 0.08, 0.95) };
if (t > 0.86 && c.once('s')) { o.emit = [['spark', 9, { dx: 0, dy: -0.2, sp: 1 }]]; } return o; } };
C.cochilo = { label: 'Cochilo', dur: 2600, layers: { loc: '—', corpo: 'respiração lenta e profunda', rosto: 'olhos fechados', fx: 'zZz' },
variants: [{ name: 'ronco leve' }],
fn: function (t, p, U, c) { var b = Math.sin(2 * PI * t * 1.6); var o = { sy: 1 + 0.05 * b, sx: 1 - 0.035 * b, y: 0.02 * U, r: 4 * p.dir, f: { sleep: 1 }, w: env(t, 0.04, 0.99) };
[0.1, 0.42, 0.74].forEach(function (k, i) { if (t > k && c.once('z' + i)) { o.emit = [['z', 1, { dx: 0.25, dy: -0.35 }]]; } }); return o; } };
C.acordar = { label: 'Acordar', dur: 1750, layers: { loc: 'salto de susto', corpo: 'treme, depois espreguiça (estica alto)', rosto: 'sono → susto → alegria', fx: '—' },
variants: [{ name: 'susto e espreguiçada' }],
fn: function (t, p, U) { var f = t < 0.13 ? { sleep: 1 } : t < 0.42 ? { surp: 1 } : t < 0.78 ? { joy: 0.9, sleep: 0.75 } : { joy: 0.9, cheer: 0.3 };
return { y: hop(t, 0.14, 0.38, 0.22) * U, x: 0.02 * U * Math.sin(2 * PI * 9 * t) * bell(t, 0.3, 0.06), sy: 1 + 0.2 * bell(t, 0.6, 0.1) + 0.08 * damp(seg(t, 0.78, 1), 2.4, 3) - 0.15 * bell(t, 0.13, 0.03), sx: 1 - 0.1 * bell(t, 0.6, 0.1) - 0.06 * damp(seg(t, 0.78, 1), 2.4, 3) + 0.12 * bell(t, 0.13, 0.03), r: 5 * p.dir * bell(t, 0.6, 0.12), f: f, w: env(t, 0.02, 0.92) }; } };
C.olhar = { idle: 1, label: 'Olhar em volta', dur: 2600, layers: { loc: '—', corpo: 'inclina um pouco', rosto: 'olhar para um lado e outro', fx: '—' }, variants: [{ name: 'lado a lado' }],
fn: function (t, p, U) { var lx = t < 0.45 ? p.dir * 0.85 : t < 0.88 ? -p.dir * 0.6 : 0; return { r: 3 * p.dir * p.k * Math.sin(2 * PI * t), f: { lookX: lx, lookY: -0.2 }, w: env(t, 0.08, 0.9) }; } };
C.balanco = { idle: 1, label: 'Balanço', dur: 2400, layers: { loc: 'leve vai e vem', corpo: 'oscila', rosto: '—', fx: '—' }, variants: [{ name: 'pêndulo' }],
fn: function (t, p, U) { return { r: 5 * p.k * Math.sin(2 * PI * t) * p.dir, x: 0.02 * U * p.k * Math.sin(2 * PI * t), w: 0 }; } };
C.quiqueLeve = { idle: 1, label: 'Pulinho', dur: 800, layers: { loc: 'pulinho', corpo: 'achata leve', rosto: '—', fx: '—' }, variants: [{ name: 'pulinho' }],
fn: function (t, p, U) { return { y: hop(t, 0.2, 0.6, 0.06 * p.k) * U, sy: 1 - 0.08 * p.k * (bell(t, 0.12, 0.06) + bell(t, 0.66, 0.06)), sx: 1 + 0.06 * p.k * (bell(t, 0.12, 0.06) + bell(t, 0.66, 0.06)), w: 0 }; } };
C.gelatinaLeve = { idle: 1, label: 'Tremidinha', dur: 900, layers: { loc: '—', corpo: 'gelatina leve', rosto: '—', fx: '—' }, variants: [{ name: 'tremidinha' }],
fn: function (t, p, U) { var d = damp(t, 2.5, 3); return { sy: 1 + 0.07 * p.k * d, sx: 1 - 0.05 * p.k * d, w: 0 }; } };
C.piscadaDupla = { idle: 1, label: 'Piscada dupla', dur: 800, layers: { loc: '—', corpo: '—', rosto: 'pisca duas vezes', fx: '—' }, variants: [{ name: 'dupla' }],
fn: function (t) { var k = Math.max(bell(t, 0.3, 0.06), bell(t, 0.62, 0.06)); return { f: { winkL: k, winkR: k }, w: 1 }; } };
C.espreguicar = { idle: 1, label: 'Espreguiçar', dur: 1800, layers: { loc: '—', corpo: 'estica alto e volta', rosto: 'olhos fechados satisfeitos', fx: '—' }, variants: [{ name: 'espreguiçada' }],
fn: function (t, p, U) { var b = bell(t, 0.45, 0.18); return { sy: 1 + 0.12 * p.k * b, sx: 1 - 0.06 * p.k * b, r: 3 * p.dir * b, f: { sleep: 0.85 * b, joy: 0.4 * b }, w: 1 }; } };
var IDLES = ['olhar', 'balanco', 'quiqueLeve', 'gelatinaLeve', 'piscadaDupla', 'espreguicar'];

E_make.prototype = {};
function E_make(els, cfg) {
var P = this, now = (typeof performance !== 'undefined' ? performance : Date).now();
P.els = els; P.U = cfg.size; P.W = cfg.w; P.H = cfg.h;
P.base = moodF(cfg.mood); P.f = moodF(cfg.mood); P.over = null; P.look = null;
P.clips = []; P.pos = { x: cfg.x || 0, y: cfg.y || 0, s: cfg.s || 1 }; P.vis = cfg.hidden ? 0 : 1;
P.idle = !!cfg.idle; P.idleSet = cfg.idleSet || IDLES; P.idleK = cfg.idleK || 1; P.idleGap = cfg.idleGap || [6000, 14000];
P.breath = cfg.breath !== false; P.reduced = !!cfg.reduced; P.onInfo = cfg.onInfo || null;
P.talkUntil = 0; P.talking = false; P.talkV = 0; P.talkT = 0; P.talkNext = 0;
P.bl = { L: 0, R: 0, t0: -1, next: now + rnd(1200, 3500), dbl: false };
P.nextIdle = now + rnd(2500, 5000); P.hist = {}; P.idleHist = []; P.last = now; P.cache = {}; P.trailT = 0;
P.parts = (els.parts || []).map(function (el) { return { el: el, life: 0 }; });
P.raf = 0; P.alive = true;
}
function now() { return (typeof performance !== 'undefined' ? performance : Date).now(); }
E_make.prototype.play = function (name, opts) {
var P = this, def = C[name]; opts = opts || {}; if (opts.mood) { P.setMood(opts.mood); } if (opts.goTo) { P.pos.x = opts.goTo.x; P.pos.y = opts.goTo.y; if (opts.goTo.s != null) { P.pos.s = opts.goTo.s; } } if (!def) { return; }
var vi = opts.variant;
if (vi == null) { var h = P.hist[name] || []; var cand = def.variants.map(function (v, i) { return i; }).filter(function (i) { return h.indexOf(i) < 0; }); if (!cand.length) { cand = def.variants.map(function (v, i) { return i; }); } vi = cand[Math.floor(Math.random() * cand.length)]; }
vi = vi % def.variants.length;
var hh = (P.hist[name] || []).concat([vi]); P.hist[name] = hh.slice(-Math.max(1, def.variants.length - 1));
var v = def.variants[vi], p = {};
Object.keys(v).forEach(function (k) { p[k] = v[k]; });
Object.keys(opts).forEach(function (k) { p[k] = opts[k]; });
p.dir = opts.dir || (Math.random() < 0.5 ? -1 : 1); p.j = opts.j || rnd(0.9, 1.1); p.k = opts.k || P.idleK;
p.x0 = P.pos.x; p.y0 = P.pos.y; p.s0 = P.pos.s; p.W = P.W; p.H = P.H;
if (p.tx == null) { p.tx = P.pos.x; } if (p.ty == null) { p.ty = P.pos.y; } if (p.ts == null) { p.ts = P.pos.s; }
var dur = def.dur || (380 + Math.hypot(p.tx - p.x0, p.ty - p.y0) * 0.9);
dur = Math.min(dur, 1300) * (def.dur ? rnd(0.94, 1.06) : 1); if (opts.dur) { dur = opts.dur; }
if (!opts.layer) { var tn = now(); P.clips.forEach(function (c) { if (c.def.move) { var tt = cl((tn - c.t0) / c.dur, 0, 1), oo = c.def.fn(tt, c.p, P.U, { once: function () { return false; } }) || {}; if (oo.bx != null) { P.pos.x = oo.bx; P.pos.y = oo.by; } if (oo.bs != null) { P.pos.s = oo.bs; } } }); P.clips = []; p.x0 = P.pos.x; p.y0 = P.pos.y; p.s0 = P.pos.s; }
if (!def.idle && name !== 'vooSair') { P.vis = 1; }
var c = { name: name, def: def, v: v, vi: vi, p: p, t0: now(), dur: dur, done: {}, then: opts.then };
c.once = function (k) { if (c.done[k]) { return false; } c.done[k] = 1; return true; };
P.clips.push(c);
if (!def.idle && P.onInfo) { P.onInfo({ clip: name, label: def.label, variant: v.name, layers: def.layers, dur: Math.round(dur), layer: !!opts.layer }); }
if (!def.idle) { P.nextIdle = now() + rnd(P.idleGap[0], P.idleGap[1]); }
P.kick();
};
E_make.prototype.setMood = function (m) { this.base = moodF(m); this.kick(); };
E_make.prototype.setOver = function (o) { this.over = o; this.kick(); };
E_make.prototype.lookAt = function (lx, ly) { this.look = lx == null ? null : { lookX: lx, lookY: ly || 0 }; this.kick(); };
E_make.prototype.talk = function (ms) { this.talkUntil = now() + ms; this.kick(); };
E_make.prototype.setTalking = function (b) { this.talking = !!b; this.kick(); };
E_make.prototype.goTo = function (x, y, s) { this.pos.x = x; this.pos.y = y; if (s != null) { this.pos.s = s; } this.kick(); };
E_make.prototype.stop = function () { this.alive = false; if (this.raf) { cancelAnimationFrame(this.raf); } this.raf = 0; };
E_make.prototype.kick = function () { var P = this; if (!P.alive || P.raf || typeof requestAnimationFrame === 'undefined') { return; } P.last = now(); P.raf = requestAnimationFrame(function (ts) { P.raf = 0; P.frame(); }); };
E_make.prototype.emit = function (kind, n, o, cx, cy) {
var P = this, U = P.U;
for (var i = 0; i < n; i++) {
var q = null; for (var j = 0; j < P.parts.length; j++) { if (P.parts[j].life <= 0) { q = P.parts[j]; break; } } if (!q || !q.el) { return; }
var a = rnd(0, 2 * PI), sp = (o.sp || 1) * U * rnd(1.2, 2.6);
q.kind = kind; q.x = cx + (o.dx || 0) * U; q.y = cy + (o.dy || 0) * U; q.rot = rnd(0, 360); q.vr = rnd(-400, 400); q.g = 0; q.sc = 1;
var st = q.el.style; st.borderRadius = '0'; st.clipPath = 'none'; st.background = 'transparent'; q.el.textContent = '';
if (kind === 'trail') { q.vx = 0; q.vy = 0; q.life = q.max = 0.42; var z = U * 0.11; st.width = z + 'px'; st.height = z + 'px'; st.borderRadius = '50%'; st.background = '#97E04F'; q.vr = 0; }
else if (kind === 'spark') { q.vx = Math.cos(a) * sp; q.vy = Math.sin(a) * sp - U * 0.6; q.g = U * 2; q.life = q.max = rnd(0.5, 0.8); var z2 = U * rnd(0.09, 0.14); st.width = z2 + 'px'; st.height = z2 + 'px'; st.background = Math.random() < 0.7 ? '#FFC800' : '#FFFFFF'; st.clipPath = 'polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)'; }
else if (kind === 'confetti') { var cs = ['#FFC800', '#1CB0F6', '#CE82FF', '#58CC02', '#FF4B4B']; q.vx = rnd(-1.6, 1.6) * U; q.vy = -rnd(1.6, 3) * U; q.g = U * 4.2; q.life = q.max = rnd(1, 1.5); st.width = U * 0.1 + 'px'; st.height = U * 0.06 + 'px'; st.borderRadius = '2px'; st.background = cs[i % cs.length]; }
else if (kind === 'z') { q.vx = U * 0.25; q.vy = -U * 0.45; q.life = q.max = 1.5; q.vr = 0; q.rot = -12; st.width = 'auto'; st.height = 'auto'; q.el.textContent = 'z'; st.color = '#1899D6'; st.fontWeight = '900'; st.fontSize = Math.round(U * 0.2) + 'px'; st.fontFamily = 'Nunito, system-ui, sans-serif'; }
else if (kind === 'drop') { q.vx = rnd(-0.1, 0.1) * U; q.vy = U * 0.1; q.g = U * 2.4; q.life = q.max = 0.8; q.vr = 0; q.rot = 0; var z3 = U * 0.07; st.width = z3 + 'px'; st.height = z3 * 1.3 + 'px'; st.borderRadius = '50% 50% 50% 50% / 60% 60% 40% 40%'; st.background = '#61CBF9'; }
}
};
E_make.prototype.frame = function () {
var P = this; if (!P.alive) { return; }
var t1 = now(), dt = Math.min(0.05, (t1 - P.last) / 1000); P.last = t1; var U = P.U, busy = false;
var out = { x: 0, y: 0, r: 0, sx: 1, sy: 1, turn: 1, op: 1 }, bx = P.pos.x, by = P.pos.y, bs = P.pos.s;
var ft = {}; KEYS.forEach(function (k) { ft[k] = P.base[k]; });
if (P.over) { Object.keys(P.over).forEach(function (k) { if (P.over[k] != null) { ft[k] = P.over[k]; } }); }
if (P.look) { ft.lookX = P.look.lookX; ft.lookY = P.look.lookY; }
if (P.breath) { var b = Math.sin(t1 / 1000 * 2 * PI / 2.9); out.sy *= 1 + 0.018 * b; out.sx *= 1 - 0.012 * b; busy = true; }
var emits = [], trail = false, ended = [];
P.clips.forEach(function (c) {
var t = cl((t1 - c.t0) / c.dur, 0, 1), o = c.def.fn(t, c.p, U, c) || {};
var red = P.reduced;
if (o.bx != null) { if (red) { bx = t < 0.5 ? c.p.x0 : o.bx; by = t < 0.5 ? c.p.y0 : o.by; out.op *= Math.abs(1 - 2 * t); } else { bx = o.bx; by = o.by; } }
if (o.bs != null) { bs = o.bs; } if (o.op != null) { out.op *= o.op; }
if (!red) { out.x += o.x || 0; out.y += o.y || 0; out.r += o.r || 0; out.sx *= o.sx || 1; out.sy *= o.sy || 1; if (o.turn != null) { out.turn *= o.turn; } }
if (o.f) { var w = o.w == null ? 1 : o.w; Object.keys(o.f).forEach(function (k) { ft[k] = lerp(ft[k], o.f[k], w); }); }
if (o.emit && !red) { emits = emits.concat(o.emit); } if (o.trail && !red) { trail = true; }
if (t >= 1) { ended.push(c); } busy = true;
});
ended.forEach(function (c) {
P.clips.splice(P.clips.indexOf(c), 1);
if (c.def.move) { if (c.name === 'vooSair') { P.vis = 0; } else if (c.name === 'deslocar') { P.pos.x = c.p.tx; P.pos.y = c.p.ty; P.pos.s = c.p.ts; } }
if (c.name === 'entrar') { P.pos.s = c.p.s0; }
if (!c.def.idle && P.onInfo && !P.clips.length) { P.onInfo({ clip: null }); }
if (c.then) { var nx = c.then, rest = null; if (Array.isArray(nx)) { rest = nx.slice(1); nx = nx[0]; if (!rest.length) { rest = null; } } if (typeof nx === 'string') { P.play(nx, { then: rest }); } else if (nx) { var oo = {}; Object.keys(nx).forEach(function (k) { oo[k] = nx[k]; }); oo.then = rest; P.play(nx.name, oo); } }
});
var hasMain = P.clips.some(function (c) { return !c.def.idle; });
if (P.idle && !hasMain && !P.clips.length && P.vis && t1 > P.nextIdle) {
var cand = P.idleSet.filter(function (n) { return P.idleHist.indexOf(n) < 0; }); if (!cand.length) { cand = P.idleSet; }
var nm = cand[Math.floor(Math.random() * cand.length)]; P.idleHist = P.idleHist.concat([nm]).slice(-2);
P.play(nm, { k: P.idleK }); P.nextIdle = t1 + rnd(P.idleGap[0], P.idleGap[1]);
}
var bl = P.bl;
if (bl.t0 < 0 && t1 > bl.next && P.f.sleep < 0.5) { bl.t0 = t1; }
var bv = 0; if (bl.t0 >= 0) { var u = (t1 - bl.t0) / 150; if (u >= 1) { bl.t0 = -1; if (bl.dbl) { bl.dbl = false; bl.next = t1 + 110; } else { bl.dbl = Math.random() < 0.18; bl.next = t1 + rnd(2200, 6000); } } else { bv = Math.sin(PI * u); } }
var tk = P.talking || t1 < P.talkUntil;
if (tk) { if (t1 > P.talkNext) { P.talkT = Math.random() < 0.18 ? 0 : rnd(0.2, 1); P.talkNext = t1 + rnd(70, 150); } } else { P.talkT = 0; }
P.talkV += (P.talkT - P.talkV) * (1 - Math.exp(-dt * 30));
var kf = 1 - Math.exp(-dt * 14), moving = false;
KEYS.forEach(function (k) { var tv = ft[k]; if (RAW[k] || P.reduced) { P.f[k] = tv; } else { P.f[k] += (tv - P.f[k]) * kf; } if (Math.abs(tv - P.f[k]) > 0.002) { moving = true; } });
var F = face(P.f, bv, bv, P.talkV);
var els = P.els;
Object.keys(F).forEach(function (n) { var el = els[n]; if (!el) { return; } var a = F[n]; Object.keys(a).forEach(function (k) { var key = n + k, v = String(a[k]); if (P.cache[key] !== v) { P.cache[key] = v; el.setAttribute(k, v); } }); });
var X = bx + out.x, Y = by + out.y, vis = P.vis * cl(out.op, 0, 1);
if (els.loc) { els.loc.style.transform = 'translate(' + X.toFixed(2) + 'px,' + Y.toFixed(2) + 'px) rotate(' + out.r.toFixed(2) + 'deg) scale(' + bs.toFixed(3) + ')'; els.loc.style.opacity = vis; }
if (els.sq) { els.sq.style.transform = 'scale(' + (out.sx * out.turn).toFixed(3) + ',' + out.sy.toFixed(3) + ')'; }
if (els.faceG) { els.faceG.style.opacity = out.turn < 0.05 ? 0 : 1; }
var hgt = cl(-out.y / (U * 1.2), 0, 0.75);
if (els.shadow) { els.shadow.style.transform = 'translate(' + X.toFixed(2) + 'px,' + by.toFixed(2) + 'px) scale(' + (bs * (1 - hgt)).toFixed(3) + ')'; els.shadow.style.opacity = (vis * (1 - hgt)).toFixed(2); }
var cx = P.W / 2 + X, cy = P.H * 0.52 + Y;
emits.forEach(function (e) { P.emit(e[0], e[1], e[2], cx, cy); });
if (trail && t1 - P.trailT > 26) { P.trailT = t1; P.emit('trail', 1, {}, cx, cy + U * 0.1); }
var live = false;
P.parts.forEach(function (q) { if (q.life <= 0 || !q.el) { return; } q.life -= dt; live = true; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
var k = cl(q.life / q.max, 0, 1), sc = q.kind === 'trail' ? k : q.kind === 'z' ? 1 + (1 - k) * 0.8 : 1;
q.el.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px) translate(-50%,-50%) rotate(' + q.rot.toFixed(0) + 'deg) scale(' + sc.toFixed(2) + ')';
q.el.style.opacity = q.life <= 0 ? 0 : (q.kind === 'trail' ? k * 0.8 : Math.min(1, k * 2)).toFixed(2); });
if (busy || moving || live || bl.t0 >= 0 || tk || P.idle || P.talkV > 0.01) { P.kick(); }
};
var E = { make: function (els, cfg) { return new E_make(els, cfg); }, face: face, moodF: moodF, CLIPS: C, IDLES: IDLES, MOODS: MOODS };
return E;
}
