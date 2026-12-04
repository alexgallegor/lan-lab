export function montarRoseta(
  host: HTMLElement,
  seleccionar: (pin: number) => void,
): {
  draw(datos: {
    pelado: boolean;
    contactos: ({ hilo: string; estado: string } | null)[];
    pin: number;
    fuera: boolean;
    vista: boolean;
    fase: number;
    montaje: number;
  }): void;
  impactar(): void;
  dispose(): void;
};
