import { Taller } from "./taller/Taller.tsx";
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { T568A, T568B, type Hilo } from "./domain/cable.ts";
import {
  iniciar,
  modificar,
  retroceder,
  medir,
  type Lado,
  type Perfil,
  type Sesion,
} from "./application/banco.ts";
import { leer, guardar } from "./persistence/banco.ts";
import { ClavijaSVG, color } from "./ui/ClavijaSVG.tsx";
import "./ui/banco.css";

const nombres = (h: string | null) =>
  h ? h.charAt(0).toUpperCase() + h.slice(1).replace("/", " / ") : "Vacío";
function Muestra({ h }: { h: string | null }) {
  return (
    <i
      aria-hidden="true"
      className="muestra"
      style={{
        background: h?.startsWith("blanco")
          ? "repeating-linear-gradient(45deg,#fffcf0 0 4px," +
            color(h) +
            " 4px 8px)"
          : color(h ?? ""),
      }}
    />
  );
}
function Banco() {
  const [s, usar] = useState<Sesion>(iniciar),
    [lado, L] = useState<Lado>("a"),
    [perfil, P] = useState<Perfil>("continuidad"),
    [norma, N] = useState<"A" | "B">("B");
  const [enchufes, E] = useState({ a: false, b: false }),
    [listo, Listo] = useState(false),
    [estado, G] = useState("Recuperando…");
  const actual = useRef(s),
    serie = useRef(0),
    cola = useRef(Promise.resolve()),
    bloqueado = useRef(false);
  useEffect(() => {
    leer()
      .then((r) => {
        if (r) {
          serie.current = r.serie;
          actual.current = r.datos;
          usar(r.datos);
        }
        G(r ? "Guardado local" : "Sesión nueva");
      })
      .catch(() => {
        bloqueado.current = true;
        G("Guardado no disponible. Puedes exportar tu trabajo.");
      })
      .finally(() => Listo(true));
  }, []);
  function cambiar(n: Sesion) {
    if (!listo || n === actual.current) return;
    actual.current = n;
    usar(n);
    if (bloqueado.current) return;
    G("Guardando…");
    cola.current = cola.current
      .then(async () => {
        if (bloqueado.current) return;
        await guardar(n, serie.current);
        serie.current++;
        if (n === actual.current) G("Guardado local");
      })
      .catch((e: Error) => {
        bloqueado.current = true;
        G(e.message);
      });
  }
  const montaje = s.estados[s.cursor],
    clavija = montaje[lado],
    referencia = norma === "A" ? T568A : T568B,
    lectura = s.medida;
  function accionExtremo() {
    E({ ...enchufes, [lado]: false });
    cambiar(
      modificar(s, { tipo: clavija.crimpada ? "sustituir" : "crimpar", lado }),
    );
  }
  function exportar() {
    const u = URL.createObjectURL(
      new Blob([JSON.stringify(s, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = u;
    a.download = "lan-lab-banco.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  return (
    <>
      <header>
        <div className="marca">
          <span className="logo" aria-hidden="true">
            ▥
          </span>{" "}
          LAN LAB
        </div>
        <span className="submarca">Laboratorio de redes</span>
        <span className="guardado" role="status">
          {estado}
        </span>
      </header>
      <main>
        <div className="titulo">
          <div>
            <p className="kicker">Cableado estructurado</p>
            <h1>Banco de trabajo RJ45</h1>
            <p className="entradilla">
              Prepara las dos clavijas, crimpa los contactos y comprueba el
              cable.
            </p>
          </div>
          <div className="historial">
            <button
              disabled={!listo || !s.cursor}
              onClick={() => {
                E({ a: false, b: false });
                cambiar(retroceder(s, -1));
              }}
            >
              Deshacer
            </button>
            <button
              disabled={s.cursor + 1 >= s.estados.length}
              onClick={() => {
                E({ a: false, b: false });
                cambiar(retroceder(s, 1));
              }}
            >
              Rehacer
            </button>
            <button disabled={!listo} onClick={exportar}>
              Exportar
            </button>
          </div>
        </div>
        <div className="paneles">
          <section className="montaje">
            <div className="cab">
              <h2>Montaje de la clavija</h2>
              <div className="selector">
                {(["a", "b"] as const).map((x) => (
                  <button
                    key={x}
                    aria-pressed={x === lado}
                    onClick={() => L(x)}
                  >
                    Extremo {x.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="banco">
              <div className="dibujo">
                <div className="rotulo">
                  8P8C <span>Vista superior</span>
                </div>
                <ClavijaSVG hilos={clavija.hilos} lado={lado} />
                <div className="piepieza">
                  <strong>Contactos hacia arriba</strong>
                  <small>
                    Entrada del cable hacia ti · Pin 1 a la izquierda
                  </small>
                </div>
              </div>
              <div className="referencia">
                <label htmlFor="norma">Patrón de referencia</label>
                <select
                  id="norma"
                  value={norma}
                  onChange={(e) => N(e.target.value as "A" | "B")}
                >
                  <option value="A">T568A</option>
                  <option value="B">T568B</option>
                </select>
                <ol>
                  {referencia.map((h, i) => (
                    <li key={i}>
                      <b>{i + 1}</b>
                      <Muestra h={h} />
                      {nombres(h)}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="cablear">
              <div className="fila">
                <h3>Conductores del extremo {lado.toUpperCase()}</h3>
                <span>
                  {clavija.crimpada
                    ? "Crimpado"
                    : clavija.hilos.filter(Boolean).length + " / 8 colocados"}
                </span>
              </div>
              <div className="pines">
                {clavija.hilos.map((h, i) => (
                  <label key={i}>
                    <span>
                      <Muestra h={h} />
                      Pin {i + 1}
                    </span>
                    <select
                      aria-label={
                        "Pin " + (i + 1) + " del extremo " + lado.toUpperCase()
                      }
                      disabled={!listo || clavija.crimpada}
                      value={h ?? ""}
                      onChange={(e) =>
                        cambiar(
                          modificar(s, {
                            tipo: "colocar",
                            lado,
                            pin: i + 1,
                            hilo: (e.target.value || null) as Hilo | null,
                          }),
                        )
                      }
                    >
                      <option value="">Vacío</option>
                      {T568B.map((k) => (
                        <option key={k} value={k!}>
                          {nombres(k)}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <div className="accion">
                <small>
                  {clavija.crimpada
                    ? "Para recablear, sustituye la clavija."
                    : "Si eliges un hilo ya colocado, los dos pines intercambian sus hilos."}
                </small>
                <button
                  className="primario"
                  onClick={accionExtremo}
                  disabled={!listo || clavija.hilos.every((h) => h === null)}
                >
                  {clavija.crimpada
                    ? "Sustituir clavija"
                    : "Crimpar extremo " + lado.toUpperCase()}
                </button>
              </div>
            </div>
          </section>
          <aside>
            <div className="cab">
              <h2>Comprobador de cable</h2>
            </div>
            <div className="instrumento">
              <label htmlFor="perfil">Instrumento</label>
              <select
                id="perfil"
                value={perfil}
                onChange={(e) => P(e.target.value as Perfil)}
              >
                <option value="continuidad">Tester de continuidad</option>
                <option value="pares">Detector de pares divididos</option>
              </select>
              <div className="tomas">
                {(["a", "b"] as const).map((x) => (
                  <button
                    key={x}
                    aria-pressed={enchufes[x]}
                    disabled={!montaje[x].crimpada}
                    onClick={() => E({ ...enchufes, [x]: !enchufes[x] })}
                  >
                    {x === "a" ? "Emisor A" : "Remoto B"}
                    <small>
                      {enchufes[x]
                        ? "Conectado"
                        : montaje[x].crimpada
                          ? "Conectar"
                          : "Falta crimpar"}
                    </small>
                  </button>
                ))}
              </div>
              <button
                className="primario medir"
                disabled={!listo || !enchufes.a || !enchufes.b}
                onClick={() => cambiar(medir(s, perfil))}
              >
                Medir cable
              </button>
              <div className="pantalla" aria-live="polite">
                <div className="micro">
                  {lectura ? "Última medición" : "Mapa de hilos"}
                </div>
                <h3>
                  {lectura
                    ? lectura.perfil === "pares"
                      ? "Integridad de pares"
                      : "Continuidad"
                    : "En espera"}
                </h3>
                <div className="mapa">
                  {["A", "B"].map((x, j) => (
                    <div key={x}>
                      <b>{x}</b>
                      {Array.from({ length: 8 }, (_, i) => (
                        <span key={i}>
                          {j === 0
                            ? i + 1
                            : lectura
                              ? (lectura.mapa[i] ?? "×")
                              : "·"}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
                {lectura && (
                  <p>
                    {lectura.montaje !== s.revision
                      ? "Lectura anterior. Vuelve a medir."
                      : lectura.mapa.includes(null)
                        ? "× indica un circuito abierto."
                        : lectura.mapa.every((p, i) => p === i + 1)
                          ? "Continuidad directa en los ocho pines."
                          : "Correspondencia distinta de 1 a 1."}
                  </p>
                )}
                {lectura?.grupos && (
                  <p>
                    {lectura.grupos.length
                      ? "Pares divididos: " +
                        lectura.grupos.map((g) => g.join("–")).join(" y ")
                      : "Sin pares divididos detectados."}
                  </p>
                )}
              </div>
              <small>
                El tester básico comprueba continuidad. Un mapa directo puede
                ocultar un par dividido.
              </small>
            </div>
          </aside>
        </div>
        <details className="registro">
          <summary>
            Registro de operaciones <span>{s.diario.length}</span>
          </summary>
          <ol reversed>
            {s.diario
              .slice()
              .reverse()
              .map((e, i) => (
                <li key={i}>{e}</li>
              ))}
          </ol>
        </details>
      </main>
    </>
  );
}
const root = createRoot(document.getElementById("root")!);
function mostrarPractica() {
  const ruta = location.hash;
  root.render(ruta === "#roseta" ? <Roseta /> : ruta === "#banco-2d" ? <Banco /> : <Taller />);
}
window.addEventListener("hashchange", mostrarPractica);
mostrarPractica();
import { Roseta } from "./taller/Roseta.tsx";
