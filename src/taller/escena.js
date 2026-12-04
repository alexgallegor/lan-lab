import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  grupo,
  caja,
  tubo,
  crimpadora,
  clavija,
  cableAbierto,
  tester,
  materiales,
  liberar,
} from "./modelos.js";

export function montarEscena(host, onAccion) {
  const render = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
    preserveDrawingBuffer: true,
  });
  render.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFSoftShadowMap;
  render.toneMapping = T.ACESFilmicToneMapping;
  render.toneMappingExposure = 0.85;
  host.appendChild(render.domElement);
  render.domElement.setAttribute(
    "aria-label",
    "Escena tridimensional de las herramientas. Arrastra para girar la cámara.",
  );
  render.domElement.setAttribute("role", "img");
  const scene = new T.Scene();
  scene.background = new T.Color("#b6c3be");
  const pm = new T.PMREMGenerator(render),
    room = new RoomEnvironment(),
    env = pm.fromScene(room, 0.05);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.43;
  room.dispose();
  pm.dispose();
  const camera = new T.PerspectiveCamera(32, 1, 0.05, 110),
    ctrl = new OrbitControls(camera, render.domElement);
  ctrl.enablePan = false;
  ctrl.minDistance = 2;
  ctrl.maxDistance = 16;
  ctrl.maxPolarAngle = Math.PI * 0.94;
  const luz = new T.DirectionalLight("#fff1dd", 1.85);
  luz.position.set(-4, 7, 10);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  Object.assign(luz.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
  luz.shadow.normalBias = 0.015;
  luz.shadow.bias = -0.0002;
  scene.add(luz, new T.HemisphereLight("#f0f8ff", "#778879", 0.57));
  const lienzo = document.createElement("canvas");
  lienzo.width = lienzo.height = 512;
  const cx = lienzo.getContext("2d");
  cx.fillStyle = "#72867e";
  cx.fillRect(0, 0, 512, 512);
  let seed = 43;
  for (let i = 0; i < 23000; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const x = seed % 512,
      y = (seed >>> 9) % 512;
    cx.fillStyle = seed & 1 ? "rgba(255,255,255,.085)" : "rgba(34,54,49,.09)";
    cx.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < 512; i += 64) {
    cx.fillStyle = "rgba(40,66,59,.13)";
    cx.fillRect(i, 0, 1, 512);
    cx.fillRect(0, i, 512, 1);
  }
  const tex = new T.CanvasTexture(lienzo);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(28, 28);
  const mesa = new T.Mesh(
    new T.PlaneGeometry(90, 90),
    new T.MeshStandardMaterial({ map: tex, roughness: 0.96 }),
  );
  mesa.position.z = -0.66;
  mesa.receiveShadow = true;
  scene.add(mesa);
  let objetos = grupo(scene),
    paso = 0,
    estado = null,
    dist = 10,
    anima = 0,
    rotante = null,
    pinza = null,
    cuchilla = null,
    materialSuelto = null,
    fragmentos = [],
    fundaMovil = null,
    salida = null;
  const pintar = () => render.render(scene, camera);
  const profundidadAsentada = 0.04;
  ctrl.addEventListener("change", pintar);
  function vista() {
    const ratio = Math.max(
      0.4,
      host.clientWidth / Math.max(1, host.clientHeight),
    );
    const d = dist * Math.max(1, 1.14 / ratio);
    ctrl.target.set(0, 0, 0.12);
    camera.up.set(0, 1, 0);
    camera.position.set(d * 0.2, -d * 0.29, d * 0.94);
    if ((paso === 4 || paso === 5) && pinza) {
      ctrl.target.copy(pinza.localToWorld(new T.Vector3(-0.23, 0.83, 0.40)));
      camera.position.copy(ctrl.target).add(new T.Vector3(d * 0.59, -d * 0.24, d * 0.77));
    }
    ctrl.update();
    pintar();
  }
  function size() {
    render.setSize(host.clientWidth, host.clientHeight);
    camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
    camera.updateProjectionMatrix();
    vista();
  }
  const ro = new ResizeObserver(size);
  ro.observe(host);
  function draw(t) {
    cancelAnimationFrame(anima);
    estado = t;
    const p = t[t.lado],
      pas = p.paso,
      otro = paso !== pas;
    paso = pas;
    scene.remove(objetos);
    liberar(objetos);
    objetos = grupo(scene);
    rotante = pinza = cuchilla = materialSuelto = fundaMovil = salida = null;
    fragmentos = [];
    if (pas === 1) {
      dist = 9.0;
      pinza = crimpadora(objetos);
      pinza.rotation.z = -1.03;
      pinza.position.set(0.64, 0.42, 0.06);
      const centro = new T.Vector3(0.08, -0.1, 0.12);
      pinza.localToWorld(centro);
      const x = centro.x,
        y = centro.y;
      const ruta = [
        [x - 3.4, y - 0.96, -0.24],
        [x - 1.42, y - 0.75, -0.24],
        [x - 0.55, y - 0.32, -0.17],
        [x, y, -0.09],
        [x + 0.15, y + 0.18, 0.2],
        [x + 0.4, y + 0.34, 0.56],
      ];
      tubo(objetos, ruta, 0.115, materiales.cubierta);
      fundaMovil = grupo(objetos, x + 0.38, y + 0.33, 0.55);
      tubo(
        fundaMovil,
        [
          [0, 0, 0],
          [0.36, 0.19, 0.33],
          [0.68, 0.37, 0.64],
        ],
        0.115,
        materiales.cubierta,
      );
      if (p.cortado && !p.marcado) fundaMovil.position.x += 0.38;
      if (p.marcado) {
        const anillo = new T.Mesh(
          new T.TorusGeometry(0.117, 0.012, 8, 32),
          materiales.oscuro,
        );
        anillo.position.set(x + 0.38, y + 0.33, 0.56);
        anillo.rotation.y = 0.72;
        objetos.add(anillo);
      }
    } else if (pas === 2) {
      dist = 6.9;
      cableAbierto(objetos, p);
      objetos.rotation.z = 0.1;
    } else if (pas === 3) {
      dist = 8.5;
      rotante = clavija(objetos, {
        orden: p.pines,
        funda: p.funda,
        escala: 2.05,
        salida: 0.38,
      });
      rotante.position.y = 0.12;
      rotante.rotation.z = -0.18;
    } else if (pas === 4 || pas === 5) {
      dist = pas === 4 ? 4.9 : 5.4;
      const soporte = grupo(objetos, 0.48, 0.56, 0);
      soporte.rotation.z = -0.85;
      pinza = crimpadora(soporte, p.cerrado ? 1 : 0);
      const encaje = grupo(soporte, -0.23, 1.01, p.dentro ? profundidadAsentada : 1.43);
      rotante = grupo(encaje);
      rotante.rotation.z = (p.giro * Math.PI) / 180;
      const plug = clavija(rotante, {
        orden: p.pines,
        salida: p.cerrado ? 0.007 : 0.52,
        funda: p.funda,
        cerrado: p.cerrado,
        escala: 0.86,
      });
      plug.rotation.x = -Math.PI / 2;
      cuchilla = caja(
        soporte,
        -0.23,
        1.25,
        -0.28,
        0.72,
        0.1,
        0.08,
        materiales.acero,
      );
      if (p.cerrado) {
        for (let i = 0; i < 8; i++) {
          const f = grupo(soporte, -1 + i * 0.11, 1.48, -0.38);
          const col = [
            "#f5c99f",
            "#db802e",
            "#b9dfaf",
            "#3579ab",
            "#d6e0e6",
            "#4c9569",
            "#ccbdb2",
            "#92694e",
          ][i];
          tubo(
            f,
            [
              [0, 0, 0],
              [0.06, 0.08, 0.04],
              [0.18, 0.13, 0.025],
            ],
            0.026,
            new T.MeshStandardMaterial({ color: col }),
          );
          fragmentos.push(f);
        }
      }
    } else {
      dist = 8.8;
      const remoto = t.pin ? t.B.pines.indexOf(t.A.pines[t.pin - 1]) + 1 : 0;
      const a = tester(objetos, false, t.pin),
        b = tester(objetos, true, t.A.pines[t.pin - 1] ? remoto : 0);
      a.position.set(-1.2, -0.26, -0.32);
      b.position.set(1.2, -0.43, -0.32);
      const pts = [
        [-1.2, 1.16, -0.31],
        [-1.23, 1.95, -0.31],
        [-0.65, 2.5, -0.35],
        [0.35, 2.48, -0.35],
        [1.23, 1.89, -0.32],
        [1.2, 0.76, -0.32],
      ];
      if (!t.conexiones[0]) {
        pts[0][0] -= 0.35;
        pts[0][1] += 0.32;
      }
      if (!t.conexiones[1]) {
        pts[5][0] += 0.38;
        pts[5][1] += 0.32;
      }
      tubo(objetos, pts, 0.065, materiales.cubierta);
      for (const [i, n] of [0, 5].entries()) {
        const end = grupo(objetos, ...pts[n]);
        caja(end, 0, 0.03, 0.01, 0.28, 0.29, 0.16, materiales.vidrio);
        for (let j = 0; j < 8; j++)
          caja(
            end,
            (j - 3.5) * 0.032,
            -0.037,
            0.1,
            0.017,
            0.089,
            0.015,
            materiales.oro,
          );
      }
    }
    if (otro) vista();
    else pintar();
  }
  function animar(tipo, fin, par) {
    cancelAnimationFrame(anima);
    const ini = performance.now(),
      dur = tipo === "entrar" ? 1300 : tipo === "crimpar" ? 900 : 550;
    const start = rotante?.parent?.position.clone();
    const step = (now) => {
      const k = Math.min(1, (now - ini) / dur),
        s = Math.sin((k * Math.PI) / 2);
      if (tipo === "entrar" && rotante && start) {
        rotante.parent.position.z = T.MathUtils.lerp(start.z, profundidadAsentada, s);
      }
      if (tipo === "crimpar" && pinza) {
        const f = Math.sin(Math.PI * k * 0.85);
        for (let i = 0; i < 2; i++)
          pinza.children[i].rotation.z =
            (i === 0 ? -1 : 1) * (0.19 - 0.145 * f);
        if (cuchilla) cuchilla.position.y = 1.25 - 0.38 * f;
      }
      if (tipo === "par" && estado) {
        const viejo = objetos.children[0];
        objetos.remove(viejo);
        liberar(viejo);
        cableAbierto(objetos, estado[estado.lado], par, s);
      }
      if (tipo === "crimpar" && rotante && k > 0.6) {
        rotante.traverse((obj) => {
          if (obj.userData.sobrante) {
            obj.position.x = (k - 0.6) * 0.38;
            obj.position.y = (k - 0.6) * 0.45;
            obj.position.z = -(k - 0.6) * 0.75;
          }
        });
      }
      if (tipo === "pelar" && fundaMovil) {
        fundaMovil.position.x += 0.024;
        fundaMovil.position.y += 0.012;
      }
      if (tipo === "marcar" && pinza)
        pinza.rotation.x = 0.25 * Math.sin(k * Math.PI * 4);
      if (tipo === "cortar" && pinza)
        for (let i = 0; i < 2; i++)
          pinza.children[i].rotation.z =
            (i === 0 ? -1 : 1) * (0.19 - 0.13 * Math.sin(k * Math.PI));
      if (tipo === "insertar" && rotante) rotante.position.y = 0.12 + 0.21 * s;
      pintar();
      if (k < 1) anima = requestAnimationFrame(step);
      else fin();
    };
    anima = requestAnimationFrame(step);
  }
  function presion(v) {
    if (paso !== 5 || !pinza) return;
    for (let i = 0; i < 2; i++)
      pinza.children[i].rotation.z = (i === 0 ? -1 : 1) * (0.19 - 0.145 * v);
    if (cuchilla) cuchilla.position.y = 1.25 - 0.38 * v;
    pintar();
  }
  let down = null,
    gesto = "";
  function impactos(e) {
    const b = render.domElement.getBoundingClientRect(),
      ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        (-(e.clientY - b.top) / b.height) * 2 + 1,
      ),
      camera,
    );
    return ray.intersectObjects(objetos.children, true);
  }
  function pertenece(obj, raiz) {
    while (obj) {
      if (obj === raiz) return true;
      obj = obj.parent;
    }
    return false;
  }
  function empezar(e) {
    down = [e.clientX, e.clientY];
    gesto = "";
    const hit = impactos(e)[0]?.object;
    if (paso === 4 && rotante && pertenece(hit, rotante)) gesto = "girar";
    if (
      paso === 5 &&
      !estado[estado.lado].cerrado &&
      pinza &&
      [0, 1].some((i) => pertenece(hit, pinza.children[i]))
    )
      gesto = "cerrar";
    if (gesto) {
      ctrl.enabled = false;
      render.domElement.setPointerCapture(e.pointerId);
      e.stopImmediatePropagation();
    }
  }
  function mover(e) {
    if (!gesto || !down) return;
    const dx = e.clientX - down[0];
    if (gesto === "girar")
      rotante.rotation.z =
        (estado[estado.lado].giro * Math.PI) / 180 +
        (Math.max(-1, Math.min(1, dx / 68)) * Math.PI) / 2;
    else presion(Math.min(1, Math.hypot(dx, e.clientY - down[1]) / 75));
    pintar();
  }
  function terminar(e) {
    if (!down) return;
    const dx = e.clientX - down[0],
      distancia = Math.hypot(dx, e.clientY - down[1]);
    ctrl.enabled = true;
    if (gesto === "girar") {
      rotante.rotation.z = (estado[estado.lado].giro * Math.PI) / 180;
      if (Math.abs(dx) > 25) onAccion({ tipo: "girar", n: dx > 0 ? 90 : -90 });
    }
    if (gesto === "cerrar") {
      presion(0);
      if (distancia >= 55) onAccion({ tipo: "crimpar" });
    }
    if (!gesto && paso === 2 && distancia < 5) {
      const hit = impactos(e).find((h) => h.object.userData.par);
      if (hit) onAccion({ tipo: "par", valor: hit.object.userData.par });
    }
    gesto = "";
    down = null;
    pintar();
  }
  render.domElement.addEventListener("pointerdown", empezar, true);
  render.domElement.addEventListener("pointermove", mover);
  render.domElement.addEventListener("pointerup", terminar);
  render.domElement.addEventListener("pointercancel", () => {
    ctrl.enabled = true;
    gesto = "";
    down = null;
  });
  size();
  return {
    draw,
    animar,
    presion,
    vista,
    zoom(f) {
      camera.position.sub(ctrl.target).multiplyScalar(f).add(ctrl.target);
      ctrl.update();
      pintar();
    },
    dispose() {
      cancelAnimationFrame(anima);
      ro.disconnect();
      ctrl.dispose();
      liberar(objetos);
      tex.dispose();
      mesa.geometry.dispose();
      mesa.material.dispose();
      env.dispose();
      render.dispose();
      render.domElement.remove();
    },
  };
}
