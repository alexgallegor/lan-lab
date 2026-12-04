import crimpado from "./crimpado.jpg?inline";
import roseta from "./roseta.jpg?inline";
import "./portada.css";

const practicas = [
  { ruta: "#rj45", titulo: "Crimpado RJ45", imagen: crimpado, descripcion: "Prepara el cable, termina una clavija pasante y comprueba el latiguillo con el tester.", tarea: "Fabricar un latiguillo" },
  { ruta: "#roseta", titulo: "Roseta IDC", imagen: roseta, descripcion: "Lee la leyenda del keystone, asienta los conductores y monta la toma en una canaleta UNEX.", tarea: "Instalar una toma de red" },
];

export function Portada() {
  return <div className="inicio-lan">
    <header className="inicio-barra"><strong>LAN LAB</strong><span>Informática y Comunicaciones</span></header>
    <main className="inicio-contenido">
      <h1>Laboratorios de cableado</h1>
      <div className="inicio-practicas">
        {practicas.map(({ruta,titulo,imagen,descripcion,tarea})=><a className="inicio-practica" href={ruta} key={ruta} aria-label={titulo}>
          <div className="inicio-imagen"><img src={imagen} alt="" /></div>
          <div className="inicio-ficha"><p className="inicio-tarea">{tarea}</p><h2>{titulo}</h2><p>{descripcion}</p><span className="inicio-abrir">Abrir laboratorio <span aria-hidden="true">→</span></span></div>
        </a>)}
      </div>
    </main>
  </div>;
}
