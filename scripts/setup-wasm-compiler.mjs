// Windows Smart App Control blocks Next.js's native compiler, so we use the official
// WebAssembly one. Next.js 16.5.3 fails to find it in node_modules, so this copies it to
// the fallback folder where Next.js does look. Runs after every npm install.
import { cpSync, existsSync } from "node:fs";

const from = "node_modules/@next/swc-wasm-nodejs";
const to = "node_modules/next/wasm/@next/swc-wasm-nodejs";

if (process.platform === "win32" && existsSync(from)) {
  cpSync(from, to, { recursive: true });
}
