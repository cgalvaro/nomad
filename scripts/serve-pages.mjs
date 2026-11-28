// Tiny static server to check the GitHub Pages build locally: http://localhost:4100/proyecto/ -> out/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "out");
const PREFIX = "/proyecto";
const port = Number(process.env.PORT ?? 4100);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".txt": "text/plain", ".woff2": "font/woff2" };

createServer(async (req, res) => {
  const url = decodeURIComponent((req.url ?? "/").split("?")[0]);
  if (!url.startsWith(PREFIX)) { res.writeHead(404).end("not under /proyecto"); return; }
  let p = normalize(join(out, url.slice(PREFIX.length)));
  if (!p.startsWith(out)) { res.writeHead(403).end(); return; }
  try {
    if ((await stat(p)).isDirectory()) p = join(p, "index.html");
    const body = await readFile(p);
    res.writeHead(200, { "content-type": types[extname(p)] ?? "application/octet-stream" }).end(body);
  } catch {
    try { const nf = await readFile(join(out, "404.html")); res.writeHead(404, { "content-type": "text/html" }).end(nf); } catch { res.writeHead(404).end("not found"); }
  }
}).listen(port, () => console.log(`http://localhost:${port}${PREFIX}/`));
