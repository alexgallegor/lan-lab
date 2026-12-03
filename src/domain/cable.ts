export const PARES = ['naranja', 'verde', 'azul', 'marrón'] as const;
export type Par = (typeof PARES)[number];
export type Hilo = Par | `blanco/${Par}`;

// Índice 0 = pin 1. Un hueco representa un contacto sin asentar.
export type Extremo = readonly [
  Hilo | null, Hilo | null, Hilo | null, Hilo | null,
  Hilo | null, Hilo | null, Hilo | null, Hilo | null,
];

export const T568A: Extremo = [
  'blanco/verde', 'verde', 'blanco/naranja', 'azul',
  'blanco/azul', 'naranja', 'blanco/marrón', 'marrón',
];
export const T568B: Extremo = [
  'blanco/naranja', 'naranja', 'blanco/verde', 'azul',
  'blanco/azul', 'verde', 'blanco/marrón', 'marrón',
];

export interface Cable {
  readonly id: string;
  readonly a: Extremo;
  readonly b: Extremo;
}
