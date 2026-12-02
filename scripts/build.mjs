// Build do cartão: junta template + estilos + tokens + conteúdo em HTML pronto.
// Sem dependências — só Node 18+.
//
//   dist/email.html    → vai para o RD Station (tag de nome + imagens hospedadas)
//   dist/preview.html  → para ver no navegador (nome de exemplo + imagens embutidas)
//   dist/email.txt     → versão em texto puro do e-mail

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const readJson = (p) => JSON.parse(read(p));

const IMAGENS = {
  logo: 'logo-unimed-negativo.png',
  pinheiroCitrico: 'pinheiro-citrico.png',
  pinheiroBranco: 'pinheiro-branco.png',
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
  if (!base) return '/* Fontes da marca: defina fontsBaseUrl em config.json para carregar a Unimed Sans. */';
  return FONTES.map(([family, weight, file]) =>
    `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:swap;src:url('${joinUrl(base, file)}') format('woff2');}`
  ).join('\n');
}

function imageSrc(key, { embed, base }) {
  const file = IMAGENS[key];
  if (!embed && base) return joinUrl(base, file);
  const data = readFileSync(join(root, 'assets/img', file)).toString('base64');
  return `data:image/png;base64,${data}`;
}

function render({ config, tokens, nome, embed }) {
  const css = applyTokens(
    stripComments(read('src/styles.css'))
      .replace('[[fontFace]]', fontFace(config.fontsBaseUrl))
      .split('[[animado]]').join(stripComments(read('src/animation.css'))),
    tokens
  ).trim();

  const values = {
    ...config,
    css,
    saudacao: config.saudacao.replace('[[nome]]', nome),
    paragrafos: config.paragrafos.map((p) => `<p>${p}</p>`).join('\n    '),
  };
  for (const key of Object.keys(IMAGENS)) values[`img.${key}`] = imageSrc(key, { embed, base: config.assetsBaseUrl });

  return read('src/template.html').replace(/\[\[([\w.]+)\]\]/g, (m, key) => {
    if (!(key in values)) throw new Error(`Placeholder sem valor no template: ${m}`);
    return values[key];
  });
}

function toText(config) {
  const strip = (s) => s.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '');
  return [
    strip(config.saudacao.replace('[[nome]]', config.tagNome)),
    '',
    strip(config.abertura),
    '',
    `${strip(config.eyebrow).toUpperCase()}: ${config.valor}, ${strip(config.detalheValor)}.`,
    '',
    ...config.paragrafos.map(strip).flatMap((p) => [p, '']),
    strip(config.fechamento),
    '',
    strip(config.rodape),
    '',
  ].join('\n');
}

export function build() {
  const config = readJson('src/config.json');
  const tokens = readJson('src/tokens.json');
  mkdirSync(join(root, 'dist'), { recursive: true });

  const email = render({ config, tokens, nome: config.tagNome, embed: !config.assetsBaseUrl });
  const preview = render({ config, tokens, nome: config.nomePreview, embed: true });

  writeFileSync(join(root, 'dist/email.html'), email);
  writeFileSync(join(root, 'dist/preview.html'), preview);
  writeFileSync(join(root, 'dist/email.txt'), toText(config));

  const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(1) + ' KB';
  console.log(`✓ dist/email.html   ${kb(email)}`);
  console.log(`✓ dist/preview.html ${kb(preview)}`);
  console.log('✓ dist/email.txt');
  if (!config.assetsBaseUrl) {
    console.log('\n! assetsBaseUrl está vazio: as imagens foram embutidas no email.html.');
    console.log('  Gmail e Outlook bloqueiam imagem embutida. Hospede assets/img no RD Station antes do envio.');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { build(); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
}
