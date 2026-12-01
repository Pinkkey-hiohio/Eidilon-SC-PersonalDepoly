import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "backend", "source", "assets");
const mime = { ".json": "application/json", ".atlas": "text/plain; charset=utf-8", ".png": "image/png", ".js": "application/javascript" };

http.createServer((request, response) => {
  response.setHeader("Access-Control-Allow-Origin", "http://localhost:3000");
  response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (request.method === "OPTIONS") { response.writeHead(204); response.end(); return; }
  const relative = decodeURIComponent(new URL(request.url, "http://localhost").pathname).replace(/^\/+/, "");
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404); response.end("Not found"); return;
  }
  response.setHeader("Content-Type", mime[path.extname(file).toLowerCase()] ?? "application/octet-stream");
  fs.createReadStream(file).pipe(response);
}).listen(8765, "127.0.0.1", () => console.log(`Stand assets: ${root}`));
