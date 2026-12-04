// Índices del pin RJ45. Primera bancada según la etiqueta de referencia.
// La segunda completa los pares verde y marrón en la recreación.
export const modelosIDC = [
  { nombre: "Etiqueta lateral partida", ranuras: [0,1,4,3,2,5,6,7], formato:"partida" },
  { nombre: "Filas A/B separadas", ranuras: [1,0,3,4,5,2,7,6], formato:"filas" },
  { nombre: "Leyenda junto a cada ranura", ranuras: [6,7,4,3,0,1,2,5], formato:"local" },
];
