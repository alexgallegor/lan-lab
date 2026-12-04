import test from "node:test";
import assert from "node:assert/strict";
import {
  aplicar,
  iniciar,
  informe,
  mapa,
  pares,
} from "../../src/taller/proceso.ts";
import { T568B } from "../../src/domain/cable.ts";
function montar(t, hilos = T568B, funda = true) {
  const orden = (o) => {
    t = aplicar(t, o);
  };
  assert.equal(aplicar(t, { tipo: "pelar" }), t);
  for (const tipo of ["cortar", "marcar", "pelar"]) orden({ tipo });
  for (const valor of pares) orden({ tipo: "par", valor });
  for (const hilo of hilos) orden({ tipo: "hilo", hilo });
  if (!funda) orden({ tipo: "funda" });
  orden({ tipo: "insertar" });
  assert.equal(aplicar(t, { tipo: "entrar" }), t);
  orden({ tipo: "girar", n: -90 });
  orden({ tipo: "entrar" });
  orden({ tipo: "crimpar" });
  orden({ tipo: "siguiente" });
  return t;
}
test("latiguillo directo con los dos extremos montados", () => {
  let t = montar(iniciar(true));
  assert.equal(t.lado, "B");
  t = montar(t);
  assert.deepEqual(mapa(t), [1, 2, 3, 4, 5, 6, 7, 8]);
});
test("un intercambio es realizable y se informa después de medir", () => {
  const h = [...T568B];
  [h[1], h[5]] = [h[5], h[1]];
  let t = montar(iniciar(), h, false);
  assert.equal(mapa(t)[1], 6);
  assert.equal(aplicar(t, { tipo: "responder", valor: "cruzado" }), t);
  for (const n of [0, 1]) t = aplicar(t, { tipo: "conectar", n });
  for (let i = 0; i < 8; i++) t = aplicar(t, { tipo: "medir" });
  t = aplicar(t, { tipo: "responder", valor: "cruzado" });
  assert.equal(informe(t).acierto, true);
  assert.equal(informe(t).detalles.length, 3);
});
test("un pin sin conductor deja el LED remoto apagado", () => {
  const h = [...T568B];
  h[4] = null;
  const t = montar(iniciar(), h);
  assert.equal(mapa(t)[4], null);
  assert.equal(informe(t).lectura, "abierto");
});
