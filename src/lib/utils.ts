// cn(): junta classes do Tailwind sem conflito. O app usa o prefixo `tw:` (veja src/app/game.css).
import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const twMerge = extendTailwindMerge({ prefix: 'tw' });
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
