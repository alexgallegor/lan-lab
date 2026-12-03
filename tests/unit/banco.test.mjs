import test from "node:test";
import assert from "node:assert/strict";
import {
  iniciar,
  modificar,
  retroceder,
  medir,
} from "../../src/application/banco.ts";
import { T568B } from "../../src/domain/cable.ts";
test("montar, medir, reparar, deshacer y rehacer un par dividido", () => {
  let s = iniciar();
  for (const lado of ["a", "b"]) {
    T568B.forEach((hilo, i) => {
      s = modificar(s, { tipo: "colocar", lado, pin: i + 1, hilo });
    });
    s = modificar(s, { tipo: "crimpar", lado });
  }
  s = medir(s, "continuidad");
  assert.deepEqual(s.medida.mapa, [1, 2, 3, 4, 5, 6, 7, 8]);
  for (const lado of ["a", "b"]) {
    assert.equal(
      modificar(s, { tipo: "colocar", lado, pin: 2, hilo: "verde" }),
      s,
    );
    s = modificar(s, { tipo: "sustituir", lado });
    s = modificar(s, { tipo: "colocar", lado, pin: 2, hilo: "verde" });
    s = modificar(s, { tipo: "crimpar", lado });
  }
  assert.notEqual(s.medida.montaje, s.revision);
  assert.equal(medir(s, "continuidad").medida.grupos, null);
  assert.deepEqual(medir(s, "pares").medida.grupos, [
    [1, 2],
    [3, 6],
  ]);
  const anterior = retroceder(s, -1);
  assert.equal(anterior.estados[anterior.cursor].b.crimpada, false);
  assert.deepEqual(
    retroceder(anterior, 1).estados[s.cursor],
    s.estados[s.cursor],
  );
});
