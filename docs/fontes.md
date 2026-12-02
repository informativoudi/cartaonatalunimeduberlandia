# Fontes da marca no e-mail

A Unimed Sans é proprietária, então os arquivos **não** ficam no repositório (o `.gitignore` bloqueia `.woff2`, `.otf` e `.ttf`).

## Como ativar
1. Hospede no RD Station (ou no CDN da Unimed) os arquivos com estes nomes:
   - `UnimedSans-Book.woff2` (400)
   - `UnimedSans-Bold.woff2` (700)
   - `UnimedSans-ExtraBold.woff2` (800)
   - `UnimedSlab-Bold.woff2` (700, usada em "Boas festas!")
2. Coloque a URL da pasta em `fontsBaseUrl` no `src/config.json`.
3. `npm run build`.

## Onde aparece
- **Apple Mail / iOS Mail:** carrega a fonte da marca.
- **Gmail, Outlook e a maioria dos webmails:** ignoram webfonts e usam Arial (e Georgia no "Boas festas!"). O layout foi pensado para funcionar bem com esse fallback.
