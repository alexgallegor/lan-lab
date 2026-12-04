export function montarRoseta(
  host: HTMLElement,
  seleccionar: (pin: number) => void,
): {
  draw(datos: {
    ranuras: readonly number[];
    pelado: boolean;
    contactos: ({ hilo: string; estado: string } | null)[];
    pin: number;
    fuera: boolean;
    vista: boolean;
    fase: number;
    montaje: number;
  }): void;
  impactar(terminar: () => void): void;
  dispose(): void;
};
