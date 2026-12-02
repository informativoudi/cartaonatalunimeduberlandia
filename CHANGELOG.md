# Changelog

## 2.0.0 — 02/12/2026
- Novo formato, porque Gmail e Outlook não rodam animação nem clique no e-mail:
  - **E-mail:** GIF do presente pulando, girando e abrindo, com um "?" no lugar do cartão, e botão "Clique para ver" (VML no Outlook para Windows). Estrutura em tabelas, CSS inline e proteção para o modo escuro (Apple Mail e Outlook).
  - **Página:** caixa em 3D (CSS) que pula e gira, abre com tampa voando, raios, brilho e confete em canvas, e mostra o cartão com o valor. Saudação com o nome vindo do link.
- GIF gravado quadro a quadro a partir da própria página (`npm run gif`), com fundo no verde exato do e-mail e ~0,9 MB.

## 1.3.0 — 02/12/2026
- Botão "Clique aqui para abrir o seu presente" em destaque: agora o presente só abre por ele.
- E-mail com estilos inline (juice), imagens com URL pública completa do GitHub Pages e sem script, de acordo com as regras de importação do RD Station.
- `email.html` publicado na raiz, para importar no RD Station pela URL.
- Revisão automática acusa imagem com caminho relativo e `<script>`.

## 1.2.0 — 02/12/2026
- Página única (`dist/pagina.html` e `index.html` na raiz) com a animação funcionando em qualquer navegador; o GitHub Pages agora abre o cartão em vez do README.

## 1.1.0 — 02/12/2026
- Presente redesenhado a partir de referência: caixa em perspectiva (SVG inline) com tampa e laço que saem voando, abas que se abrem, interior visível, brilho e explosão de confete.
- Neve trocada por confete caindo (Verde Cítrico, branco e pouco Laranja).
- Sombra que acompanha a flutuação do presente.
- GIF da animação em `docs/abrindo-o-presente.gif`.

## 1.0.0 — 02/12/2026
- Projeto organizado para o GitHub: template, estilos, tokens e conteúdo em arquivos separados, com build sem dependências.
- Visual migrado para a identidade da Unimed Uberlândia: Verde Institucional como protagonista, Verde Cítrico e Petróleo no presente e no valor, Laranja só na estrela, formato *box* (canto inferior direito reto) no cartão e no valor.
- Pinheiro da marca no lugar dos emojis natalinos, como árvore de Natal na assinatura e no rodapé.
- Animações mais curtas e suaves, sem loops pulsando; neve desligada para quem usa "reduzir movimento".
- Pré-cabeçalho, versão em texto puro e revisão automática (placeholders, alt, tamanho, imagens embutidas).
- Arquivo original preservado em `legacy/`.
