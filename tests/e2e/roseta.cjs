const { chromium } = require("playwright");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH,
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 840 },
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const button = (name) => page.getByRole("button", { name, exact: true });
    await page.goto(pathToFileURL(resolve("dist/Banco_RJ45.html")).href);
    await page.getByRole("link", { name: "Roseta IDC" }).click();
    await page.getByRole("link", { name: "Volver a LAN LAB" }).click();
    await page.getByRole("heading", { name: "Laboratorios de cableado" }).waitFor();
    await page.goBack();
    await button("Presentar marco").waitFor();
    const esquema = process.env.ESQUEMA === "A" ? "A" : "B";
    assert.equal(await page.getByLabel("Terminación").inputValue(), "B");
    await page.getByLabel("Terminación").selectOption(esquema);
    await page.getByLabel("Modelo de roseta").selectOption(esquema==="A" ? "1" : "2");
    await button("Presentar marco").click();
    await button("Cortar y desbarbar tapas").click();
    await button("Tender cable y retirar cubierta").click();
    await page.screenshot({path:"test-results/roseta-hilos-preparados.png"});
    await button("Llevar los hilos al keystone").click();
    const visor=page.locator("canvas");
    const orden=esquema==="A"?[2,1,4,5,6,3,8,7]:[7,8,5,4,1,2,3,6];
    let posicion=-1;
    async function seleccionarRanura(pin) {
      await page.locator('fieldset[aria-label="Terminación IDC"]:not([disabled])').waitFor();
      do {
        await visor.press("ArrowRight");
        posicion=(posicion+1)%8;
      } while(orden[posicion]!==pin);
      await page.getByText("Ranura activa: "+pin,{exact:true}).waitFor();
    }
    await button("Girar a la izquierda").click();
    await page.screenshot({path:"test-results/roseta-etiqueta-izquierda.png"});
    await button("Girar a la derecha").click();
    await page.screenshot({path:"test-results/roseta-etiqueta-derecha.png"});
    async function cerrarYMedir() {
      for (const accion of [
        "Pasar al montaje de la toma",
        "Colocar tapas del keystone",
        "Encajar keystone en el frontal",
        "Recoger cable y cerrar canaleta",
        "Conectar tester y medir",
      ]) {
        await button(accion).click();
      }
    }
    const hilos = [
      "blanco/naranja",
      "naranja",
      "blanco/verde",
      "azul",
      "blanco/azul",
      "verde",
      "blanco/marrón",
      "marrón",
    ];
    if(esquema==="A") {
      [hilos[0],hilos[2]]=[hilos[2],hilos[0]];
      [hilos[1],hilos[5]]=[hilos[5],hilos[1]];
    }
    for (const [i, hilo] of hilos.entries()) {
      await seleccionarRanura(i+1);
      await page.locator("#hilo-idc").selectOption(hilo);
      await button("Asentar y cortar").click();
    }
    await cerrarYMedir();
    await button("Mapa directo").click();
    await page.getByText("Lectura bien interpretada").waitFor();
    await page.screenshot({ path: "test-results/roseta.png" });
    await button("Abrir toma para corregir").click();
    await seleccionarRanura(8);
    await button("Preparar ese hilo de nuevo").click();
    await page.locator("#hilo-idc").selectOption("marrón");
    await button("Girar cuchilla · filo hacia fuera").click();
    await button("Asentar y cortar").click();
    await cerrarYMedir();
    await button("Circuito abierto").click();
    await page
      .getByText("Contacto 8: el filo cortó el lado útil del hilo.")
      .waitFor();
    assert.deepEqual(errors, []);
    console.log("Roseta: mapa directo y corte erróneo verificados.");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
