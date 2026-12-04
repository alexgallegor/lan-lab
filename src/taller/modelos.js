import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const mat = (color, metalness = 0, roughness = 0.55) =>
  new T.MeshStandardMaterial({ color, metalness, roughness });
const colores = {
  azul: "#0074cc",
  verde: "#008b50",
  naranja: "#f27d21",
  marrón: "#83452f",
};
export const materiales = {
  negro: mat("#151c21", 0.44, 0.5),
  acero: mat("#bfc8cb", 0.94, 0.26),
  oscuro: mat("#111719", 0.38, 0.47),
  azul: mat("#005d9f", 0.02, 0.52),
  cubierta: mat("#588f99", 0.03, 0.47),
  oro: mat("#e6b250", 0.82, 0.3),
  claro: mat("#e8e4d7", 0.02, 0.52),
  panel: mat("#182e38", 0.02, 0.55),
  vidrio: new T.MeshPhysicalMaterial({
    color: "#d2e8e4",
    metalness: 0.12,
    roughness: 0.19,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: T.DoubleSide,
    clearcoat: 1,
  }),
  borde: mat("#97b9bd", 0.25, 0.25),
};
export const grupo = (padre, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  padre.add(g);
  g.position.set(x, y, z);
  return g;
};
function mesh(p, geo, m, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(geo, m);
  obj.position.set(x, y, z);
  p.add(obj);
  obj.castShadow = !m.transparent;
  obj.receiveShadow = true;
  return obj;
}
export function caja(p, x, y, z, w, h, d, m, r = 0.035) {
  return mesh(
    p,
    new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)),
    m,
    x,
    y,
    z,
  );
}
function disco(p, x, y, z, r, d, m) {
  const obj = mesh(p, new T.CylinderGeometry(r, r, d, 32), m, x, y, z);
  obj.rotation.x = Math.PI / 2;
  return obj;
}
function placa(p, pts, z, d, m, huecos = []) {
  const shape = new T.Shape();
  pts.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  shape.closePath();
  for (const [x, y, w, h] of huecos) {
    const path = new T.Path();
    path.moveTo(x, y);
    path.lineTo(x, y + h);
    path.lineTo(x + w, y + h);
    path.lineTo(x + w, y);
    path.closePath();
    shape.holes.push(path);
  }
  return mesh(
    p,
    new T.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.026,
      bevelThickness: 0.026,
    }),
    m,
    0,
    0,
    z,
  );
}
export function tubo(p, puntos, r, m, rayas = false) {
  const curva = new T.CatmullRomCurve3(puntos.map((a) => new T.Vector3(...a)));
  const segmentos = Math.max(24, Math.min(120, puntos.length * 2));
  const geo = new T.TubeGeometry(curva, segmentos, r, 8, false);
  if (rayas) {
    const cs = [],
      base = m.color,
      marfil = new T.Color("#fff5d9");
    for (let i = 0; i <= segmentos; i++)
      for (let j = 0; j <= 8; j++) {
        const c = ((i / segmentos) * 12 + j / 8) % 1 < 0.52 ? marfil : base;
        cs.push(c.r, c.g, c.b);
      }
    geo.setAttribute("color", new T.Float32BufferAttribute(cs, 3));
    m = mat("white");
    m.vertexColors = true;
  }
  return mesh(p, geo, m);
}
export function tinta(p, texto, x, y, z, w, h, fg = "#edf3f0", bg = null) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 100;
  const ctx = c.getContext("2d");
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 100);
  }
  ctx.fillStyle = fg;
  ctx.font = "600 64px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const ancho = ctx.measureText(texto).width;
  ctx.translate(320, 50);
  ctx.scale(580 / Math.max(ancho, 1), 1.25);
  ctx.fillText(texto, 0, 0);
  const mapa = new T.CanvasTexture(c);
  mapa.colorSpace = T.SRGBColorSpace;
  return mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map: mapa,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    x,
    y,
    z,
  );
}
function tornillo(p, x, y, z, r = 0.095) {
  disco(p, x, y, z, r * 1.22, 0.04, materiales.oscuro);
  disco(p, x, y, z + 0.035, r, 0.045, materiales.acero);
  for (const a of [-0.3, 1.27]) {
    const l = caja(
      p,
      x,
      y,
      z + 0.063,
      r * 1.25,
      0.019,
      0.008,
      materiales.oscuro,
    );
    l.rotation.z = a;
  }
}
export function crimpadora(p, apriete = 0) {
  const g = grupo(p),
    M = materiales;
  for (const signo of [-1, 1]) {
    const brazo = grupo(g, 0.12 * signo, -0.36, 0);
    brazo.rotation.z = signo * (0.19 - 0.145 * apriete);
    placa(
      brazo,
      [
        [-0.14, 0.28],
        [0.15, 0.28],
        [0.16, -2.62],
        [0.06, -2.76],
        [-0.13, -2.63],
      ],
      -0.13,
      0.27,
      M.negro,
    );
    const forma = new T.Shape();
    forma.moveTo(-0.145, -0.76);
    forma.quadraticCurveTo(-0.235, -0.78, -0.22, -1.03);
    forma.lineTo(-0.2, -2.96);
    forma.quadraticCurveTo(-0.16, -3.18, 0.06, -3.15);
    forma.quadraticCurveTo(0.23, -3.13, 0.205, -2.87);
    forma.lineTo(0.18, -1.0);
    forma.quadraticCurveTo(0.24, -0.8, 0.145, -0.76);
    forma.closePath();
    mesh(
      brazo,
      new T.ExtrudeGeometry(forma, {
        depth: 0.3,
        bevelEnabled: true,
        bevelSegments: 5,
        bevelSize: 0.075,
        bevelThickness: 0.09,
        curveSegments: 16,
      }),
      M.azul,
      0,
      0,
      -0.15,
    );
    for (let i = 0; i < 8; i++) {
      const surco = caja(
        brazo,
        -0.09,
        -2.16 - i * 0.091,
        0.235,
        0.2,
        0.013,
        0.012,
        M.azul,
      );
      surco.rotation.z = 0.2;
    }
  }
  const perfil = [
    [-0.8, 1.5],
    [-0.64, 1.7],
    [0.64, 1.68],
    [0.83, 1.51],
    [0.81, 0.2],
    [0.6, -0.04],
    [0.54, -0.54],
    [0.28, -0.85],
    [-0.37, -0.63],
    [-0.7, -0.34],
    [-0.82, 0.18],
  ];
  placa(g, perfil, -0.2, 0.43, M.negro, [
    [-0.57, 0.76, 0.68, 0.49],
    [0.26, 0.78, 0.39, 0.39],
    [-0.38, -0.16, 0.65, 0.36],
  ]);
  // El rebaje inferior deja paso a la pestaña del conector 8P8C.
  for (const x of [-0.46, 0]) {
    caja(g, x, 0.79, 0.15, 0.22, 0.13, 0.23, M.acero);
  }
  caja(g, -0.57, 1, 0.19, 0.065, 0.45, 0.17, M.acero);
  caja(g, 0.11, 1, 0.19, 0.065, 0.45, 0.17, M.acero);
  const protector = mat("#eec13a", 0.04, 0.48);
  caja(g, 0.15, -0.85, 0.22, 0.46, 0.12, 0.20, protector);
  caja(g, 0.34, -0.68, 0.22, 0.08, 0.32, 0.20, protector);
  caja(g, -0.23, 1.23 - apriete * 0.15, 0.16, 0.68, 0.085, 0.2, M.acero);
  for (let i = 0; i < 8; i++)
    caja(
      g,
      -0.51 + i * 0.08,
      1.18 - apriete * 0.13,
      0.09,
      0.044,
      0.09,
      0.2,
      M.acero,
    );
  // Placas superpuestas de la matriz, guía del carro y trinquete.
  for (const x of [-0.65, 0.18]) {
    caja(g, x, 1.01, 0.26, 0.055, 0.56, 0.052, M.negro);
  }
  for (let i = 0; i < 6; i++)
    caja(
      g,
      -0.43 + i * 0.095,
      -0.51,
      0.29,
      0.042,
      0.082 + i * 0.008,
      0.038,
      M.acero,
    );
  const guia = placa(
    g,
    [
      [-0.63, 0.66],
      [-0.55, 0.71],
      [0.53, 0.71],
      [0.62, 0.65],
      [0.55, 0.61],
      [-0.54, 0.61],
    ],
    0.235,
    0.037,
    M.negro,
  );
  tornillo(g, -0.64, 1.52, 0.24, 0.082);
  tornillo(g, 0.63, 1.49, 0.24, 0.083);
  tornillo(g, 0.02, -0.35, 0.27, 0.15);
  caja(g, 0.04, 0.26, 0.28, 1.14, 0.27, 0.035, M.acero);
  tornillo(g, -0.42, 0.26, 0.306, 0.054);
  tornillo(g, 0.5, 0.26, 0.306, 0.055);
  tinta(g, "EZ-RJPRO  HD", 0, 0.54, 0.249, 1.18, 0.15);
  tinta(g, "8P", -0.25, 1.44, 0.24, 0.26, 0.13);
  const etiqueta = caja(g, 0.32, -0.35, 0.235, 0.31, 0.52, 0.025, M.claro);
  etiqueta.rotation.z = 0.14;
  Object.values(colores).forEach((col, i) =>
    caja(
      g,
      0.24 + (i % 2) * 0.1,
      -0.27 - Math.floor(i / 2) * 0.13,
      0.267,
      0.075,
      0.09,
      0.008,
      mat(col),
    ),
  );
  return g;
}
export function clavija(
  p,
  { orden = [], salida = 0.35, funda = true, cerrado = false, escala = 1 } = {},
) {
  const g = grupo(p),
    M = materiales;
  g.scale.setScalar(escala);
  for (const x of [-0.34, 0.34])
    caja(g, x, 0, 0, 0.056, 1.16, 0.36, M.vidrio, 0.02);
  caja(g, 0, 0, -0.16, 0.7, 1.15, 0.045, M.vidrio);
  caja(g, 0, 0.03, 0.16, 0.7, 1.1, 0.035, M.vidrio);
  for (const x of [-0.35, 0.35]) {
    caja(g, x, 0, 0.168, 0.017, 1.12, 0.025, M.borde);
    caja(g, x, 0.55, 0, 0.02, 0.025, 0.32, M.borde);
  }
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.081;
    caja(g, x, 0.34, cerrado ? 0.175 : 0.21, 0.045, 0.36, 0.045, M.oro, 0.007);
    if (orden[i]) {
      const nom = orden[i],
        m = mat(colores[nom.split("/").pop()]);
      tubo(
        g,
        [
          [x * 0.3, -0.82, 0],
          [x, -0.3, 0],
          [x, 0.29, 0],
          [x, 0.57, 0],
        ],
        0.031,
        m,
        nom.startsWith("blanco"),
      );
      if (salida > 0.01) {
        const sobrante = tubo(
          g,
          [
            [x, 0.57, 0],
            [x, 0.57 + salida * 0.5, 0],
            [x, 0.57 + salida, 0],
          ],
          0.031,
          m,
          nom.startsWith("blanco"),
        );
        sobrante.userData.sobrante = true;
      }
    }
    if (i === 0) tinta(g, "1", x, 0.11, 0.21, 0.046, 0.09, "#204149");
  }
  // Guías de paso y puentes entre los ocho orificios del frontal.
  for (let i = 0; i <= 8; i++)
    caja(
      g,
      -0.325 + i * 0.081,
      0.51,
      0.015,
      0.012,
      0.12,
      0.19,
      M.vidrio,
      0.003,
    );
  caja(g, 0, 0.565, 0.104, 0.7, 0.033, 0.05, M.borde, 0.005);
  caja(g, 0, 0.565, -0.094, 0.7, 0.033, 0.04, M.borde, 0.005);
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.081;
    for (let j = 0; j < 2; j++)
      caja(g, x, 0.24 + j * 0.1, 0.11, 0.04, 0.035, 0.11, M.oro, 0.005);
  }
  for (const x of [-0.33, 0.33])
    for (let i = 0; i < 4; i++)
      caja(g, x, -0.32 + i * 0.079, 0.13, 0.048, 0.025, 0.09, M.borde, 0.006);
  caja(g, 0, -0.36, 0.18, 0.54, 0.11, 0.08, M.vidrio);
  const clip = caja(g, 0, -0.16, -0.25, 0.18, 0.71, 0.055, M.borde);
  clip.rotation.x = 0.25;
  caja(g, 0, 0.22, -0.20, 0.23, 0.14, 0.07, M.borde);
  tubo(
    g,
    [
      [0, -2.5, -0.05],
      [0.06, -1.5, -0.04],
      [0, funda ? -0.26 : -0.73, 0],
    ],
    0.151,
    M.cubierta,
  );
  return g;
}
export function cableAbierto(p, pieza, activo = "", avance = 0) {
  const g = grupo(p);
  tubo(
    g,
    [
      [-3.4, -0.17, 0],
      [-2.2, -0.1, 0.01],
      [-1.03, 0, 0],
    ],
    0.237,
    materiales.cubierta,
  );
  const factor = pieza.pelado / 48;
  Object.keys(colores).forEach((nombre, k) => {
    const abierto = pieza.sueltos.includes(nombre);
    for (let h = 0; h < 2; h++) {
      const vertices = [];
      for (let i = 0; i <= 65; i++) {
        const t = i / 65,
          a =
            t *
              Math.PI *
              (abierto ? 1 : nombre === activo ? 12 - 11 * avance : 12) +
            h * Math.PI,
          sep = (k - 1.5) * 0.52 * t;
        vertices.push([
          -1.07 + t * 3.35 * factor,
          sep +
            Math.cos(a) *
              (0.048 +
                (abierto ? 1 : nombre === activo ? avance : 0) * 0.1 * t),
          0.11 * Math.sin(k * 2) + Math.sin(a) * 0.053,
        ]);
      }
      const wire = tubo(g, vertices, 0.045, mat(colores[nombre]), h === 0);
      wire.userData.par = nombre;
    }
  });
  return g;
}
export function tester(p, remoto, pin) {
  const g = grupo(p),
    w = remoto ? 1.27 : 1.75,
    h = remoto ? 2.36 : 2.85,
    M = materiales;
  caja(g, 0, 0, 0, w, h, 0.44, M.claro, 0.13);
  caja(g, 0, 0.04, 0.225, w - 0.19, h - 0.29, 0.028, M.panel, 0.07);
  for (const s of [-1, 1])
    for (let n = 0; n < 10; n++)
      caja(
        g,
        s * (w / 2 - 0.022),
        -0.77 + n * 0.14,
        0.03,
        0.05,
        0.037,
        0.27,
        M.claro,
        0.012,
      );
  tinta(g, remoto ? "REMOTO" : "EMISOR", 0, h * 0.36, 0.247, w * 0.64, 0.14);
  const lx = remoto ? -0.23 : -0.53;
  for (let i = 0; i < 8; i++) {
    const y = 0.57 - i * 0.157;
    disco(
      g,
      lx,
      y,
      0.258,
      0.047,
      0.035,
      mat(i + 1 === pin ? "#ff6027" : "#6d2320", 0.1, 0.26),
    );
    if (i + 1 === pin) {
      const luz = disco(
        g,
        lx,
        y,
        0.284,
        0.034,
        0.014,
        new T.MeshBasicMaterial({ color: "#ffad37" }),
      );
      luz.userData.led = true;
    }
    tinta(g, "" + (i + 1), lx + 0.19, y, 0.254, 0.1, 0.1);
  }
  if (!remoto) {
    for (let i = 0; i < 8; i++) {
      const yy = 0.57 - i * 0.157;
      disco(g, -0.14, yy, 0.258, 0.039, 0.032, mat("#732827", 0.08, 0.38));
    }
    tinta(g, "TX", lx, 0.76, 0.251, 0.14, 0.095);
    tinta(g, "RX", -0.14, 0.76, 0.251, 0.14, 0.095);
    caja(g, 0.38, -0.55, 0.28, 0.3, 0.23, 0.06, M.oscuro);
    tinta(g, "AUTO", 0.38, -0.55, 0.32, 0.24, 0.065);
    caja(g, 0.37, 0.45, 0.254, 0.2, 0.4, 0.04, M.oscuro);
    caja(g, 0.37, 0.44, 0.28, 0.15, 0.13, 0.055, M.claro);
  }
  if (!remoto) {
    caja(g, 0.35, -0.1, 0.268, 0.3, 0.23, 0.06, M.oscuro);
    tinta(g, "TEST", 0.35, -0.1, 0.308, 0.23, 0.07);
  }
  tinta(g, "TC-NT2", 0, -h * 0.35, 0.251, 0.67, 0.12);
  caja(g, 0, h / 2, 0.01, 0.46, 0.075, 0.29, M.acero);
  caja(g, 0, h / 2 + 0.011, 0.025, 0.34, 0.078, 0.2, M.oscuro);
  return g;
}
export function liberar(obj) {
  const mats = new Set();
  obj.traverse((o) => {
    o.geometry?.dispose();
    if (o.material) {
      for (const m of Array.isArray(o.material) ? o.material : [o.material])
        mats.add(m);
    }
  });
  for (const m of mats)
    if (!Object.values(materiales).includes(m)) {
      m.map?.dispose();
      m.dispose();
    }
}
