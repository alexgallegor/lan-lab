import { createRoot } from "react-dom/client";
import { Taller } from "./taller/Taller.tsx";
import { Roseta } from "./taller/Roseta.tsx";
import { Portada } from "./portada/Portada.tsx";

const root = createRoot(document.getElementById("root")!);

function mostrarPractica() {
  const ruta = location.hash;
  if (ruta === "#banco-2d") history.replaceState(null, "", "#");
  document.title = ruta === "#rj45" ? "Crimpado RJ45 · LAN LAB" : ruta === "#roseta" ? "Roseta IDC · LAN LAB" : "LAN LAB · Laboratorios de cableado";
  root.render(ruta === "#rj45" ? <Taller /> : ruta === "#roseta" ? <Roseta /> : <Portada />);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", mostrarPractica);
mostrarPractica();
