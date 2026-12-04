import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { caja, grupo, tubo, tinta as rotular, liberar, materiales as M } from "./modelos.js";
import { T568A, T568B } from "../domain/cable.ts";

const colores = {
  naranja: "#e47727",
  verde: "#24865a",
  azul: "#257ac0",
  marrón: "#90553a",
};

function etiquetaLateral(padre, pin, lado, y, formato, activa) {
  const lienzo=document.createElement("canvas");
  lienzo.width=384;
  lienzo.height=192;
  const ctx=lienzo.getContext("2d");
  ctx.fillStyle="#f6f5ee";
  ctx.fillRect(0,0,384,192);
  for (const [indice, patron] of [T568A,T568B].entries()) {
    const hilo=patron[pin];
    const fila=formato!=="local";
    const x=fila?54:indice*148+4;
    const partida=formato==="partida";
    const alto=partida?88:fila?68:156;
    const yy=partida?indice*88+8:fila?indice*100+6:8;
    ctx.fillStyle=colores[hilo.split("/").at(-1)];
    ctx.fillRect(x,yy,fila?250:137,alto);
    if(hilo.includes("/")){
      ctx.save();
      ctx.beginPath();
      ctx.rect(x,yy,fila?250:137,alto);
      ctx.clip();
      ctx.strokeStyle="#fff";
      ctx.lineWidth=15;
      for(let i=-alto;i<250;i+=33){
        ctx.beginPath();ctx.moveTo(x+i,yy+alto);ctx.lineTo(x+i+alto,yy);ctx.stroke();
      }
      ctx.restore();
    }
    ctx.font="bold 44px sans-serif";
    ctx.fillStyle="#132f2a";
    ctx.fillText(indice===0?"A":"B",fila?9:x+8,fila?yy+56:184);
  }
  ctx.font="bold 56px sans-serif";
  ctx.fillStyle="#132f2a";
  ctx.fillText(String(pin+1),319,116);
  if(activa){
    ctx.strokeStyle="#ffbd37";
    ctx.lineWidth=17;
    ctx.strokeRect(4,4,376,184);
  }
  const textura=new T.CanvasTexture(lienzo);
  textura.colorSpace=T.SRGBColorSpace;
  const etiqueta=new T.Mesh(new T.PlaneGeometry(.54,.39),new T.MeshBasicMaterial({map:textura}));
  etiqueta.position.set(lado*1.231,y,-.19);
  etiqueta.rotation.y=lado*Math.PI/2;
  etiqueta.userData.pin=pin;
  padre.add(etiqueta);
}

function hilosDisponibles(padre, contactos) {
  for (const [i,hilo] of T568B.entries()) {
    if(contactos.some(c=>c?.hilo===hilo)) continue;
    const lateral=(i-3.5)*.24;
    const metal=new T.MeshStandardMaterial({color:colores[hilo.split("/").at(-1)]});
    tubo(padre,[[0,-.87,.32],[lateral*.48,-.77,.35],[lateral,-.43,.48],[lateral*1.14,-.27,.53]],.032,metal,hilo.includes("/"));
  }
}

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
    } else if (fase === 4) {
      caja(marco, 0, 0, 0, 2.03, 1.57, 0.14, M.claro);
      caja(marco, -.46, 0, .10, .65, .49, .05, M.oscuro);
      const keystone=grupo(piezas,-.46,0,.98);
      caja(keystone,0,0,0,.63,.48,.60,M.oscuro);
      caja(keystone,0,0,.34,.58,.40,.22,M.claro);
      if(montaje===1) for(const x of [-.16,.16])
        caja(keystone,x,0,.50,.23,.38,.12,M.claro);
    }
  }
}




function herramientaImpacto(padre, x, y, ladoFilo) {
  const herramienta = grupo(padre, x, y, 0.78);
  // 180 × 35 × 18 mm. La punta queda sobre el eje del contacto.
  const carcasaImpacto = new T.MeshStandardMaterial({ color: "#b7b6ae", roughness: 0.53 });
  const filoImpacto = new T.MeshStandardMaterial({ color: "#e5bf53", metalness: 0.55, roughness: 0.3 });
  const escala = 0.022;
  const mango = grupo(herramienta);
  mango.scale.setScalar(escala);
  mango.rotation.z = ladoFilo > 0 ? 0 : Math.PI;
  caja(mango, 0, 0, 102, 34, 18, 126, carcasaImpacto, 7);
  caja(mango, 0, 0, 163, 35, 18, 14, carcasaImpacto, 6);
  caja(mango, 0, 0, 38, 25, 16, 17, carcasaImpacto, 4);
  for (const lado of [-1, 1]) {
    caja(mango, lado * 16.8, 0, 100, 0.7, 1, 107, M.oscuro);
    caja(mango, lado * 3.8, 0, 7, 3.1, 7, 15, M.acero);
  }
  caja(mango, 0, 0, 21, 14, 8, 25, M.acero, 1);
  caja(mango, 3.8, 4.5, 16, 9.5, 2.6, 27, M.oscuro, 1);
  caja(mango, 7.5, 3.2, 4, 2.1, 4, 7, filoImpacto, 0.4);
  for (const z of [25, 59, 140, 157]) {
    const tornillo = new T.Mesh(new T.CylinderGeometry(2.4, 2.4, 0.9, 8), M.acero);
    tornillo.position.set(0, z===25 ? 5.5 : 9, z);
    mango.add(tornillo);
  }
  return herramienta;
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
  renderer.domElement.tabIndex=0;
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
  let anteriores = [];
  let insercion = 0;
  let vistaActual;
  function draw(datos) {
    vistaActual=datos;
    cancelAnimationFrame(insercion);
    const previos = anteriores;
    anteriores = datos.contactos;
    scene.remove(piezas);
    liberar(piezas);
    piezas = grupo(scene);
    if (datos.fase === 2 && datos.pelado) {
      herramienta=null;
      tubo(piezas,[[0,-2,-.08],[0,-1.25,.04],[0,-.86,.32]],.14,M.cubierta);
      hilosDisponibles(piezas,datos.contactos);
      if(frente!=="preparado"){
        frente="preparado";
        orbit.target.set(0,-.85,.25);
        camera.position.set(1,-2,5);
        orbit.update();
      }
      render();
      return;
    }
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
    if (datos.vista) {
      caja(piezas, 0, 0, -0.29, 2.28, 1.75, 0.38, M.oscuro);
      for (const x of [-1, 1]) caja(piezas, x, 0, 0, .28, 1.75, .5, M.oscuro);
      for (const y of [-.74, .74]) caja(piezas, 0, y, 0, 1.8, .27, .5, M.oscuro);
      caja(piezas, 0, 0, 0.19, 1.78, 1.23, 0.06, M.oscuro);
      caja(piezas, 0, -0.63, 0.19, 0.54, 0.24, 0.06, M.oscuro);
      for (let i = 0; i < 8; i++)
        caja(piezas, (i - 3.5) * 0.177, 0.3, 0.24, 0.082, 0.39, 0.033, M.oro);
      herramienta = null;
    } else {
      caja(piezas, 0, 0, -0.23, 2.45, 1.86, 0.52, M.claro);
      caja(piezas, 0, .93, -.16, 2.46, .52, .68, M.oscuro);
      caja(piezas, 0, 1.05, .23, .62, .18, .16, M.oscuro);
      for (const [orden, pin] of datos.ranuras.entries()) {
        const x = orden < 4 ? -0.8 : 0.8,
          y = 0.65 - (orden % 4) * 0.43,
          lado = Math.sign(x);
        const contacto = datos.contactos[pin];
        etiquetaLateral(piezas,pin,lado,y,datos.formato,pin===datos.pin);
        const base = caja(piezas, x, y, 0.09, 0.63, 0.36, 0.15, M.claro);
        rotular(piezas, String(pin+1), x+lado*.42, y, .21, .14, .15, "#102e2a", "#ebefe9").userData.pin=pin;
        base.userData.pin = pin;
        caja(piezas, x, y - 0.12, 0.19, 0.5, 0.07, 0.07, M.borde).userData.pin =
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
        for (const offset of [-.13,.13])
          caja(piezas,x,y+offset,.23,.50,.075,.22,M.claro).userData.pin=pin;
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
                  [lado*.06, -.86, .32],
                  [lado*.18, y - 0.22, 0.42],
                  [x * 0.65, y, 0.26],
                  [x * 0.82, y, 0.29],
                ]
              : [
                  [lado*.06, -.86, .32],
                  [lado*.24, y - 0.28, 0.38],
                  [x * 0.64, y, 0.32],
                  [x, y, z],
                  [
                    x + lado * (contacto.estado === "colocado" ? 0.54 : 0.22),
                    y,
                    z,
                  ],
                ];
          const conductor = tubo(
            piezas,
            puntos,
            0.032,
            tinta,
            contacto.hilo.startsWith("blanco"),
          );
          if (!previos[pin] && contacto.estado==="colocado") {
            const comienzo=performance.now();
            const total=conductor.geometry.index.count;
            conductor.geometry.setDrawRange(0,0);
            function mostrar(ahora) {
              const avance=Math.min(1,(ahora-comienzo)/720);
              conductor.geometry.setDrawRange(0,Math.floor(total*avance/6)*6);
              render();
              if(avance<1) insercion=requestAnimationFrame(mostrar);
            }
            insercion=requestAnimationFrame(mostrar);
          }
        }
        if (pin === datos.pin && contacto?.estado==="colocado") {
          herramienta = herramientaImpacto(piezas, x, y, datos.fuera ? lado : -lado);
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
      hilosDisponibles(piezas,datos.contactos);
    }
    if (frente !== datos.vista) {
      frente = datos.vista;
      orbit.target.set(0, -0.05, 0.26);
      camera.position.set(4.0, -4.4, host.clientWidth < 500 ? 10 : 7.6);
      orbit.update();
    }
    render();
  }
  function impactar(terminar) {
    cancelAnimationFrame(animacion);
    if (!herramienta) { terminar(); return; }
    const inicio = performance.now();
    function frame(ahora) {
      if (!herramienta) return;
      const t = Math.min(1, (ahora - inicio) / 440);
      herramienta.position.z = 0.78 - Math.sin(t * Math.PI) * 0.41;
      render();
      if (t < 1) animacion = requestAnimationFrame(frame);
      else terminar();
    }
    animacion = requestAnimationFrame(frame);
  }
  const pulsar = (e) => {
    inicio = [e.clientX, e.clientY];
  };
  const soltar = (e) => {
    if (vistaActual?.fase!==3 || vistaActual.vista || !inicio || Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) > 5)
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
  renderer.domElement.addEventListener("keydown", e=>{
    if(vistaActual?.fase!==3 || vistaActual.vista || !["ArrowLeft","ArrowRight"].includes(e.key))return;
    e.preventDefault();
    const {ranuras,pin}=vistaActual;
    const posicion=ranuras.indexOf(pin);
    const siguiente=posicion<0 ? 0 : (posicion+(e.key==="ArrowRight"?1:7))%8;
    seleccionar(ranuras[siguiente]);
  });
  return {
    draw,
    impactar,
    verLateral(lado) {
      orbit.target.set(0,0,-.08);
      camera.position.set(lado*4.4,-.3,1.15);
      orbit.update();
      render();
    },
    dispose() {
      cancelAnimationFrame(animacion);
      cancelAnimationFrame(insercion);
      resize.disconnect();
      orbit.dispose();
      liberar(piezas);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
