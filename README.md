# Presente de Natal 2026 · Unimed Uberlândia

**Página do presente:** https://informativoudi.github.io/cartaonatalunimeduberlandia/  
**E-mail para importar no RD Station:** https://informativoudi.github.io/cartaonatalunimeduberlandia/email.html

## Como funciona

1. **E-mail (RD Station):** um GIF mostra o presente pulando, girando e se abrindo. No lugar do cartão sai um **"?"**, e embaixo vem o botão **"Clique para ver"**. O valor não aparece no e-mail, para manter a surpresa.
2. **Página (GitHub Pages):** a pessoa clica e cai na página. Lá a caixa em 3D pula e gira; ao tocar em "Abrir meu presente", a tampa voa, sai confete e aparece o cartão com o valor.

O link do botão leva o nome do lead (`?nome={{ lead.name }}`), e a página mostra "Olá, Maria!".

| E-mail | Página aberta |
|---|---|
| ![E-mail](docs/preview-email.png) | ![Cartão na página](docs/preview-pagina-cartao.png) |

**Por que assim:** Gmail e Outlook não rodam animação CSS nem cliques dentro do e-mail, e o Outlook inverte as cores no modo escuro. GIF funciona em praticamente todos os programas (no Outlook clássico para Windows aparece o primeiro quadro, o presente fechado) e não sofre com o modo escuro. A experiência interativa fica na página, que roda em qualquer navegador.

## Começando

Precisa de **Node 18+**. Para regravar o GIF: **Python 3** com `playwright`, `pillow` e `numpy` (gifsicle é opcional e deixa o arquivo menor).

```bash
npm install       # uma vez (instala o juice, que coloca o CSS do e-mail inline)
npm run dev       # preview em http://localhost:3000
npm run build     # gera os arquivos
npm run gif       # regrava assets/img/presente.gif a partir da página
npm run release   # build + revisão antes do envio
```

## Estrutura

```
src/
  config.json        ← textos, valor, data, links (o que mais muda)
  tokens.json        ← cores e fontes da marca Unimed Uberlândia
  email/template.html, email/styles.css   ← e-mail (tabelas, CSS inline no build)
  web/index.html     ← página: caixa 3D, abertura, confete, cartão e modo ?gif=1
assets/img/          ← logo, Pinheiros e presente.gif
scripts/             ← build, revisão, servidor de dev e gravação do GIF
email.html           ← e-mail pronto (URL para importar no RD Station)
index.html           ← página publicada no GitHub Pages
dist/                ← cópias + preview.html e email.txt
legacy/              ← arquivo original, para referência
```

## Fluxo para enviar

1. Edite `src/config.json` (e, se mudar a cena, rode `npm run gif`).
2. `npm run release`, que precisa terminar com `✓ Revisão ok`.
3. Suba os arquivos para o GitHub e espere o Pages publicar (1–2 min).
4. No RD Station, importe `https://informativoudi.github.io/cartaonatalunimeduberlandia/email.html` (ou envie o arquivo `email.html`).
5. Dispare um teste para Gmail, Outlook e iPhone. Confira se o botão abre a página com o nome certo.

## Identidade visual

Segue o Design System Unimed Uberlândia: Verde Institucional `#00995d` como protagonista, Verde Cítrico `#b1d34b` na fita, no laço, no "?" e no botão, Verde Petróleo `#004e4c` no fundo da caixa e no painel do valor, Laranja `#f47920` só na estrela e em pouco confete, e o formato *box* (canto inferior direito reto) no cartão. O fundo do GIF é exatamente `#00995d`, para sumir no fundo do e-mail.

Próximos passos possíveis em [docs/melhorias.md](docs/melhorias.md) · histórico em [CHANGELOG.md](CHANGELOG.md).
