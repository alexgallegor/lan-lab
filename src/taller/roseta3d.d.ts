export function montarRoseta(
  host: HTMLElement,
  seleccionar: (pin: number) => void,
): {
  draw(datos: {
    ranuras: readonly number[];
    formato: "partida" | "filas" | "local";
    pelado: boolean;
    contactos: ({ hilo: string; estado: string } | null)[];
    pin: number;
    fuera: boolean;
    vista: boolean;
    fase: number;
    montaje: number;
  }): void;
  impactar(terminar: () => void): void;
  verLateral(lado: -1 | 1): void;
  dispose(): void;
};
