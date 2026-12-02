# Cartão de Natal 2026 · Unimed Uberlândia

**Ver o cartão:** https://informativoudi.github.io/cartaonatalunimeduberlandia/

E-mail marketing animado do presente de Natal para colaboradores, enviado pelo RD Station. No Apple Mail e no iPhone a pessoa toca no presente, a tampa voa e o cartão com o valor aparece; no Gmail e no Outlook o cartão já chega aberto.

| Apple Mail / iPhone | Gmail / Outlook |
|---|---|
| ![Abrindo o presente](docs/abrindo-o-presente.gif) | ![Cartão aberto](docs/preview-gmail-outlook.png) |

## Começando

Precisa só do **Node 18+** (sem `npm install`, o projeto não tem dependências).

```bash
npm run dev       # preview em http://localhost:3000, recarrega a cada alteração
npm run build     # gera dist/
npm run release   # build + revisão antes do envio
```

## Estrutura

```
src/
  config.json     ← textos, valor, data, URLs das imagens e fontes (o que mais muda)
  tokens.json     ← cores, fontes e raios da marca Unimed Uberlândia
  template.html   ← estrutura do e-mail
  styles.css      ← estilos (versão estática + keyframes)
  animation.css   ← regras que só valem em clientes WebKit (Apple Mail/iOS)
assets/img/       ← logo negativo e Pinheiros (sobem para o RD Station)
scripts/          ← build, revisão e servidor de dev
dist/
  email.html      ← vai para o RD Station
  preview.html    ← para ver no navegador / aprovar com o cliente
  email.txt       ← versão em texto puro
  pagina.html     ← página única, animação em qualquer navegador
index.html        ← cópia de dist/pagina.html (é o que o GitHub Pages mostra)
docs/             ← compatibilidade, fontes, ideias de melhoria
legacy/           ← arquivo original, para referência
```

## Fluxo para enviar

1. Edite o conteúdo em `src/config.json`.
2. Suba os arquivos de `assets/img/` no RD Station (Arquivos) e cole a URL da pasta em `assetsBaseUrl`.
3. `npm run release` — precisa terminar com `✓ Revisão ok`.
4. Copie o conteúdo de `dist/email.html` para o editor HTML do RD Station e use `src/config.json → assunto` como assunto.
5. Dispare um teste e confira no Gmail, Outlook e iPhone (checklist em [docs/compatibilidade.md](docs/compatibilidade.md)).

## Identidade visual

Segue o Design System Unimed Uberlândia:

| Uso | Token | Cor |
|---|---|---|
| Fundo principal (protagonista) | `verde-institucional` | `#00995d` |
| Presente, valor em destaque | `verde-citrico` | `#b1d34b` |
| Fita, selo, painel do valor, título final | `verde-petroleo` | `#004e4c` |
| Só a estrela da árvore | `laranja` | `#f47920` |
| Fundo externo | `areia` | `#ece3d9` |

- Formato **box** (três cantos arredondados e o inferior direito reto) no cartão e no painel do valor.
- Presente em perspectiva desenhado em SVG inline (caixa branca/areia, fita e laço em Verde Cítrico), com tampa que sai voando, abas que se abrem, brilho e confete saindo da caixa.
- O **Pinheiro** da marca faz o papel de árvore de Natal, no lugar dos emojis.
- Tipografia **Unimed Sans** quando a fonte estiver hospedada ([docs/fontes.md](docs/fontes.md)); Arial no restante.
- Movimento curto e suave (`cubic-bezier(.2,.8,.2,1)`), sem elementos pulsando sem parar.

Para mudar uma cor, edite `src/tokens.json`. No CSS, use `$nome-do-token`; o build troca pelo valor, porque clientes de e-mail não entendem variáveis CSS.

## Regras para mexer no código

- **A versão sem animação precisa funcionar sozinha.** Tudo que esconde ou anima vai em `src/animation.css`.
- Nada de JavaScript no e-mail: a interação é um checkbox escondido + `<label>`.
- Toda `<img>` precisa de `alt` (vazio se for decorativa).
- Acima de 102 KB o Gmail corta o e-mail: mantenha as imagens hospedadas.
- `dist/` vai para o repositório. O GitHub Actions confere se ele está atualizado em cada push.

Próximos passos possíveis em [docs/melhorias.md](docs/melhorias.md) · histórico em [CHANGELOG.md](CHANGELOG.md).
