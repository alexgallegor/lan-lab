const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || undefined,
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 850 } });
    p.setDefaultTimeout(45000);
    const errores = [];
    p.on("pageerror", (e) => errores.push(e.message));
    const b = (name) => p.getByRole("button", { name, exact: false });
    const click = async (n) => b(n).click();
    const url =
      process.env.TALLER_URL ||
      pathToFileURL(resolve("dist/Banco_RJ45.html")).href;
    await p.goto(url);
    await p.getByRole("link", { name: "Crimpado RJ45", exact: true }).click();
    await fs.mkdir("test-results", { recursive: true });
    await b("Cortar el cable").waitFor();
    async function foto(etapa) {
      await p.screenshot({ path: "test-results/taller-" + etapa + ".png" });
    }
    await foto("preparacion");
    for (const name of [
      "Cortar el cable",
      "Marcar la cubierta",
      "Retirar la cubierta",
    ])
      await click(name);
    for (const name of ["Naranja", "Verde", "Azul", "Marrón"])
      await click(name);
    const directo = process.env.CASO === "directo";
    const orden = [
      "Blanco / naranja",
      "Verde",
      "Blanco / verde",
      "Azul",
      "Blanco / azul",
      "Naranja",
      "Blanco / marrón",
      "Marrón",
    ];
    if (directo) [orden[1], orden[5]] = [orden[5], orden[1]];
    for (const name of orden)
      await p.getByRole("button", { name, exact: true }).click();
    await foto("clavija");
    await click("Alinear e introducir");
    await click("Introducir en la mordaza");
    await p.getByRole("alert").filter({ hasText: "hace tope" }).waitFor();
    await click("Girar −90");
    await foto("alineada");
    await click("Introducir en la mordaza");
    await b("Cerrar la crimpadora").waitFor();
    await foto("asentada");
    await click("Cerrar la crimpadora");
    await click("Retirar y llevar");
    await click("Emisor A");
    await click("Remoto B");
    for (let i = 0; i < 8; i++) await click("Siguiente pin");
    await click(directo ? "Mapa directo 1 a 1" : "Pines intercambiados");
    await p.getByText("Lectura bien interpretada", { exact: true }).waitFor();
    await p
      .getByText(
        directo
          ? "1 · 2 · 3 · 4 · 5 · 6 · 7 · 8"
          : "1 · 6 · 3 · 4 · 5 · 2 · 7 · 8",
        { exact: false },
      )
      .waitFor();
    await p.getByRole("status").filter({ hasText: "Guardado local" }).waitFor();
    await p.reload();
    await p.getByText("Lectura bien interpretada", { exact: true }).waitFor();
    await foto("tester");
    await p.setViewportSize({ width: 390, height: 844 });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errores, []);
    console.log(
      "Taller 3D verificado: seis operaciones, tope, crimpado, barrido manual, diagnóstico, persistencia y móvil.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
