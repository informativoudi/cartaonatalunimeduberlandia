// Build do projeto: junta conteúdo (config.json), marca (tokens.json) e templates.
// Node 18+ e `npm install` (usa o juice para colocar o CSS do e-mail inline).
//
//   dist/email.html    → e-mail para o RD Station: GIF do presente + botão "Clique para ver"
//   email.html         → cópia na raiz, para importar no RD Station pela URL do GitHub Pages
//   dist/preview.html  → e-mail com nome de exemplo, para ver no navegador
//   dist/email.txt     → versão em texto puro do e-mail
//   index.html         → página do presente (GitHub Pages): caixa 3D, abertura e cartão
//   dist/pagina.html   → cópia da página
//
// O GIF (assets/img/presente.gif) é gravado a partir da página: veja scripts/gif.py.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import juice from 'juice';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const readJson = (p) => JSON.parse(read(p));

const IMAGENS = {
  logo: 'logo-unimed-negativo.png',
  pinheiroCitrico: 'pinheiro-citrico.png',
  pinheiroBranco: 'pinheiro-branco.png',
  gif: 'presente.gif',
};

// Pesos da Unimed Sans/Slab esperados em fontsBaseUrl (veja docs/fontes.md)
const FONTES = [
  ['Unimed Sans', 400, 'UnimedSans-Book.woff2'],
  ['Unimed Sans', 700, 'UnimedSans-Bold.woff2'],
  ['Unimed Sans', 800, 'UnimedSans-ExtraBold.woff2'],
  ['Unimed Slab', 700, 'UnimedSlab-Bold.woff2'],
];

const joinUrl = (base, file) => base.replace(/\/+$/, '') + '/' + file;
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*\n+/g, '\n');

function applyTokens(css, tokens) {
  // Nomes mais longos primeiro, para $verde-citrico-escuro não virar $verde-citrico + "-escuro"
  const names = Object.keys(tokens).filter((k) => !k.startsWith('_')).sort((a, b) => b.length - a.length);
  for (const name of names) css = css.split('$' + name).join(tokens[name]);
  const sobra = css.match(/\$[a-z][a-z0-9-]*/g);
  if (sobra) throw new Error(`Token não encontrado em tokens.json: ${[...new Set(sobra)].join(', ')}`);
  return css;
}

function fontFace(base) {
  if (!base) return '';
  return FONTES.map(([family, weight, file]) =>
    `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:swap;src:url('${joinUrl(base, file)}') format('woff2');}`
  ).join('\n');
}

function imageSrc(key, { embed, base }) {
  const file = IMAGENS[key];
  const local = join(root, 'assets/img', file);
  if ((!embed && base) || (base && !existsSync(local))) return joinUrl(base, file);
  const mime = file.endsWith('.gif') ? 'image/gif' : 'image/png';
  return `data:${mime};base64,${readFileSync(local).toString('base64')}`;
}

function fill(template, values) {
  return template.replace(/\[\[([\w.]+)\]\]/g, (m, key) => {
    if (!(key in values)) throw new Error(`Placeholder sem valor no template: ${m}`);
    return values[key];
  });
}

function baseValues(config, { nome, embed }) {
  const values = {
    ...config,
    saudacao: config.saudacao.replace('[[nome]]', nome),
    paragrafos: config.paragrafos.map((p) => `<p>${p}</p>`).join('\n    '),
  };
  for (const key of Object.keys(IMAGENS)) values[`img.${key}`] = imageSrc(key, { embed, base: config.assetsBaseUrl });
  return values;
}

// ---------- E-mail ----------
function renderEmail({ config, tokens, nome, embed }) {
  const css = applyTokens(stripComments(read('src/email/styles.css')).replace('[[fontFace]]', fontFace(config.fontsBaseUrl)), tokens).trim();
  const link = config.paginaUrl + '?nome=' + nome;
  return fill(read('src/email/template.html'), { ...baseValues(config, { nome, embed }), css, link });
}

// Estilos básicos inline em cada elemento; o <style> fica para celular e modo escuro.
function inline(html) {
  return juice(html, {
    removeStyleTags: false,
    preserveMediaQueries: true,
    preserveFontFaces: true,
    applyWidthAttributes: false,
    applyHeightAttributes: false,
  }).replace(/(<img\b[^>]*?)\salt(?=[\s>])(?!=)/g, '$1 alt=""'); // juice tira o ="" do alt vazio
}

function toText(config) {
  const strip = (s) => s.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '');
  return [
    strip(config.saudacao.replace('[[nome]]', config.tagNome)),
    '',
    strip(config.abertura),
    '',
    strip(config.dicaPresente) + '. ' + strip(config.textoBotaoEmail) + ':',
    config.paginaUrl + '?nome=' + config.tagNome,
    '',
    strip(config.rodape),
    '',
  ].join('\n');
}

// ---------- Página ----------
function renderPage({ config }) {
  return fill(read('src/web/index.html'), baseValues(config, { nome: '', embed: !config.assetsBaseUrl }));
}

export function build() {
  const config = readJson('src/config.json');
  const tokens = readJson('src/tokens.json');
  mkdirSync(join(root, 'dist'), { recursive: true });

  const email = inline(renderEmail({ config, tokens, nome: config.tagNome, embed: !config.assetsBaseUrl }));
  const preview = renderEmail({ config, tokens, nome: config.nomePreview, embed: true });
  const pagina = renderPage({ config });

  const out = {
    'dist/email.html': email,
    'email.html': email,
    'dist/preview.html': preview,
    'dist/email.txt': toText(config),
    'dist/pagina.html': pagina,
    'index.html': pagina,
  };
  for (const [file, content] of Object.entries(out)) writeFileSync(join(root, file), content);

  const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1) + ' KB';
  console.log(`✓ email.html e dist/email.html  ${kb(email)}`);
  console.log(`✓ dist/preview.html             ${kb(preview)}`);
  console.log('✓ dist/email.txt');
  console.log(`✓ index.html e dist/pagina.html ${kb(pagina)}`);
  if (!config.assetsBaseUrl) {
    console.log('\n! assetsBaseUrl está vazio: as imagens foram embutidas.');
    console.log('  Gmail e Outlook bloqueiam imagem embutida. Hospede assets/img antes do envio.');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { build(); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
}
