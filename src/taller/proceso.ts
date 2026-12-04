import { T568B, type Extremo, type Hilo } from "../domain/cable.ts";
import { comprobarCable } from "../engine/comprobar-cable.ts";
export const pares = ["naranja", "verde", "azul", "marrón"] as const;
export type Lado = "A" | "B";
export interface Pieza {
  paso: number;
  cortado: boolean;
  marcado: boolean;
  pelado: number;
  sueltos: string[];
  pines: (Hilo | null)[];
  giro: number;
  dentro: boolean;
  cerrado: boolean;
  funda: boolean;
}
export interface Trabajo {
  lado: Lado;
  A: Pieza;
  B: Pieza;
  doble: boolean;
  conexiones: boolean[];
  pin: number;
  vistos: number[];
  respuesta: string;
}
export const nueva = (): Pieza => ({
  paso: 1,
  cortado: false,
  marcado: false,
  pelado: 42,
  sueltos: [],
  pines: [],
  giro: 90,
  dentro: false,
  cerrado: false,
  funda: true,
});
export function iniciar(doble = false): Trabajo {
  return {
    lado: "A",
    A: nueva(),
    B: doble
      ? nueva()
      : { ...nueva(), paso: 6, pines: [...T568B], cerrado: true, dentro: true },
    doble,
    conexiones: [false, false],
    pin: 0,
    vistos: [],
    respuesta: "",
  };
}
export type Orden =
  | {
      tipo:
        | "cortar"
        | "marcar"
        | "pelar"
        | "insertar"
        | "entrar"
        | "crimpar"
        | "siguiente"
        | "borrar"
        | "medir"
        | "funda"
        | "reiniciar"
        | "doble";
    }
  | { tipo: "longitud" | "girar" | "conectar"; n: number }
  | { tipo: "par" | "responder"; valor: string }
  | { tipo: "hilo"; hilo: Hilo | null }
  | { tipo: "reparar"; lado: Lado };
export function aplicar(t: Trabajo, o: Orden): Trabajo {
  const p = t[t.lado],
    mod = (v: Partial<Pieza>): Trabajo => ({ ...t, [t.lado]: { ...p, ...v } });
  switch (o.tipo) {
    case "reiniciar":
      return iniciar(t.doble);
    case "doble":
      return p.paso === 1 && !p.cortado && t.lado === "A"
        ? iniciar(!t.doble)
        : t;
    case "longitud":
      return p.paso === 1 &&
        !p.marcado &&
        Number.isInteger(o.n) &&
        o.n >= 38 &&
        o.n <= 51
        ? mod({ pelado: o.n })
        : t;
    case "cortar":
      return p.paso === 1 && !p.cortado ? mod({ cortado: true }) : t;
    case "marcar":
      return p.paso === 1 && p.cortado && !p.marcado
        ? mod({ marcado: true })
        : t;
    case "pelar":
      return p.paso === 1 && p.marcado ? mod({ paso: 2 }) : t;
    case "par": {
      if (
        p.paso !== 2 ||
        !pares.some((x) => x === o.valor) ||
        p.sueltos.includes(o.valor)
      )
        return t;
      const sueltos = [...p.sueltos, o.valor];
      return mod({ sueltos, paso: sueltos.length === 4 ? 3 : 2 });
    }
    case "hilo":
      return p.paso === 3 &&
        p.pines.length < 8 &&
        (o.hilo === null ||
          (T568B.includes(o.hilo) && !p.pines.includes(o.hilo)))
        ? mod({ pines: [...p.pines, o.hilo] })
        : t;
    case "borrar":
      return p.paso === 3 && p.pines.length
        ? mod({ pines: p.pines.slice(0, -1) })
        : t;
    case "funda":
      return p.paso === 3 ? mod({ funda: !p.funda }) : t;
    case "insertar":
      return p.paso === 3 && p.pines.length === 8 && p.pines.some(Boolean)
        ? mod({ paso: 4 })
        : t;
    case "girar":
      return p.paso === 4 && !p.dentro && Math.abs(o.n) === 90
        ? mod({ giro: (360 + p.giro + o.n) % 360 })
        : t;
    case "entrar":
      return p.paso === 4 && p.giro === 0 ? mod({ paso: 5, dentro: true }) : t;
    case "crimpar":
      return p.paso === 5 && !p.cerrado && p.dentro
        ? mod({ cerrado: true })
        : t;
    case "siguiente":
      if (!p.cerrado || p.paso !== 5) return t;
      return t.lado === "A" && !t.B.cerrado
        ? { ...mod({ paso: 6 }), lado: "B" }
        : mod({ paso: 6 });
    case "conectar":
      if (p.paso !== 6 || !t.A.cerrado || !t.B.cerrado || ![0, 1].includes(o.n))
        return t;
      return {
        ...t,
        conexiones: t.conexiones.map((x, i) => (i === o.n ? !x : x)),
        pin: 0,
        vistos: [],
        respuesta: "",
      };
    case "medir":
      if (p.paso !== 6 || !t.conexiones.every(Boolean)) return t;
      {
        const pin = (t.pin % 8) + 1;
        return { ...t, pin, vistos: [...new Set([...t.vistos, pin])] };
      }
    case "responder":
      return t.vistos.length === 8 &&
        ["directo", "cruzado", "abierto"].includes(o.valor)
        ? { ...t, respuesta: o.valor }
        : t;
    case "reparar":
      return p.paso === 6 && t.respuesta
        ? {
            ...t,
            lado: o.lado,
            [o.lado]: nueva(),
            conexiones: [false, false],
            pin: 0,
            vistos: [],
            respuesta: "",
          }
        : t;
  }
}
function contactos(p: Pieza): Extremo {
  return [
    p.pines[0] ?? null,
    p.pines[1] ?? null,
    p.pines[2] ?? null,
    p.pines[3] ?? null,
    p.pines[4] ?? null,
    p.pines[5] ?? null,
    p.pines[6] ?? null,
    p.pines[7] ?? null,
  ];
}
export function mapa(t: Trabajo) {
  return comprobarCable(
    { id: "latiguillo", a: contactos(t.A), b: contactos(t.B) },
    "continuidad",
  ).mapa;
}
export function informe(t: Trabajo) {
  const m = mapa(t),
    lectura = m.includes(null)
      ? "abierto"
      : m.every((x, i) => x === i + 1)
        ? "directo"
        : "cruzado";
  const detalles: string[] = [];
  for (const lado of ["A", "B"] as const) {
    const p = t[lado];
    for (let i = 0; i < 8; i++) {
      if (p.pines[i] !== T568B[i])
        detalles.push(
          "Extremo " +
            lado +
            ", pin " +
            (i + 1) +
            ": " +
            (p.pines[i] ?? "sin conductor") +
            ". El patrón T568B pide " +
            T568B[i] +
            ".",
        );
    }
    if (!p.funda)
      detalles.push(
        "Extremo " +
          lado +
          ": la cubierta quedó fuera del prensacable. El contacto puede funcionar, pero los hilos soportan el tirón.",
      );
  }
  return { lectura, acierto: t.respuesta === lectura, detalles };
}
