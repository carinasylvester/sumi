import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync("dist/" + file, "utf8");
const uri = (file, type) =>
  "data:" + type + ";base64," + readFileSync("dist/" + file).toString("base64");
const files = Object.fromEntries(
  readdirSync("dist")
    .filter((f) => /\.(webp|svg)$/.test(f))
    .map((f) => [
      f,
      uri(f, f.endsWith(".svg") ? "image/svg+xml" : "image/webp"),
    ]),
);
let html = read("index.html")
  .replace("./seal.svg", files["seal.svg"])
  .replace("./og.jpg", uri("og.jpg", "image/jpeg"))
  .replace(
    /<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/,
    (_, file) =>
      "<style>" +
      read(file).replace(
        /url\(\.\/([^)]+\.woff2)\)/g,
        (_, font) => "url(" + uri("assets/" + font, "font/woff2") + ")",
      ) +
      "</style>",
  )
  .replace(
    /<script type="module"[^>]*src="\.\/([^"]+)"><\/script>/,
    (_, file) =>
      '<script type="module">window.sumiFiles=' +
      JSON.stringify(files) +
      ";\n" +
      read(file).replaceAll("</script", "<\\/script") +
      "</script>",
  );
writeFileSync("SUMI.html", html);
