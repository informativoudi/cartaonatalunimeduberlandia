// Servidor local com rebuild automático: http://localhost:3000
// Abre o preview e recarrega a página sempre que algo em src/ ou assets/ muda.
import { createServer } from 'node:http';
import { readFileSync, watch, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT) || 3000;
let versao = Date.now();

const rebuild = () => {
  try { build(); versao = Date.now(); } catch (e) { console.error('✗ ' + e.message); }
};
rebuild();

let timer;
for (const dir of ['src', 'assets']) {
  watch(join(root, dir), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(rebuild, 120); });
}

// Recarrega o navegador quando a versão muda (só no servidor de dev, não vai para o e-mail)
const reload = `<script>(()=>{let v;setInterval(async()=>{const r=await fetch('/__versao').then(r=>r.text()).catch(()=>v);if(v&&r!==v)location.reload();v=r},600)})()</script>`;
const tipos = { '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };

createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/__versao') return res.end(String(versao));
  const rota = url === '/' ? '/preview.html' : url;
  const file = rota.startsWith('/assets/') ? join(root, rota) : join(root, 'dist', rota);
  if (!file.startsWith(root) || !existsSync(file)) { res.statusCode = 404; return res.end('Não encontrado'); }
  let body = readFileSync(file);
  if (extname(file) === '.html') body = body.toString().replace('</body>', reload + '</body>');
  res.setHeader('Content-Type', tipos[extname(file)] ?? 'application/octet-stream');
  res.end(body);
}).listen(port, () => {
  console.log(`\nPreview:  http://localhost:${port}`);
  console.log(`E-mail:   http://localhost:${port}/email.html`);
  console.log(`Texto:    http://localhost:${port}/email.txt\n`);
});
