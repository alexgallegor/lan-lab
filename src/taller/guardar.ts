import type { Trabajo } from "./proceso.ts";
export interface Historial {
  version: 1;
  pasado: Trabajo[];
  actual: Trabajo;
  futuro: Trabajo[];
  diario: string[];
}
function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, fallo) => {
    const r = indexedDB.open("lan-lab-taller-3d", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("montaje");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fallo(r.error);
  });
}
export async function leer() {
  const db = await abrir();
  try {
    return await new Promise<{ serie: number; datos: Historial } | undefined>(
      (ok, fallo) => {
        const r = db.transaction("montaje").objectStore("montaje").get(1);
        r.onsuccess = () => ok(r.result);
        r.onerror = () => fallo(r.error);
      },
    );
  } finally {
    db.close();
  }
}
export async function guardar(datos: Historial, serie: number) {
  const db = await abrir();
  try {
    await new Promise<void>((ok, fallo) => {
      const tx = db.transaction("montaje", "readwrite"),
        st = tx.objectStore("montaje");
      const r = st.get(1);
      let conflicto = false;
      r.onsuccess = () => {
        if ((r.result?.serie ?? 0) !== serie) {
          conflicto = true;
          tx.abort();
        } else st.put({ serie: serie + 1, datos }, 1);
      };
      tx.oncomplete = () => ok();
      tx.onabort = () =>
        fallo(
          new Error(
            conflicto
              ? "Otra pestaña ha guardado cambios. Exporta antes de recargar."
              : "Guardado local no disponible",
          ),
        );
    });
  } finally {
    db.close();
  }
}
