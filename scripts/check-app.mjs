import { execFile } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import { promisify } from "node:util";

const run = promisify(execFile);

const requiredFiles = [
  "index.html",
  "app.js",
  "styles.css",
  "src/cart.mjs",
  "src/products.mjs",
  "src/storage.mjs",
];

for (const file of requiredFiles) {
  await access(file);
}

const html = await readFile("index.html", "utf8");

if (!html.includes('id="app"')) {
  throw new Error("index.html must include an app mount element.");
}

if (!html.includes("./app.js")) {
  throw new Error("index.html must load app.js.");
}

for (const file of [
  "app.js",
  "src/cart.mjs",
  "src/products.mjs",
  "src/storage.mjs",
  "scripts/dev-server.mjs",
]) {
  await run(process.execPath, ["--check", file]);
}

console.log("Build check passed.");
