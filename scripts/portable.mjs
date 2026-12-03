import { readFile, writeFile } from "node:fs/promises";
const root = new URL("../dist/", import.meta.url);
let html = await readFile(new URL("index.html", root), "utf8");
for (const tag of html.matchAll(
  /<script[^>]* src="([^"]+)"[^>]*><\/script>/g,
)) {
  const code = await readFile(new URL(tag[1], root), "utf8");
  html = html.replace(
    tag[0],
    () =>
      '<script type="module">' +
      code.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
}
for (const tag of html.matchAll(
  /<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
)) {
  const css = await readFile(new URL(tag[1], root), "utf8");
  html = html.replace(tag[0], () => "<style>" + css + "</style>");
}
await writeFile(new URL("Banco_RJ45.html", root), html);
