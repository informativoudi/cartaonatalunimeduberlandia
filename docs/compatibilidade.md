# Compatibilidade

## E-mail
| Cliente | O que a pessoa vê |
|---|---|
| Gmail (web e app), Apple Mail, iPhone, Outlook.com / Outlook novo, Yahoo | GIF animado (presente abre e sai o "?") + botão |
| Outlook clássico para Windows (2016–2021) | Primeiro quadro do GIF (presente fechado) + botão arredondado (VML) |
| Modo escuro | O GIF não muda de cor; os textos e o fundo têm regras para manter as cores da marca (Apple Mail e Outlook). O Gmail no celular pode escurecer o fundo verde. |

O GIF toca uma vez e termina parado no "?".

## Página
Funciona em qualquer navegador atual (Chrome, Safari, Edge, Firefox, celulares). Quem ativou "reduzir movimento" no sistema vê o presente parado.

## Antes de enviar
- [ ] `npm run release` sem erros.
- [ ] `email.html` e `index.html` publicados no GitHub Pages.
- [ ] Teste do RD aberto no Gmail (web e celular), Outlook e iPhone.
- [ ] O botão abre a página com o nome do lead. Para quem não tem nome cadastrado, a página mostra "Olá!".
