import type { Trabajo, Orden } from "./proceso.ts";
export function montarEscena(
  host: HTMLElement,
  onAccion: (accion: Orden) => void,
): {
  draw(t: Trabajo): void;
  animar(tipo: string, fin: () => void, par?: string): void;
  presion(v: number): void;
  vista(): void;
  zoom(f: number): void;
  dispose(): void;
};
