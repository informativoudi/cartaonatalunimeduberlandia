# Compatibilidade

| Cliente | O que a pessoa vê |
|---|---|
| Apple Mail (Mac), iOS Mail | Versão animada: presente fechado → toque → tampa voa, abas abrem e sai confete → cartão aparece. Confete caindo. |
| Gmail (web e app) | Cartão já aberto, sem animação. Imagens só aparecem se estiverem hospedadas (`assetsBaseUrl`). |
| Outlook (desktop e web) | Cartão já aberto. Cantos arredondados, sombra e degradê podem virar retos/chapados; o conteúdo continua legível. |
| Samsung Mail, Yahoo, outros | Em geral, cartão já aberto. |

![Apple Mail, fechado](preview-apple-mail-fechado.png) ![Gmail / Outlook](preview-gmail-outlook.png)

## Como a animação funciona
Não há JavaScript (clientes de e-mail bloqueiam). O truque é um `<input type="checkbox">` escondido: os `<label for="abrir">` (presente e botão) marcam o checkbox e o CSS `.chk:checked ~ …` dispara as animações.

As regras animadas só valem dentro de dois blocos que apenas clientes WebKit aceitam:
- `@media screen and (-webkit-min-device-pixel-ratio:0) and (min-color-index:0)`
- `@supports (-webkit-touch-callout:none)`

Fora deles, o `.stage` fica escondido e o `.card` aparece normal. Por isso **a versão sem animação precisa estar completa sozinha** — teste sempre as duas.

## Antes de enviar
- [ ] `assetsBaseUrl` preenchido e imagens abrindo pela URL.
- [ ] `npm run release` sem erros.
- [ ] E-mail teste do RD Station aberto no Gmail (web + celular), Outlook e iPhone.
- [ ] Nome do lead aparecendo (tag `{{ lead.name }}`), inclusive para contatos sem nome cadastrado — configure o valor padrão da tag no RD Station.
