import { z } from "zod";
import { T568B } from "../domain/cable.ts";
import type { Sesion } from "../application/banco.ts";

const hilo = z.custom<(typeof T568B)[number]>(
  (v) => v === null || T568B.some((h) => h === v),
);
const pines = z
  .tuple([hilo, hilo, hilo, hilo, hilo, hilo, hilo, hilo])
  .refine((xs) => {
    const ocupados = xs.filter((x) => x !== null);
    return new Set(ocupados).size === ocupados.length;
  });
const clavija = z.object({ hilos: pines, crimpada: z.boolean() });
const entero = z.number().int().nonnegative();
const sesion = z
  .object({
    version: z.literal(1),
    estados: z.array(z.object({ a: clavija, b: clavija })).nonempty(),
    cursor: entero,
    revision: entero,
    diario: z.array(z.string()),
    medida: z
      .object({
        perfil: z.enum(["pares", "continuidad"]),
        mapa: z.array(z.number().int().min(1).max(8).nullable()).length(8),
        grupos: z
          .array(z.array(z.number().int().min(1).max(8)).length(2))
          .nullable(),
        montaje: entero,
      })
      .nullable(),
  })
  .refine((s) => s.cursor < s.estados.length);
const abrir = () =>
  new Promise<IDBDatabase>((ok, fallo) => {
    const req = indexedDB.open("lan-lab-banco", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("sesiones");
    req.onsuccess = () => ok(req.result);
    req.onerror = () => fallo(req.error);
  });
export async function leer() {
  const db = await abrir();
  try {
    const registro = await new Promise<
      { serie: number; datos: unknown } | undefined
    >((ok, fallo) => {
      const req = db
        .transaction("sesiones")
        .objectStore("sesiones")
        .get("banco");
      req.onsuccess = () => ok(req.result);
      req.onerror = () => fallo(req.error);
    });
    return registro
      ? { serie: registro.serie, datos: sesion.parse(registro.datos) }
      : null;
  } finally {
    db.close();
  }
}
export async function guardar(datos: Sesion, serie: number) {
  const db = await abrir();
  try {
    await new Promise<void>((ok, fallo) => {
      const tx = db.transaction("sesiones", "readwrite"),
        store = tx.objectStore("sesiones");
      const req = store.get("banco");
      let conflicto = false;
      req.onsuccess = () => {
        if ((req.result?.serie ?? 0) !== serie) {
          conflicto = true;
          tx.abort();
          return;
        }
        store.put({ serie: serie + 1, datos }, "banco");
      };
      tx.oncomplete = () => ok();
      tx.onabort = () =>
        fallo(
          new Error(
            conflicto
              ? "Otra pestaña ha guardado cambios. Exporta tu copia antes de recargar."
              : "No se pudo guardar en este navegador.",
          ),
        );
    });
  } finally {
    db.close();
  }
}
