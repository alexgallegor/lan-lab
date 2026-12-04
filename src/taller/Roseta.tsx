import { useEffect, useRef, useState } from "react";
import { T568B, type Hilo, type Extremo } from "../domain/cable.ts";
import { comprobarCable } from "../engine/comprobar-cable.ts";
import { montarRoseta } from "./roseta3d.js";
import "./taller.css";

type Contacto = { hilo: Hilo; estado: "colocado" | "asentado" | "cortado" };
const ranuras = [0, 1, 2, 5, 3, 4, 6, 7];
const nombre = (h: string) => h.replace("/", " / ");

export function Roseta() {
  const [pelado, pelar] = useState(false);
  const [contactos, cambiar] = useState<(Contacto | null)[]>(Array(8).fill(null));
  const [pin, seleccionar] = useState(0);
  const [hilo, elegir] = useState<Hilo | "">("");
  const [fuera, orientar] = useState(true);
  const [lectura, medir] = useState<(number | null)[] | null>(null);
  const [respuesta, responder] = useState("");
  const [vista, girar] = useState(false);
  const [fallo, avisar] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const escena = useRef<ReturnType<typeof montarRoseta> | null>(null);
  const actual = contactos[pin];

  useEffect(() => {
    try { escena.current = montarRoseta(host.current!, seleccionar); }
    catch { avisar(true); }
    return () => escena.current?.dispose();
  }, []);
  useEffect(() => {
    escena.current?.draw({ pelado, contactos, pin, fuera, vista });
  }, [pelado, contactos, pin, fuera, vista]);

  function actualizar(contacto: Contacto | null) {
    cambiar(contactos.map((c, i) => i === pin ? contacto : c));
    medir(null);
    responder("");
  }
  function comprobar() {
    const remoto = contactos.map(c => c?.estado === "asentado" ? c.hilo : null);
    medir(comprobarCable({ id: "roseta", a: T568B, b: remoto as unknown as Extremo }, "continuidad").mapa);
    responder("");
  }
  const tipo = lectura && (lectura.includes(null) ? "abierto" : lectura.every((p,i) => p === i + 1) ? "directo" : "cruzado");
  return <div className="taller">
    <header className="barra"><strong className="ident">LAN LAB</strong><span className="ruta">Laboratorio de redes / Roseta IDC</span><div className="barra-fin"><a href="#">Volver al taller RJ45</a></div></header>
    <main className="area">
      <div className="intro"><div><p className="ceja">P04 · Cableado fijo</p><h1>Terminación de una roseta RJ45</h1></div><button onClick={() => { pelar(false); cambiar(Array(8).fill(null)); seleccionar(0); elegir(""); orientar(true); medir(null); responder(""); girar(false); }}>Reiniciar práctica</button></div>
      <ol className="pasos"><li className={!pelado ? "activo" : "hecho"}>Preparar cable</li><li className={pelado && !lectura ? "activo" : ""}>Colocar e impactar</li><li className={lectura ? "activo" : ""}>Comprobar el enlace</li></ol>
      <div className="layout">
        <section className="visor"><div className="visor-cab">Módulo 8P8C · IDC 110 <b>{vista ? "Frontal" : "Regleta trasera"}</b></div>
          <div className="escwrap"><div className="canvas" ref={host}/>{fallo && <p className="aviso3">WebGL no está disponible. Puedes practicar con la regleta numerada.</p>}</div>
          <div className="visor-pie"><span>Arrastra para inspeccionar el módulo</span><button onClick={() => girar(!vista)}>{vista ? "Ver regleta IDC" : "Ver toma frontal"}</button></div></section>
        <section className="guia">
          <h2>{pelado ? "Regleta T568B" : "Prepara el cable"}</h2>
          {!pelado ? <><p>Retira la cubierta exterior y conserva el trenzado hasta cerca de la regleta. Los hilos mantienen su aislamiento.</p><button className="principal" onClick={() => pelar(true)}>Retirar cubierta exterior</button></> : <>
            <p>Selecciona una ranura, guía el hilo por ella y apoya la cuchilla de impacto con el filo hacia el sobrante.</p>
            <div className="hilos">{ranuras.map(i => <button key={i} aria-pressed={i === pin} onClick={() => { seleccionar(i); girar(false); }}><span>{i+1} · {nombre(T568B[i]!)}</span></button>)}</div>
            <label htmlFor="hilo-idc">Conductor para el contacto {pin+1}</label>
            <select id="hilo-idc" value={hilo} onChange={e => elegir(e.target.value as Hilo | "")}><option value="">Selecciona un hilo</option>{T568B.map(h => <option key={h} value={h!} disabled={contactos.some(c => c?.hilo === h)}>{nombre(h!)}</option>)}</select>
            <div className="secund"><button disabled={!hilo || !!actual || contactos.some(c => c?.hilo === hilo)} onClick={() => { if(hilo) actualizar({ hilo, estado:"colocado" }); elegir(""); }}>Colocar hilo</button><button disabled={!actual} onClick={() => actualizar(null)}>Preparar ese hilo de nuevo</button></div>
            <button onClick={() => orientar(!fuera)}>Girar cuchilla · filo hacia {fuera ? "fuera" : "dentro"}</button>
            <button className="principal" disabled={actual?.estado !== "colocado"} onClick={() => { if(actual){ girar(false); escena.current?.impactar(); actualizar({ ...actual, estado:fuera ? "asentado" : "cortado" }); } }}>Asentar y cortar</button>
            <button className="principal" disabled={!contactos.some(Boolean)} onClick={comprobar}>Conectar tester y medir</button>
          </>}
          {lectura && <div className="dictamen"><strong>Mapa emisor → remoto</strong><p>{lectura.map((p,i) => (i+1)+" → "+(p??"×")).join(" · ")}</p><p>¿Qué indica el comprobador?</p><div className="respuestas">{[["directo","Mapa directo"],["abierto","Circuito abierto"],["cruzado","Pines intercambiados"]].map(([v,n]) => <button key={v} aria-pressed={respuesta===v} onClick={() => responder(v)}>{n}</button>)}</div>
          {respuesta && <><strong>{respuesta===tipo ? "Lectura bien interpretada" : "Revisa el mapa de hilos"}</strong>{contactos.map((c,i) => c?.estado !== "asentado" ? <p key={i}>Contacto {i+1}: {c?.estado==="cortado" ? "el filo cortó el lado útil del hilo." : "falta un hilo asentado en IDC."}</p> : c.hilo !== T568B[i] ? <p key={i}>Contacto {i+1}: compara {nombre(c.hilo)} con la leyenda {nombre(T568B[i]!)}.</p> : null)}</>}</div>}
        </section>
      </div>
    </main>
  </div>;
}
