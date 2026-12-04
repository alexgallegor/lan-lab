import { useEffect, useRef, useState } from "react";
import { T568B } from "../domain/cable.ts";
import {
  aplicar,
  informe,
  iniciar,
  mapa,
  pares,
  type Orden,
} from "./proceso.ts";
import { leer, guardar, type Historial } from "./guardar.ts";
import { montarEscena } from "./escena.js";
import "./taller.css";
const fases = [
  "Cortar y pelar",
  "Destrenzar los pares",
  "Insertar los hilos",
  "Orientar la clavija",
  "Crimpar y recortar",
  "Probar continuidad",
];
const fasesCortas = [
  "Preparación",
  "Pares",
  "Clavija",
  "Mordaza",
  "Crimpado",
  "Tester",
];
const tintas: Record<string, string> = {
  naranja: "#d46e2a",
  azul: "#2777ad",
  verde: "#23865b",
  marrón: "#895639",
};
const etiqueta = (h: string | null) =>
  h
    ? h.replace("blanco/", "Blanco / ").replace(/^./, (c) => c.toUpperCase())
    : "Vacío";
function Muestra({ h }: { h: string | null }) {
  const c = tintas[(h ?? "").split("/").pop()!] ?? "#a9b5b2";
  return (
    <i
      className="trozo"
      style={{
        background: h?.includes("/")
          ? "repeating-linear-gradient(45deg,#fff9ed 0 3px," + c + " 3px 7px)"
          : c,
      }}
    />
  );
}
const instructivo = (
  paso: number,
  cortado: boolean,
  marcado: boolean,
  cerrado: boolean,
) =>
  [
    "",
    !cortado
      ? "Haz un corte limpio en el extremo del cable con la zona de corte de la herramienta."
      : !marcado
        ? "Ajusta la longitud de cubierta que vas a retirar. Marca solo la funda exterior en el pelacables redondo."
        : "Retira el cable de la herramienta. Dobla la cubierta por la marca y tira del tramo sobrante.",
    "Localiza cada pareja de color. Separa sus dos hilos y enderézalos para poder ordenarlos delante de la clavija.",
    "Con los contactos hacia arriba y la entrada del cable hacia ti, coloca los hilos del pin 1 al 8 siguiendo T568B. Comprueba los colores antes de insertar.",
    "Arrastra la clavija hacia un lado o pulsa Girar para rotarla sobre el eje del cable. Alinea sus contactos con los punzones de la cavidad 8P y empuja hasta el fondo.",
    cerrado
      ? "Los contactos han descendido y la cuchilla ha cortado los hilos que sobresalían. Inspecciona la cara frontal antes de retirar la clavija."
      : "Arrastra un mango hacia el otro o utiliza el control de cierre hasta completar el ciclo. Observa los contactos y el corte a ras de los conductores.",
    "Conecta ambos extremos. Recorre los ocho pines y compara cada LED del emisor con el que se enciende en el remoto.",
  ][paso];
export function Taller() {
  const [hist, S] = useState<Historial>(() => ({
    version: 1,
    pasado: [],
    actual: iniciar(),
    futuro: [],
    diario: [],
  }));
  const [ready, R] = useState(false),
    [busy, B] = useState(false),
    [msg, M] = useState(""),
    [save, G] = useState("Recuperando…"),
    [auto, U] = useState(false),
    [fallo, F] = useState(""),
    [cierre, C] = useState(0);
  const host = useRef<HTMLDivElement>(null),
    escena = useRef<ReturnType<typeof montarEscena> | null>(null),
    hRef = useRef(hist),
    serie = useRef(0),
    queue = useRef(Promise.resolve()),
    readonly = useRef(false);
  const t = hist.actual,
    p = t[t.lado],
    paso = p.paso,
    lectura = t.pin ? mapa(t)[t.pin - 1] : null;
  const enviarRef = useRef<(o: Orden) => void>(() => {});
  useEffect(() => {
    leer()
      .then((r) => {
        if (r) {
          if (r.datos.version !== 1) throw Error();
          serie.current = r.serie;
          hRef.current = r.datos;
          S(r.datos);
        }
        G(r ? "Guardado local" : "Sesión nueva");
      })
      .catch(() => {
        readonly.current = true;
        G("Guardado no disponible");
      })
      .finally(() => R(true));
  }, []);
  useEffect(() => {
    try {
      escena.current = montarEscena(host.current!, (accion) =>
        enviarRef.current(accion),
      );
      escena.current.draw(hRef.current.actual);
    } catch {
      F(
        "Este navegador no ha podido iniciar WebGL. Activa la aceleración gráfica o abre el archivo en Chrome o Edge.",
      );
    }
    return () => escena.current?.dispose();
  }, []);
  useEffect(() => {
    C(0);
    escena.current?.draw(t);
  }, [t]);
  function emitir(n: Historial) {
    hRef.current = n;
    S(n);
    if (readonly.current) return;
    G("Guardando…");
    queue.current = queue.current
      .then(async () => {
        if (readonly.current) return;
        await guardar(n, serie.current);
        serie.current++;
        if (n === hRef.current) G("Guardado local");
      })
      .catch((e) => {
        readonly.current = true;
        G(e.message);
      });
  }
  function enviar(o: Orden) {
    if (!ready || busy) return;
    const h = hRef.current,
      n = aplicar(h.actual, o);
    M("");
    if (n === h.actual) {
      if (o.tipo === "entrar")
        M(
          "La clavija hace tope. Gírala un cuarto de vuelta y prueba de nuevo.",
        );
      return;
    }
    const registrar = () => {
      emitir({
        version: 1,
        pasado: [...h.pasado, h.actual],
        actual: n,
        futuro: [],
        diario: [
          ...h.diario,
          h.actual.lado +
            " · " +
            o.tipo +
            ("valor" in o
              ? " · " + o.valor
              : "hilo" in o
                ? " · " + (o.hilo ?? "vacío")
                : ""),
        ],
      });
      B(false);
    };
    if (
      escena.current &&
      [
        "cortar",
        "marcar",
        "pelar",
        "par",
        "entrar",
        "insertar",
        "crimpar",
      ].includes(o.tipo)
    ) {
      B(true);
      escena.current.animar(
        o.tipo,
        registrar,
        o.tipo === "par" ? o.valor : undefined,
      );
    } else registrar();
  }
  enviarRef.current = enviar;
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => {
      enviarRef.current({ tipo: "medir" });
      if (hRef.current.actual.vistos.length === 8) U(false);
    }, 580);
    return () => clearInterval(id);
  }, [auto]);
  function historia(adelante: boolean) {
    const h = hRef.current,
      lista = adelante ? h.futuro : h.pasado;
    if (!lista.length) return;
    U(false);
    M("");
    emitir({
      ...h,
      actual: lista[lista.length - 1],
      pasado: adelante ? [...h.pasado, h.actual] : lista.slice(0, -1),
      futuro: adelante ? lista.slice(0, -1) : [...h.futuro, h.actual],
      diario: [...h.diario, adelante ? "Rehacer" : "Deshacer"],
    });
  }
  function exportar() {
    const u = URL.createObjectURL(
      new Blob([JSON.stringify(hist, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = u;
    a.download = "LAN-LAB-taller-3D.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 500);
  }
  const boton = (texto: string, o: Orden, disabled = false) => (
    <button
      className="principal"
      disabled={!ready || busy || disabled}
      onClick={() => enviar(o)}
    >
      {texto}
      <span aria-hidden="true"> →</span>
    </button>
  );
  const modelo =
    paso === 6
      ? "TRENDnet TC-NT2"
      : paso === 2
        ? "Cable U/UTP · Cat 6"
        : paso === 3
          ? "EZ-RJ45 Cat 6+"
          : "EZ-RJPRO HD · 100054C";
  return (
    <div className="taller">
      <header className="barra">
        <strong className="ident">
          <i aria-hidden="true">Ⅲ</i>LAN LAB
        </strong>
        <span className="ruta">
          Laboratorio de redes <b>/</b> Taller 3D
        </span>
        <div className="barra-fin">
          <a
            href="#banco-2d"
            onClick={() => setTimeout(() => location.reload(), 0)}
          >
            Banco 2D
          </a>
          <span role="status">{save}</span>
        </div>
      </header>
      <main className="area">
        <div className="intro">
          <div>
            <p className="ceja">
              Cableado estructurado <span>/</span> Práctica de taller
            </p>
            <h1>Terminación RJ45 pasante</h1>
          </div>
          <div className="hist">
            <button
              disabled={busy || !hist.pasado.length}
              onClick={() => historia(false)}
            >
              ↶ Deshacer
            </button>
            <button
              disabled={busy || !hist.futuro.length}
              onClick={() => historia(true)}
            >
              ↷ Rehacer
            </button>
            <button onClick={exportar}>Exportar</button>
          </div>
        </div>
        <ol className="pasos">
          {fasesCortas.map((s, i) => (
            <li
              className={
                paso === i + 1 ? "activo" : paso > i + 1 ? "hecho" : ""
              }
              key={s}
              aria-current={paso === i + 1 ? "step" : undefined}
            >
              <b>{paso > i + 1 ? "✓" : "0" + (i + 1)}</b>
              {s}
            </li>
          ))}
        </ol>
        <div className="layout">
          <section className="visor">
            <div className="visor-cab">
              <span className="punto" />
              Banco de trabajo <b>Extremo {t.lado}</b>
            </div>
            <div className="escwrap">
              <div className="canvas" ref={host} />
              {fallo && <p className="aviso3">{fallo}</p>}
              <div className="placa">
                <span>Equipo en mesa</span>
                <strong>{modelo}</strong>
              </div>
              <div className="cam">
                <button
                  title="Acercar cámara"
                  aria-label="Acercar cámara"
                  onClick={() => escena.current?.zoom(0.83)}
                >
                  +
                </button>
                <button
                  title="Alejar cámara"
                  aria-label="Alejar cámara"
                  onClick={() => escena.current?.zoom(1.2)}
                >
                  −
                </button>
                <button
                  aria-label="Restablecer vista"
                  title="Restablecer vista"
                  onClick={() => escena.current?.vista()}
                >
                  ⌖
                </button>
              </div>
            </div>
            <div className="visor-pie">
              <span>Arrastra para girar la vista</span>
              <span>Rueda para acercar</span>
            </div>
          </section>
          <section className="guia">
            <div className="ceja">
              Operación 0{paso} <span>/ 06</span>
            </div>
            <h2>{fases[paso - 1]}</h2>
            <p>{instructivo(paso, p.cortado, p.marcado, p.cerrado)}</p>
            <fieldset disabled={!ready || busy || !!fallo}>
              <legend className="sr">Controles de la operación</legend>
              {paso === 1 && (
                <>
                  {!p.cortado && t.lado === "A" && (
                    <label className="doble">
                      <input
                        type="checkbox"
                        checked={t.doble}
                        onChange={() => enviar({ tipo: "doble" })}
                      />
                      Montar también el extremo B
                    </label>
                  )}
                  {!p.cortado && (
                    <small>
                      {t.doble
                        ? "Fabricarás las dos terminaciones."
                        : t.lado === "A"
                          ? "El extremo B ya está terminado en T568B."
                          : ""}
                    </small>
                  )}
                  {p.cortado && !p.marcado && (
                    <label className="regla">
                      Cubierta que retirar <b>{p.pelado} mm</b>
                      <input
                        type="range"
                        min="38"
                        max="51"
                        value={p.pelado}
                        onChange={(e) =>
                          enviar({ tipo: "longitud", n: +e.target.value })
                        }
                      />
                    </label>
                  )}
                  {!p.cortado
                    ? boton("Cortar el cable", { tipo: "cortar" })
                    : !p.marcado
                      ? boton("Marcar la cubierta", { tipo: "marcar" })
                      : boton("Retirar la cubierta", { tipo: "pelar" })}
                </>
              )}
              {paso === 2 && (
                <>
                  <small>
                    Selecciona los pares en la escena o en esta lista.
                  </small>
                  <div className="pares">
                    {pares.map((v) => (
                      <button
                        key={v}
                        disabled={p.sueltos.includes(v)}
                        onClick={() => enviar({ tipo: "par", valor: v })}
                      >
                        <Muestra h={"blanco/" + v} />
                        {etiqueta(v)} {p.sueltos.includes(v) ? "✓" : ""}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {paso === 3 && (
                <>
                  <h3>
                    {p.pines.length < 8
                      ? "Elige el hilo del pin " + (p.pines.length + 1)
                      : "Ocho posiciones preparadas"}
                  </h3>
                  <div className="hilos">
                    {[...T568B]
                      .sort((a, b) => (a ?? "").localeCompare(b ?? "", "es"))
                      .map((h) => (
                        <button
                          key={h}
                          disabled={p.pines.includes(h) || p.pines.length === 8}
                          onClick={() => enviar({ tipo: "hilo", hilo: h })}
                        >
                          <Muestra h={h} />
                          {etiqueta(h)}
                        </button>
                      ))}
                  </div>
                  <div className="secund">
                    <button
                      disabled={p.pines.length === 8}
                      onClick={() => enviar({ tipo: "hilo", hilo: null })}
                    >
                      Dejar pin vacío
                    </button>
                    <button
                      disabled={!p.pines.length}
                      onClick={() => enviar({ tipo: "borrar" })}
                    >
                      Retirar último
                    </button>
                  </div>
                  <label className="doble">
                    <input
                      type="checkbox"
                      checked={p.funda}
                      onChange={() => enviar({ tipo: "funda" })}
                    />
                    Introducir la cubierta bajo el retenedor
                  </label>
                  {boton(
                    "Alinear e introducir los hilos",
                    { tipo: "insertar" },
                    p.pines.length !== 8 || !p.pines.some(Boolean),
                  )}
                </>
              )}
              {paso === 4 && (
                <>
                  <div className="giro">
                    <button onClick={() => enviar({ tipo: "girar", n: -90 })}>
                      ↶ Girar −90°
                    </button>
                    <b>{p.giro}°</b>
                    <button onClick={() => enviar({ tipo: "girar", n: 90 })}>
                      Girar +90° ↷
                    </button>
                  </div>
                  {boton("Introducir en la mordaza", { tipo: "entrar" })}
                </>
              )}
              {paso === 5 &&
                (p.cerrado ? (
                  boton(
                    t.lado === "A" && !t.B.cerrado
                      ? "Preparar el extremo B"
                      : "Retirar y llevar al tester",
                    { tipo: "siguiente" },
                  )
                ) : (
                  <>
                    <label className="regla">
                      Cierre de los mangos <b>{cierre}%</b>
                      <input
                        aria-label="Cierre de los mangos"
                        type="range"
                        min="0"
                        max="100"
                        value={cierre}
                        onChange={(e) => {
                          const v = +e.target.value;
                          C(v);
                          escena.current?.presion(v / 100);
                          if (v === 100) enviar({ tipo: "crimpar" });
                        }}
                      />
                    </label>
                    <small>
                      Desliza hasta el tope o completa el ciclo con el botón.
                    </small>
                    {boton("Cerrar la crimpadora", { tipo: "crimpar" })}
                  </>
                ))}
              {paso === 6 && (
                <>
                  <div className="secund">
                    {["Emisor A", "Remoto B"].map((x, i) => (
                      <button
                        aria-pressed={t.conexiones[i]}
                        key={x}
                        onClick={() => {
                          U(false);
                          enviar({ tipo: "conectar", n: i });
                        }}
                      >
                        {x} · {t.conexiones[i] ? "Conectado" : "Conectar"}
                      </button>
                    ))}
                  </div>
                  <div className="lectura">
                    <span>
                      Emisor <b>{t.pin || "—"}</b>
                    </span>
                    <span>
                      Remoto <b>{t.pin ? (lectura ?? "Apagado") : "—"}</b>
                    </span>
                  </div>
                  <div className="secund">
                    <button
                      disabled={!t.conexiones.every(Boolean) || auto}
                      onClick={() => enviar({ tipo: "medir" })}
                    >
                      Siguiente pin
                    </button>
                    <button
                      disabled={!t.conexiones.every(Boolean)}
                      onClick={() => U(!auto)}
                    >
                      {auto ? "Detener barrido" : "Barrido automático"}
                    </button>
                  </div>
                  {t.vistos.length === 8 && (
                    <>
                      <h3>¿Qué indica el tester?</h3>
                      <div className="respuestas">
                        {[
                          ["directo", "Mapa directo 1 a 1"],
                          ["cruzado", "Pines intercambiados"],
                          ["abierto", "Circuito abierto"],
                        ].map(([v, n]) => (
                          <button
                            key={v}
                            aria-pressed={t.respuesta === v}
                            onClick={() =>
                              enviar({ tipo: "responder", valor: v })
                            }
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {t.respuesta && (
                    <div className="dictamen">
                      <strong>
                        {informe(t).acierto
                          ? "Lectura bien interpretada"
                          : "Revisa la lectura"}
                      </strong>
                      <p>
                        Mapa observado:{" "}
                        {mapa(t)
                          .map((x) => x ?? "×")
                          .join(" · ")}
                      </p>
                      <h3>Inspección del montaje</h3>
                      {informe(t).detalles.length ? (
                        informe(t).detalles.map((d) => <p key={d}>{d}</p>)
                      ) : (
                        <p>
                          Ambos extremos siguen T568B y la cubierta está sujeta.
                        </p>
                      )}
                      {boton("Rehacer la clavija A", { tipo: "reparar", lado: "A" })}
                      {boton("Rehacer la clavija B", { tipo: "reparar", lado: "B" })}
                    </div>
                  )}
                </>
              )}
            </fieldset>
            {msg && (
              <div className="nota" role="alert">
                {msg}
              </div>
            )}
          </section>
        </div>
        <div className="inferior">
          <section>
            <div className="inf-cab">
              <h3>Guía de conductores</h3>
              <b>T568B</b>
            </div>
            <div className="patron">
              {T568B.map((h, i) => (
                <div key={i}>
                  <em>{i + 1}</em>
                  <Muestra h={h} />
                  <span>{etiqueta(h)}</span>
                </div>
              ))}
            </div>
          </section>
          <section className="diario">
            <h3>Última operación</h3>
            <p>{hist.diario.at(-1) ?? "Cable y herramienta preparados."}</p>
            <details>
              <summary>Historial ({hist.diario.length})</summary>
              <ol reversed>
                {hist.diario
                  .slice()
                  .reverse()
                  .map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
              </ol>
            </details>
          </section>
        </div>
      </main>
    </div>
  );
}
