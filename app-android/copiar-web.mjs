// Copia la app web de NetLab2.0 (la carpeta de arriba) a www/, que es lo que Capacitor mete dentro del APK.
import { cpSync, rmSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "..");
const www = join(aqui, "www");
rmSync(www, { recursive: true, force: true });
mkdirSync(www);
for (const x of ["index.html", "manifest.webmanifest", "sw.js", "css", "js", "assets"]) {
  cpSync(join(raiz, x), join(www, x), { recursive: true });
}
console.log("Web copiada en app-android/www");
