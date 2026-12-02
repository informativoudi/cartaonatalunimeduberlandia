// Revisão antes do envio. Erros fazem o comando falhar; avisos só informam.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'dist/email.html');
if (!existsSync(file)) { console.error('✗ dist/email.html não existe. Rode `npm run build` antes.'); process.exit(1); }

const html = readFileSync(file, 'utf8');
const config = JSON.parse(readFileSync(join(root, 'src/config.json'), 'utf8'));
const erros = [], avisos = [];

if (/\[\[[\w.]+\]\]/.test(html)) erros.push('Sobrou placeholder [[...]] sem trocar.');
if (/\$[a-z][a-z-]+[;,)\s]/.test(html.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? '')) erros.push('Sobrou $token sem trocar no CSS.');
if (!html.includes(config.tagNome)) erros.push(`A tag de nome ${config.tagNome} não está no e-mail.`);
for (const img of html.match(/<img\b[^>]*>/g) ?? []) if (!/\balt=/.test(img)) erros.push(`Imagem sem alt: ${img.slice(0, 80)}…`);

const kb = Buffer.byteLength(html) / 1024;
if (/src="(?!https?:|data:)/.test(html)) erros.push('Imagem com caminho relativo: o RD Station não acha. Use URL completa em assetsBaseUrl.');
if (/<script/i.test(html)) erros.push('Tem <script> no e-mail: o RD Station remove.');
if (!/<table[^>]*class="wrap"[^>]*style="[^"]*background/.test(html)) avisos.push('Estilos não parecem estar inline (rode npm install).');
if (html.includes('data:image')) avisos.push('Imagens embutidas (data:image). Gmail/Outlook não exibem: preencha assetsBaseUrl.');
if (kb > 102) avisos.push(`E-mail com ${kb.toFixed(0)} KB. Acima de 102 KB o Gmail corta a mensagem ("Mensagem cortada").`);
const gif = join(root, 'assets/img/presente.gif');
if (!existsSync(gif)) erros.push('Falta assets/img/presente.gif (rode python3 scripts/gif.py).');
else if (readFileSync(gif).length > 1.5 * 1024 * 1024) avisos.push('GIF acima de 1,5 MB: pode demorar para carregar no celular.');
if (!html.includes(config.paginaUrl)) erros.push('O link da página não está no e-mail.');
if (!config.fontsBaseUrl) avisos.push('Sem fontsBaseUrl: Apple Mail vai usar Arial no lugar da Unimed Sans.');

avisos.forEach((a) => console.log('! ' + a));
erros.forEach((e) => console.log('✗ ' + e));
if (erros.length) process.exit(1);
console.log(`✓ Revisão ok (${kb.toFixed(1)} KB${avisos.length ? `, ${avisos.length} aviso(s)` : ''})`);
