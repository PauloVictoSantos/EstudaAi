// Gera os ícones do app Android (mipmap) a partir do mesmo desenho do PWA.
import { mkdir, writeFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';

const TAMANHOS: Record<string, number> = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [d, tam] of Object.entries(TAMANHOS)) {
  const c = createCanvas(tam, tam), g = c.getContext('2d'), k = tam / 512;
  g.fillStyle = '#ec3013'; g.beginPath(); g.roundRect(0, 0, tam, tam, 112 * k); g.fill();
  g.save(); g.scale(k, k); g.fillStyle = '#fff';
  const p = [[256, 96], [290, 188], [388, 192], [311, 253], [338, 348], [256, 293], [174, 348], [201, 253], [124, 192], [222, 188]];
  g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
  g.globalAlpha = 0.85; g.beginPath(); g.roundRect(136, 380, 240, 28, 14); g.fill(); g.restore();
  const pasta = `android/app/src/main/res/mipmap-${d}`;
  await mkdir(pasta, { recursive: true });
  await writeFile(`${pasta}/ic_launcher.png`, c.toBuffer('image/png'));
}
console.log('✓ ícones Android gerados');
