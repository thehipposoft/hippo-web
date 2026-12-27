// Convierte el JSON de un cliente en la variable de entorno que lee lib/wrapped:
//   npm run wrapped:env -- wrapped-data/cliente.json
// Imprime WRAPPED_CLIENT_<NOMBRE>=<json en una línea>, para pegar en .env.local y en Netlify.
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const file = process.argv[2];
if (!file) {
  console.error("Uso: npm run wrapped:env -- ruta/al/cliente.json");
  process.exit(1);
}
const data = JSON.parse(readFileSync(file, "utf8"));
const name = basename(file, ".json").toUpperCase().replace(/[^A-Z0-9]/g, "_");
console.log(`WRAPPED_CLIENT_${name}=${JSON.stringify(data)}`);
