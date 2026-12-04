// serve.ts — tiny static server for playtesting the game locally.
// Usage: node serve.ts [port]   (default 8080)
// Serves the repo root; open http://localhost:8080/game/?shot=cover
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname);
const PORT = Number(process.argv[2] || 8080);
const TYPES: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
};

createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  let path = url === '/' ? '/game/index.html' : url;
  if (path.endsWith('/')) path += 'index.html';
  const file = join(ROOT, path);
  if (!existsSync(file) || !statSync(file).isFile() || !file.startsWith(ROOT)) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found: ' + path);
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(PORT, () => console.log(`serving ${ROOT} at http://localhost:${PORT}/game/`));
