import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { caja, grupo, tubo, liberar, materiales as M } from "./modelos.js";

const ranuras = [0, 1, 2, 5, 3, 4, 6, 7];
const colores = {
  naranja: "#e47727",
  verde: "#24865a",
  azul: "#257ac0",
  marrón: "#90553a",
};

function dibujarCanaleta(piezas, fase, montaje) {
  const longitud = 7.4;
  caja(piezas, 0, 0, -0.55, longitud, 2.1, 0.14, M.claro);
  for (const y of [-1, 1]) {
    caja(piezas, 0, y, -0.15, longitud, 0.12, 0.8, M.claro);
    caja(piezas, 0, y, 0.27, longitud, 0.19, 0.09, M.claro);
  }
  if (fase >= 2) {
    tubo(
      piezas,
      [
        [-3.63, -0.52, -0.3],
        [-2, -0.53, -0.3],
        [-0.64, -0.51, -0.24],
        [0.24, -0.39, -0.15],
        [0.1, 0.14, 0.12],
      ],
      0.09,
      M.cubierta,
    );
  }
  const cerrado = montaje === 3;
  if (fase === 0 || cerrado) {
    for (const x of [-2.46, 2.46])
      caja(piezas, x, 0, 0.32, 2.46, 1.98, 0.12, M.claro);
  } else if (fase === 1) {
    for (const x of [-2.46, 2.46])
      caja(piezas, x, 1.82, 0.02, 2.46, 1.98, 0.12, M.claro);
  }
  if (fase > 0) {
    const marco = grupo(piezas, 0, 0, cerrado ? 0.34 : 0.54);
    for (const x of [-1.17, 1.17])
      caja(marco, x, 0, 0, 0.24, 2.12, 0.18, M.claro);
    for (const y of [-0.93, 0.93])
      caja(marco, 0, y, 0, 2.19, 0.25, 0.18, M.claro);
    if (montaje >= 2) {
      caja(marco, 0, 0, 0, 2.03, 1.57, 0.14, M.claro);
      caja(marco, -0.46, 0, 0.099, 0.65, 0.49, 0.05, M.oscuro);
      caja(marco, 0.46, 0, 0.095, 0.64, 0.48, 0.06, M.borde);
      for (let i = 0; i < 8; i++)
        caja(
          marco,
          -0.46 + (i - 3.5) * 0.064,
          0.13,
          0.132,
          0.032,
          0.17,
          0.025,
          M.oro,
        );
    } else if (montaje === 1) {
      for (const x of [-0.4, 0.4])
        caja(marco, x, 0.13, 0.29, 0.45, 0.62, 0.22, M.claro);
    }
  }
}

export function montarRoseta(host, seleccionar) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  host.append(renderer.domElement);
  renderer.domElement.setAttribute(
    "aria-label",
    "Modelo 3D del módulo RJ45 y la herramienta de impacto",
  );
  renderer.domElement.setAttribute("role", "img");
  const scene = new T.Scene();
  scene.background = new T.Color("#81948b");
  const luz = new T.DirectionalLight("#fff1da", 3);
  luz.position.set(-4, 6, 8);
  scene.add(luz, new T.HemisphereLight("#edf8ff", "#697470", 2));
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 50);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enablePan = false;
  orbit.minDistance = 4;
  orbit.maxDistance = 14;
  const render = () => renderer.render(scene, camera);
  orbit.addEventListener("change", render);
  const resize = new ResizeObserver(() => {
    renderer.setSize(host.clientWidth, host.clientHeight);
    camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
    camera.updateProjectionMatrix();
    render();
  });
  resize.observe(host);
  let piezas = grupo(scene),
    herramienta,
    frente,
    animacion = 0,
    inicio;
  function draw(datos) {
    scene.remove(piezas);
    liberar(piezas);
    piezas = grupo(scene);
    if (datos.fase !== 3) {
      dibujarCanaleta(piezas, datos.fase, datos.montaje);
      herramienta = null;
      if (frente !== "canaleta") {
        frente = "canaleta";
        orbit.target.set(0, 0.15, 0);
        camera.position.set(1, -2.8, host.clientWidth < 500 ? 14 : 9.6);
        orbit.update();
      }
      render();
      return;
    }
    const marco = grupo(piezas);
    for (const x of [-1.4, 1.4])
      caja(marco, x, 0, -0.55, 0.65, 2.7, 0.18, M.claro);
    for (const y of [-1.08, 1.08])
      caja(marco, 0, y, -0.55, 2.45, 0.52, 0.18, M.claro);
    if (datos.vista) {
      caja(piezas, 0, 0, -0.15, 2.28, 1.75, 0.65, M.claro);
      caja(piezas, 0, 0, 0.19, 1.78, 1.23, 0.06, M.oscuro);
      caja(piezas, 0, -0.63, 0.19, 0.54, 0.24, 0.06, M.oscuro);
      for (let i = 0; i < 8; i++)
        caja(piezas, (i - 3.5) * 0.177, 0.3, 0.24, 0.082, 0.39, 0.033, M.oro);
      herramienta = null;
    } else {
      caja(piezas, 0, 0, -0.23, 2.45, 1.86, 0.52, M.panel);
      for (const [orden, pin] of ranuras.entries()) {
        const x = orden < 4 ? -0.8 : 0.8,
          y = 0.65 - (orden % 4) * 0.43,
          lado = Math.sign(x);
        const contacto = datos.contactos[pin];
        const leyenda = new T.MeshStandardMaterial({
          color:
            colores[
              [
                "naranja",
                "naranja",
                "verde",
                "verde",
                "azul",
                "azul",
                "marrón",
                "marrón",
              ][orden]
            ],
        });
        const base = caja(piezas, x, y, 0.09, 0.63, 0.36, 0.15, M.claro);
        base.userData.pin = pin;
        caja(piezas, x, y - 0.12, 0.19, 0.5, 0.07, 0.07, leyenda).userData.pin =
          pin;
        for (const offset of [-0.068, 0.068])
          caja(
            piezas,
            x,
            y + offset,
            0.23,
            0.25,
            0.06,
            0.12,
            M.acero,
          ).userData.pin = pin;
        if (pin === datos.pin) {
          const resaltado = new T.MeshBasicMaterial({ color: "#f8cd60" });
          caja(
            piezas,
            x,
            y + 0.157,
            0.19,
            0.56,
            0.035,
            0.025,
            resaltado,
          ).userData.pin = pin;
        }
        if (contacto) {
          const tinta = new T.MeshStandardMaterial({
            color: colores[contacto.hilo.split("/").at(-1)],
          });
          const z = contacto.estado === "colocado" ? 0.37 : 0.25;
          const puntos =
            contacto.estado === "cortado"
              ? [
                  [0, y - 0.22, 0.42],
                  [x * 0.65, y, 0.26],
                  [x * 0.82, y, 0.29],
                ]
              : [
                  [0, y - 0.28, 0.38],
                  [x * 0.64, y, 0.32],
                  [x, y, z],
                  [
                    x + lado * (contacto.estado === "colocado" ? 0.54 : 0.22),
                    y,
                    z,
                  ],
                ];
          tubo(
            piezas,
            puntos,
            0.032,
            tinta,
            contacto.hilo.startsWith("blanco"),
          );
        }
        if (pin === datos.pin && datos.pelado) {
          herramienta = grupo(piezas, x, y, 0.78);
          const cuerpo = caja(
            herramienta,
            0,
            0,
            0.72,
            0.47,
            0.46,
            1.24,
            M.azul,
            0.12,
          );
          cuerpo.rotation.z = 0.17;
          caja(herramienta, 0, 0, 0.12, 0.17, 0.19, 0.36, M.acero);
          caja(
            herramienta,
            (datos.fuera ? lado : -lado) * 0.12,
            0,
            -0.075,
            0.07,
            0.21,
            0.18,
            M.acero,
          );
          for (let j = 0; j < 4; j++)
            caja(
              herramienta,
              0,
              0,
              0.47 + j * 0.19,
              0.48,
              0.48,
              0.045,
              M.oscuro,
              0.08,
            );
        }
      }
      tubo(
        piezas,
        [
          [0, -2, -0.08],
          [0, -1.25, 0.04],
          [0, datos.pelado ? -0.86 : 0.2, 0.32],
        ],
        0.14,
        M.cubierta,
      );
    }
    if (frente !== datos.vista) {
      frente = datos.vista;
      orbit.target.set(0, -0.05, 0.26);
      camera.position.set(1.7, -2.4, host.clientWidth < 500 ? 10 : 7.3);
      orbit.update();
    }
    render();
  }
  function impactar() {
    cancelAnimationFrame(animacion);
    const inicio = performance.now();
    function frame(ahora) {
      if (!herramienta) return;
      const t = Math.min(1, (ahora - inicio) / 440);
      herramienta.position.z = 0.78 - Math.sin(t * Math.PI) * 0.41;
      render();
      if (t < 1) animacion = requestAnimationFrame(frame);
    }
    animacion = requestAnimationFrame(frame);
  }
  const pulsar = (e) => {
    inicio = [e.clientX, e.clientY];
  };
  const soltar = (e) => {
    if (!inicio || Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) > 5)
      return;
    const rect = renderer.domElement.getBoundingClientRect();
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ),
      camera,
    );
    const hit = ray
      .intersectObjects(piezas.children, true)
      .find((h) => h.object.userData.pin !== undefined);
    if (hit) seleccionar(hit.object.userData.pin);
  };
  renderer.domElement.addEventListener("pointerdown", pulsar);
  renderer.domElement.addEventListener("pointerup", soltar);
  return {
    draw,
    impactar,
    dispose() {
      cancelAnimationFrame(animacion);
      resize.disconnect();
      orbit.dispose();
      liberar(piezas);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
