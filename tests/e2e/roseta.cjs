const {chromium}=require("playwright");
const {resolve}=require("node:path");
const {pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:840}});
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    const button=name=>page.getByRole("button",{name,exact:true});
    await page.goto(pathToFileURL(resolve("dist/Banco_RJ45.html")).href);
    await page.getByRole("link",{name:"Roseta IDC"}).click();
    await button("Retirar cubierta exterior").click();
    const hilos=["blanco/naranja","naranja","blanco/verde","azul","blanco/azul","verde","blanco/marrón","marrón"];
    for (const [i,hilo] of hilos.entries()){
      await page.getByRole("button",{name:new RegExp("^"+(i+1)+" · ")}).click();
      await page.locator("#hilo-idc").selectOption(hilo);
      await button("Colocar hilo").click();
      await button("Asentar y cortar").click();
    }
    await button("Conectar tester y medir").click();
    await button("Mapa directo").click();
    await page.getByText("Lectura bien interpretada").waitFor();
    await page.screenshot({path:"test-results/roseta.png"});
    await page.getByRole("button",{name:/^8 · /}).click();
    await button("Preparar ese hilo de nuevo").click();
    await page.locator("#hilo-idc").selectOption("marrón");
    await button("Colocar hilo").click();
    await button("Girar cuchilla · filo hacia fuera").click();
    await button("Asentar y cortar").click();
    await button("Conectar tester y medir").click();
    await button("Circuito abierto").click();
    await page.getByText("Contacto 8: el filo cortó el lado útil del hilo.").waitFor();
    assert.deepEqual(errors,[]);
    console.log("Roseta: mapa directo y corte erróneo verificados.");
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
