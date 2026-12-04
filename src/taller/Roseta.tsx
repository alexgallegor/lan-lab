import { useEffect, useRef, useState } from "react";
import { T568A, T568B, type Hilo, type Extremo } from "../domain/cable.ts";
import { comprobarCable } from "../engine/comprobar-cable.ts";
import { montarRoseta } from "./roseta3d.js";
import "./taller.css";

type Contacto = { hilo: Hilo; estado: "colocado" | "asentado" | "cortado" };
import { modelosIDC } from "./ranuras-idc.js";
import "./leyendas-idc.css";

const coloresIDC: Record<string,string> = {
  naranja:"#e88324", verde:"#24965b", azul:"#257bbc", marrón:"#8b543e",
};
function muestra(hilo: Hilo) {
  const [base] = hilo.split("/").slice(-1);
  const color = coloresIDC[base];
  return <i className="idc-muestra" aria-label={hilo} title={hilo} role="img"
    style={{ background: hilo.includes("/") ? `repeating-linear-gradient(135deg,#fff 0 4px,${color} 4px 8px)` : color }} />;
}
const nombre = (h: string) => h.replace("/", " / ");
const fases = [
  "Presentar marco",
  "Preparar tapas",
  "Tender cable",
  "Terminar IDC",
  "Cerrar canaleta",
  "Comprobar enlace",
];
const instrucciones = [
  "Presenta el marco sobre la canaleta UNEX y comprueba el espacio detrás de la toma.",
  "Marca los dos tramos de tapa a ambos lados del marco. Simula el corte fuera de la canaleta y elimina las rebabas.",
  "Tiende el cable dejando holgura para trabajar. Retira solo la cubierta exterior y conserva los pares trenzados hasta cerca de la regleta.",
  "",
  "Protege los IDC con sus tapas, encaja el keystone por detrás del frontal y recoge la holgura antes de cerrar.",
  "Conecta el tester y el remoto mediante latiguillos comprobados. Interpreta el mapa antes de consultar el diagnóstico.",
];

export function Roseta() {
  const [fase, avanzar] = useState(0);
  const [modelo, elegirModelo] = useState(0);
  const [esquema, elegirEsquema] = useState<"A"|"B">("B");
  const { ranuras, formato } = modelosIDC[modelo];
  const patron = esquema === "A" ? T568A : T568B;
  const [montaje, montar] = useState(0);
  const [pelado, pelar] = useState(false);
  const [contactos, cambiar] = useState<(Contacto | null)[]>(
    Array(8).fill(null),
  );
  const [pin, seleccionar] = useState(0);
  const [hilo, elegir] = useState<Hilo | "">("");
  const [fuera, orientar] = useState(true);
  const [lectura, medir] = useState<(number | null)[] | null>(null);
  const [respuesta, responder] = useState("");
  const [vista, girar] = useState(false);
  const [fallo, avisar] = useState(false);
  const [impactando, bloquear] = useState(false);
  const golpe = useRef(false);
  const host = useRef<HTMLDivElement>(null);
  const escena = useRef<ReturnType<typeof montarRoseta> | null>(null);
  const actual = contactos[pin];

  useEffect(() => {
    try {
      escena.current = montarRoseta(host.current!, i=>{if(!golpe.current) seleccionar(i);});
    } catch {
      avisar(true);
    }
    return () => escena.current?.dispose();
  }, []);
  useEffect(() => {
    escena.current?.draw({
      pelado,
      contactos,
      pin,
      fuera,
      vista,
      fase,
      montaje,
      ranuras,
    });
  }, [pelado, contactos, pin, fuera, vista, fase, montaje, ranuras]);

  function actualizar(contacto: Contacto | null) {
    cambiar(contactos.map((c, i) => (i === pin ? contacto : c)));
    medir(null);
    responder("");
  }
  function comprobar() {
    const remoto = contactos.map((c) =>
      c?.estado === "asentado" ? c.hilo : null,
    );
    medir(
      comprobarCable(
        { id: "roseta", a: patron, b: remoto as unknown as Extremo },
        "continuidad",
      ).mapa,
    );
    responder("");
  }
  const tipo =
    lectura &&
    (lectura.includes(null)
      ? "abierto"
      : lectura.every((p, i) => p === i + 1)
        ? "directo"
        : "cruzado");
  return (
    <div className="taller">
      <header className="barra">
        <strong className="ident">LAN LAB</strong>
        <span className="ruta">Laboratorio de redes / Roseta IDC</span>
        <div className="barra-fin">
          <a href="#">Volver al taller RJ45</a>
        </div>
      </header>
      <main className="area">
        <div className="intro">
          <div>
            <p className="ceja">P04 · Cableado fijo</p>
            <h1>Instalar una roseta en canaleta UNEX</h1>
          </div>
          <button
            disabled={impactando}
            onClick={() => {
              avanzar(0);
              montar(0);
              pelar(false);
              cambiar(Array(8).fill(null));
              seleccionar(0);
              elegir("");
              orientar(true);
              medir(null);
              responder("");
              girar(false);
            }}
          >
            Reiniciar práctica
          </button>
        </div>
        <ol className="pasos">
          {fases.map((nombre, i) => (
            <li
              key={nombre}
              aria-current={fase === i ? "step" : undefined}
              className={fase === i ? "activo" : fase > i ? "hecho" : ""}
            >
              {nombre}
            </li>
          ))}
        </ol>
        <div className="layout">
          <section className="visor">
            <div className="visor-cab">
              {fase === 3
                ? "Módulo 8P8C · IDC 110"
                : "Canaleta UNEX · serie 73"}{" "}
              <b>
                {fase === 3
                  ? vista
                    ? "Frontal"
                    : "Regleta trasera"
                  : "40 × 90 mm · referencia"}
              </b>
            </div>
            <div className="escwrap">
              <div className="canvas" ref={host} />
              {fallo && (
                <p className="aviso3">
                  WebGL no está disponible. Puedes practicar con la regleta
                  numerada.
                </p>
              )}
            </div>
            <div className="visor-pie">
              <span>Arrastra para girar la vista</span>
              {fase === 3 && (
                <button disabled={impactando} onClick={() => girar(!vista)}>
                  {vista ? "Ver regleta IDC" : "Ver toma frontal"}
                </button>
              )}
            </div>
          </section>
          <section className="guia">
            <h2>{fase === 3 ? `Cableado T568${esquema}` : fases[fase]}</h2>
            {fase===0 && <div className="idc-config">
              <label>Modelo de roseta<select value={modelo} onChange={e=>elegirModelo(Number(e.target.value))}>
                {modelosIDC.map((m,i)=><option key={m.nombre} value={i}>{m.nombre}</option>)}
              </select></label>
              <label>Terminación<select value={esquema} onChange={e=>elegirEsquema(e.target.value as "A"|"B")}>
                <option value="B">T568B</option><option value="A">T568A</option>
              </select></label>
            </div>}
            {fase !== 3 && <p>{instrucciones[fase]}</p>}
            {fase < 3 && (
              <button
                className="principal"
                onClick={() => {
                  if (fase === 2) pelar(true);
                  avanzar(fase + 1);
                }}
              >
                {
                  [
                    "Presentar marco",
                    "Cortar y desbarbar tapas",
                    "Tender cable y retirar cubierta",
                  ][fase]
                }
              </button>
            )}
            {fase === 3 && (
              <fieldset disabled={impactando} aria-label="Terminación IDC">
                <p>
                  Lee la marca {esquema} de cada ranura en la etiqueta de esta roseta. Elige el hilo y asienta el contacto con el filo hacia el sobrante.
                </p>
                <div className={"idc-etiqueta idc-"+formato}>
                  {[0,1].map(banco=><section key={banco} aria-label={banco===0 ? "Bancada izquierda" : "Bancada derecha"}>
                  <small>{banco===0 ? "Izquierda" : "Derecha"} · de arriba abajo en la vista inicial</small>
                  <div className="idc-bancada">{ranuras.slice(banco*4,banco*4+4).map((i) => (
                    <button
                      key={i}
                      aria-label={`Ranura ${i+1}`}
                      aria-pressed={i === pin}
                      onClick={() => {
                        seleccionar(i);
                        girar(false);
                      }}
                    >
                      <span className="idc-pin">{i+1}</span>
                      <span className="idc-fila idc-a"><b>A</b>{muestra(T568A[i]!)}</span>
                      <span className="idc-fila idc-b"><b>B</b>{muestra(T568B[i]!)}</span>
                    </button>
                  ))}</div></section>)}
                </div>
                <label htmlFor="hilo-idc">
                  Conductor para el contacto {pin + 1}
                </label>
                <select
                  id="hilo-idc"
                  value={hilo}
                  onChange={(e) => elegir(e.target.value as Hilo | "")}
                >
                  <option value="">Selecciona un hilo</option>
                  {[...T568B].sort().map((h) => (
                    <option
                      key={h}
                      value={h!}
                      disabled={contactos.some((c) => c?.hilo === h)}
                    >
                      {nombre(h!)}
                    </option>
                  ))}
                </select>
                <div className="secund">
                  <button
                    disabled={
                      !hilo ||
                      !!actual ||
                      contactos.some((c) => c?.hilo === hilo)
                    }
                    onClick={() => {
                      if (hilo) actualizar({ hilo, estado: "colocado" });
                      elegir("");
                    }}
                  >
                    Colocar hilo
                  </button>
                  <button disabled={!actual} onClick={() => actualizar(null)}>
                    Preparar ese hilo de nuevo
                  </button>
                </div>
                <button onClick={() => orientar(!fuera)}>
                  Girar cuchilla · filo hacia {fuera ? "fuera" : "dentro"}
                </button>
                <button
                  className="principal"
                  disabled={actual?.estado !== "colocado"}
                  onClick={() => {
                    if (actual) {
                      const terminar=()=>{
                        actualizar({...actual,estado:fuera ? "asentado" : "cortado"});
                        golpe.current=false;
                        bloquear(false);
                      };
                      if (escena.current && !vista) {
                        golpe.current=true;
                        bloquear(true);
                        escena.current.impactar(terminar);
                      } else { girar(false); terminar(); }
                    }
                  }}
                >
                  Asentar y cortar
                </button>
                <button
                  className="principal"
                  disabled={
                    !contactos.some((c) => c && c.estado !== "colocado")
                  }
                  onClick={() => avanzar(4)}
                >
                  Pasar al montaje de la toma
                </button>
              </fieldset>
            )}
            {fase === 4 && (
              <button
                className="principal"
                onClick={() => {
                  montar(montaje + 1);
                  if (montaje === 2) avanzar(5);
                }}
              >
                {
                  [
                    "Colocar tapas del keystone",
                    "Encajar keystone en el frontal",
                    "Recoger cable y cerrar canaleta",
                  ][montaje]
                }
              </button>
            )}
            {fase === 5 && (
              <>
                <button className="principal" onClick={comprobar}>
                  Conectar tester y medir
                </button>
                <button
                  onClick={() => {
                    avanzar(3);
                    montar(0);
                    medir(null);
                    responder("");
                  }}
                >
                  Abrir toma para corregir
                </button>
              </>
            )}
            {lectura && (
              <div className="dictamen">
                <strong>Mapa emisor → remoto</strong>
                <p>
                  {lectura
                    .map((p, i) => i + 1 + " → " + (p ?? "×"))
                    .join(" · ")}
                </p>
                <p>¿Qué indica el comprobador?</p>
                <div className="respuestas">
                  {[
                    ["directo", "Mapa directo"],
                    ["abierto", "Circuito abierto"],
                    ["cruzado", "Pines intercambiados"],
                  ].map(([v, n]) => (
                    <button
                      key={v}
                      aria-pressed={respuesta === v}
                      onClick={() => responder(v)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                {respuesta && (
                  <>
                    <strong>
                      {respuesta === tipo
                        ? "Lectura bien interpretada"
                        : "Revisa el mapa de hilos"}
                    </strong>
                    {contactos.map((c, i) =>
                      c?.estado !== "asentado" ? (
                        <p key={i}>
                          Contacto {i + 1}:{" "}
                          {c?.estado === "cortado"
                            ? "el filo cortó el lado útil del hilo."
                            : "falta un hilo asentado en IDC."}
                        </p>
                      ) : c.hilo !== patron[i] ? (
                        <p key={i}>
                          Contacto {i + 1}: compara {nombre(c.hilo)} con la
                          fila {esquema} de la leyenda, {nombre(patron[i]!)}.
                        </p>
                      ) : null,
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
