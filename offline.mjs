import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const files = readdirSync("dist/assets")
  .filter((f) => !f.endsWith(".woff"))
  .map((f) => "/assets/" + f);
writeFileSync(
  "dist/sw.js",
  readFileSync("public/sw.js", "utf8").replace(
    '"/caio.png"',
    '"/caio.png",...' + JSON.stringify(files),
  ),
);
