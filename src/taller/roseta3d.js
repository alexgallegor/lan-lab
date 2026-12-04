import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { caja, grupo, tubo, liberar, materiales as M } from "./modelos.js";

const ranuras = [0, 1, 2, 5, 3, 4, 6, 7];
const colores = { naranja: "#e47727", verde: "#24865a", azul: "#257ac0", marrón: "#90553a" };

export function montarRoseta(host, seleccionar) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  host.append(renderer.domElement);
  renderer.domElement.setAttribute("aria-label", "Modelo 3D del módulo RJ45 y la herramienta de impacto");
  renderer.domElement.setAttribute("role", "img");
  const scene = new T.Scene();
  scene.background = new T.Color("#81948b");
  const luz = new T.DirectionalLight("#fff1da", 3);
  luz.position.set(-4, 6, 8);
  scene.add(luz, new T.HemisphereLight("#edf8ff", "#697470", 2));
  const camera = new T.PerspectiveCamera(33, 1, .1, 50);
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
  let piezas = grupo(scene), herramienta, frente, animacion = 0, inicio;
  function draw(datos) {
    scene.remove(piezas);
    liberar(piezas);
    piezas = grupo(scene);
    const marco = grupo(piezas);
    for (const x of [-1.4,1.4]) caja(marco,x,0,-.55,.65,2.7,.18,M.claro);
    for (const y of [-1.08,1.08]) caja(marco,0,y,-.55,2.45,.52,.18,M.claro);
    if (datos.vista) {
      caja(piezas,0,0,-.15,2.28,1.75,.65,M.claro);
      caja(piezas,0,0,.19,1.78,1.23,.06,M.oscuro);
      caja(piezas,0,-.63,.19,.54,.24,.06,M.oscuro);
      for (let i=0;i<8;i++) caja(piezas,(i-3.5)*.177,.30,.24,.082,.39,.033,M.oro);
      herramienta = null;
    } else {
      caja(piezas,0,0,-.23,2.45,1.86,.52,M.panel);
      for(const [orden,pin] of ranuras.entries()){
        const x=orden<4?-.80:.80, y=.65-(orden%4)*.43, lado=Math.sign(x);
        const contacto=datos.contactos[pin];
        const leyenda=new T.MeshStandardMaterial({color:colores[["naranja","naranja","verde","verde","azul","azul","marrón","marrón"][orden]]});
        const base=caja(piezas,x,y,.09,.63,.36,.15,M.claro);
        base.userData.pin=pin;
        caja(piezas,x,y-.12,.19,.50,.07,.07,leyenda).userData.pin=pin;
        for(const offset of [-.068,.068]) caja(piezas,x,y+offset,.23,.25,.06,.12,M.acero).userData.pin=pin;
        if (pin===datos.pin) {
          const resaltado=new T.MeshBasicMaterial({color:"#f8cd60"});
          caja(piezas,x,y+.157,.19,.56,.035,.025,resaltado).userData.pin=pin;
        }
        if(contacto){
          const tinta=new T.MeshStandardMaterial({color:colores[contacto.hilo.split("/").at(-1)]});
          const z=contacto.estado==="colocado"?.37:.25;
          const puntos=contacto.estado==="cortado"?[[0,y-.22,.42],[x*.65,y,.26],[x*.82,y,.29]]:[[0,y-.28,.38],[x*.64,y,.32],[x,y,z],[x+lado*(contacto.estado==="colocado"?.54:.22),y,z]];
          tubo(piezas,puntos,.032,tinta,contacto.hilo.startsWith("blanco"));
        }
        if(pin===datos.pin && datos.pelado){
          herramienta=grupo(piezas,x,y,.78);
          const cuerpo=caja(herramienta,0,0,.72,.47,.46,1.24,M.azul,.12);
          cuerpo.rotation.z=.17;
          caja(herramienta,0,0,.12,.17,.19,.36,M.acero);
          caja(herramienta,(datos.fuera?lado:-lado)*.12,0,-.075,.07,.21,.18,M.acero);
          for(let j=0;j<4;j++)caja(herramienta,0,0,.47+j*.19,.48,.48,.045,M.oscuro,.08);
        }
      }
      tubo(piezas,[[0,-2,-.08],[0,-1.25,.04],[0,datos.pelado?-.86:.20,.32]],.14,M.cubierta);
    }
    if(frente!==datos.vista){
      frente=datos.vista;
      orbit.target.set(0,-.05,.26);
      camera.position.set(1.7,-2.4,host.clientWidth<500?10:7.3);
      orbit.update();
    }
    render();
  }
  function impactar(){
    cancelAnimationFrame(animacion);
    const inicio=performance.now();
    function frame(ahora){
      if(!herramienta)return;
      const t=Math.min(1,(ahora-inicio)/440);
      herramienta.position.z=.78-Math.sin(t*Math.PI)*.41;
      render();
      if(t<1)animacion=requestAnimationFrame(frame);
    }
    animacion=requestAnimationFrame(frame);
  }
  const pulsar=e=>{inicio=[e.clientX,e.clientY];};
  const soltar=e=>{
    if(!inicio || Math.hypot(e.clientX-inicio[0],e.clientY-inicio[1])>5)return;
    const rect=renderer.domElement.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
    const hit=ray.intersectObjects(piezas.children,true).find(h=>h.object.userData.pin!==undefined);
    if(hit)seleccionar(hit.object.userData.pin);
  };
  renderer.domElement.addEventListener("pointerdown",pulsar);
  renderer.domElement.addEventListener("pointerup",soltar);
  return {draw,impactar,dispose(){cancelAnimationFrame(animacion);resize.disconnect();orbit.dispose();liberar(piezas);renderer.dispose();renderer.domElement.remove();}};
}
