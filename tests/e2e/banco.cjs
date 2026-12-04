const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || undefined,
    headless: true,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 768 },
    });
    const errores = [];
    page.on("pageerror", (e) => errores.push(e.message));
    await page.goto(
      process.env.BANCO_URL ||
        pathToFileURL(resolve("dist/Banco_RJ45.html")).href + "#banco-2d",
    );
    const boton = (name) => page.getByRole("button", { name, exact: true });
    const patron = [
      "blanco/naranja",
      "naranja",
      "blanco/verde",
      "azul",
      "blanco/azul",
      "verde",
      "blanco/marrón",
      "marrón",
    ];
    for (const lado of ["A", "B"]) {
      await boton("Extremo " + lado).click();
      for (const [i, h] of patron.entries())
        await page
          .getByLabel("Pin " + (i + 1) + " del extremo " + lado, {
            exact: true,
          })
          .selectOption(h);
      await boton("Crimpar extremo " + lado).click();
    }
    async function conectar() {
      await page
        .getByRole("button", { name: "Emisor A Conectar", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Remoto B Conectar", exact: true })
        .click();
    }
    await conectar();
    await boton("Medir cable").click();
    await page.getByText("Continuidad directa en los ocho pines.").waitFor();
    for (const lado of ["A", "B"]) {
      await boton("Extremo " + lado).click();
      await boton("Sustituir clavija").click();
      await page
        .getByLabel("Pin 2 del extremo " + lado, { exact: true })
        .selectOption("verde");
      await boton("Crimpar extremo " + lado).click();
    }
    await conectar();
    await boton("Medir cable").click();
    await page.getByText("Continuidad directa en los ocho pines.").waitFor();
    assert.equal(await page.getByText(/^Pares divididos:/).count(), 0);
    await page.getByLabel("Instrumento", { exact: true }).selectOption("pares");
    await boton("Medir cable").click();
    await page.getByText("Pares divididos: 1–2 y 3–6").waitFor();
    await page
      .getByRole("status")
      .filter({ hasText: "Guardado local" })
      .waitFor();
    await page.reload();
    await page.getByText("Pares divididos: 1–2 y 3–6").waitFor();
    await fs.mkdir("test-results", { recursive: true });
    await page.screenshot({ path: "test-results/banco.png", fullPage: true });
    await boton("Deshacer").click();
    await page.getByText("Lectura anterior. Vuelve a medir.").waitFor();
    await boton("Rehacer").click();
    await boton("Extremo B").click();
    assert.ok(await boton("Sustituir clavija").isEnabled());
    for (const width of [1024, 393]) {
      await page.setViewportSize({ width, height: 768 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    assert.deepEqual(errores, []);
    console.log(
      "Recorrido completo, historial, persistencia y anchos de aula/móvil verificados.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
