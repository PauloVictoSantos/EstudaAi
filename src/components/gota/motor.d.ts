export interface MotorGota {
  play(nome: string, opts?: Record<string, unknown>): void;
  setMood(m: string): void;
  lookAt(x: number | null, y?: number): void;
  talk(ms: number): void;
  setTalking(b: boolean): void;
  stop(): void;
  kick(): void;
  reduced: boolean;
  idle: boolean;
  idleSet: string[];
  idleK: number;
}
export function criarMotor(): {
  make(els: Record<string, unknown>, cfg: Record<string, unknown>): MotorGota;
  face(f: Record<string, number>, bl: number, br: number, talk: number): Record<string, Record<string, string | number>>;
  moodF(m: string): Record<string, number>;
  IDLES: string[];
};
