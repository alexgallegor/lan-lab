import assert from 'node:assert/strict';
import test from 'node:test';
import { T568A, T568B } from '../../src/domain/cable.ts';
import { comprobarCable } from '../../src/engine/comprobar-cable.ts';

const directo = [1, 2, 3, 4, 5, 6, 7, 8];
function medir(a, b, perfil = 'continuidad') {
  return comprobarCable({ id: 'C-01', a, b }, perfil);
}

test('A/A y B/B dan continuidad directa', () => {
  for (const extremo of [T568A, T568B]) {
    assert.deepEqual(medir(extremo, extremo, 'pares'), {
      perfil: 'pares', mapa: directo, gruposDivididos: [],
    });
  }
});
test('A/B cruza los pares completos y respeta su integridad', () => {
  const lectura = medir(T568A, T568B, 'pares');
  assert.deepEqual(lectura.mapa, [3, 6, 1, 4, 5, 2, 7, 8]);
  assert.deepEqual(lectura.gruposDivididos, []);
});
test('un contacto sin asentar se observa abierto desde cualquiera de los lados', () => {
  const abierto = [...T568B];
  abierto[3] = null;
  for (const [a, b] of [[abierto, T568B], [T568B, abierto]]) {
    assert.deepEqual(medir(a, b).mapa, [1, 2, 3, null, 5, 6, 7, 8]);
  }
});
test('intercambiar los pines 2 y 6 en ambos extremos oculta el defecto al tester básico', () => {
  const dividido = [...T568B];
  [dividido[1], dividido[5]] = [dividido[5], dividido[1]];
  assert.deepEqual(medir(dividido, dividido), medir(T568B, T568B));
  assert.deepEqual(medir(dividido, dividido, 'pares').gruposDivididos, [[1, 2], [3, 6]]);
});
test('invertir los hilos de un par en un extremo cambia el mapa', () => {
  const invertido = [...T568B];
  [invertido[0], invertido[1]] = [invertido[1], invertido[0]];
  assert.deepEqual(medir(T568B, invertido).mapa, [2, 1, 3, 4, 5, 6, 7, 8]);
});
test('un mismo hilo no puede ocupar dos contactos de una clavija', () => {
  const imposible = [...T568B];
  imposible[2] = imposible[0];
  assert.throws(() => medir(T568B, imposible), /dos contactos/);
});
