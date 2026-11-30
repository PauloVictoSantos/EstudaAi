// Gera os ícones PNG do PWA (192, 512 e maskable) a partir do desenho do icon.svg.
import { writeFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';

function desenhar(tam: number, maskable: boolean) {
  const c = createCanvas(tam, tam), g = c.getContext('2d');
  const k = tam / 512, pad = maskable ? 0 : 0;
  g.fillStyle = '#ec3013';
  if (maskable) g.fillRect(0, 0, tam, tam);
  else { g.beginPath(); g.roundRect(pad, pad, tam - 2 * pad, tam - 2 * pad, 112 * k); g.fill(); }
  const s = maskable ? 0.72 : 1, o = (tam - tam * s) / 2;
  g.save(); g.translate(o, o); g.scale(k * s, k * s);
  g.fillStyle = '#fff';
  const p = [[256, 96], [290, 188], [388, 192], [311, 253], [338, 348], [256, 293], [174, 348], [201, 253], [124, 192], [222, 188]];
  g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  g.globalAlpha = 0.85; g.beginPath(); g.roundRect(136, 380, 240, 28, 14); g.fill();
  g.restore();
  return c.toBuffer('image/png');
}
await writeFile('public/icon-192.png', desenhar(192, false));
await writeFile('public/icon-512.png', desenhar(512, false));
await writeFile('public/icon-maskable-512.png', desenhar(512, true));
console.log('✓ ícones gerados em public/');
