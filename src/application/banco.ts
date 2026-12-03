import { T568B, type Extremo, type Hilo } from "../domain/cable.ts";
import { comprobarCable } from "../engine/comprobar-cable.ts";

export type Lado = "a" | "b";
export type Perfil = "continuidad" | "pares";
export interface Clavija {
  hilos: Extremo;
  crimpada: boolean;
}
export interface Montaje {
  a: Clavija;
  b: Clavija;
}
export type Accion =
  | { tipo: "colocar"; lado: Lado; pin: number; hilo: Hilo | null }
  | { tipo: "crimpar" | "sustituir"; lado: Lado };
export interface Medida {
  perfil: Perfil;
  mapa: (number | null)[];
  grupos: number[][] | null;
  montaje: number;
}
export interface Sesion {
  version: 1;
  estados: Montaje[];
  cursor: number;
  revision: number;
  diario: string[];
  medida: Medida | null;
}
export function vacio(): Extremo {
  return [null, null, null, null, null, null, null, null];
}
export function iniciar(): Sesion {
  const nueva = (): Clavija => ({ hilos: vacio(), crimpada: false });
  return {
    version: 1,
    estados: [{ a: nueva(), b: nueva() }],
    cursor: 0,
    revision: 0,
    diario: [],
    medida: null,
  };
}
export function modificar(s: Sesion, accion: Accion): Sesion {
  const actual = s.estados[s.cursor],
    extremo = actual[accion.lado],
    lado = accion.lado.toUpperCase();
  let clavija: Clavija, evento: string;
  if (accion.tipo === "colocar") {
    const { pin, hilo } = accion;
    if (
      extremo.crimpada ||
      !Number.isInteger(pin) ||
      pin < 1 ||
      pin > 8 ||
      (hilo !== null && !T568B.includes(hilo))
    )
      return s;
    const hilos = [...extremo.hilos],
      anterior = hilos[pin - 1];
    if (anterior === hilo) return s;
    const origen = hilo === null ? -1 : hilos.indexOf(hilo);
    if (origen >= 0) hilos[origen] = anterior;
    hilos[pin - 1] = hilo;
    clavija = { ...extremo, hilos: hilos as unknown as Extremo };
    evento =
      origen >= 0
        ? lado + " · Intercambio de pines " + (origen + 1) + " y " + pin
        : lado + " · Pin " + pin + " · " + (hilo ?? "vacío");
  } else {
    const crimpar = accion.tipo === "crimpar";
    if (
      crimpar === extremo.crimpada ||
      (crimpar && extremo.hilos.every((h) => h === null))
    )
      return s;
    clavija = { ...extremo, crimpada: crimpar };
    evento = lado + (crimpar ? " · Clavija crimpada" : " · Clavija sustituida");
  }
  return {
    ...s,
    estados: [
      ...s.estados.slice(0, s.cursor + 1),
      { ...actual, [accion.lado]: clavija },
    ],
    cursor: s.cursor + 1,
    revision: s.revision + 1,
    diario: [...s.diario, evento],
  };
}
export function retroceder(s: Sesion, paso: -1 | 1): Sesion {
  const cursor = s.cursor + paso;
  if (cursor < 0 || cursor >= s.estados.length) return s;
  return {
    ...s,
    cursor,
    revision: s.revision + 1,
    diario: [...s.diario, paso === 1 ? "Rehacer" : "Deshacer"],
  };
}
export function medir(s: Sesion, perfil: Perfil): Sesion {
  const { a, b } = s.estados[s.cursor];
  const r = comprobarCable(
    {
      id: "cable-01",
      a: a.crimpada ? a.hilos : vacio(),
      b: b.crimpada ? b.hilos : vacio(),
    },
    perfil,
  );
  const grupos =
    r.perfil === "pares" ? r.gruposDivididos.map((g) => [...g]) : null;
  return {
    ...s,
    medida: { perfil, mapa: r.mapa, grupos, montaje: s.revision },
    diario: [
      ...s.diario,
      "Medición · " +
        (perfil === "pares" ? "integridad de pares" : "continuidad"),
    ],
  };
}
