import type { Cable, Extremo } from '../domain/cable.ts';

const GRUPOS = [[1, 2], [3, 6], [4, 5], [7, 8]] as const;

function gruposDivididos(extremo: Extremo) {
  return GRUPOS.filter(([primero, segundo]) => {
    const a = extremo[primero - 1];
    const b = extremo[segundo - 1];
    return a != null && b != null && a.replace('blanco/', '') !== b.replace('blanco/', '');
  });
}

// Consulta para un único tramo pasivo sin puentes. Cada hilo ocupa como
// máximo una posición de cada clavija. Los extremos pueden estar incompletos.
export function comprobarCable(cable: Cable, perfil: 'continuidad' | 'pares') {
  for (const extremo of [cable.a, cable.b]) {
    const hilos = extremo.filter(hilo => hilo !== null);
    if (new Set(hilos).size !== hilos.length) {
      throw new Error('Un hilo ocupa dos contactos de la misma clavija.');
    }
  }

  const mapa = cable.a.map(hilo => {
    const indiceRemoto = hilo === null ? -1 : cable.b.indexOf(hilo);
    return indiceRemoto < 0 ? null : indiceRemoto + 1;
  });
  if (perfil === 'continuidad') return { perfil, mapa } as const;

  // El instrumento informa de grupos afectados, sin atribuirles un extremo.
  const afectados = new Set([...gruposDivididos(cable.a), ...gruposDivididos(cable.b)]);
  return { perfil, mapa, gruposDivididos: GRUPOS.filter(grupo => afectados.has(grupo)) } as const;
}
