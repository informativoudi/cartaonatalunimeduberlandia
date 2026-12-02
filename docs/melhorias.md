# Ideias de melhorias

Lista aberta para próximas versões. Marque o que entrar e registre no CHANGELOG.

## Conteúdo
- [ ] Valor e data vindos de campo personalizado do RD Station (ex.: `{{ lead.custom_fields.valor_presente }}`), para públicos com valores diferentes.
- [ ] Botão "Como usar meu Cartão UP" com link para uma página de ajuda.
- [ ] Texto alternativo para contatos sem nome ("Olá!") usando o valor padrão da tag.

## Visual
- [ ] Versão em modo escuro (`prefers-color-scheme: dark`) para Apple Mail.
- [ ] Imagem estática (PNG/GIF) do presente fechado para Outlook, no lugar do bloco escondido.
- [ ] Variação de tema reaproveitável (Dia das Mães, aniversário de cooperado) trocando só `config.json` e `tokens.json`.

## Técnica
- [ ] Converter o layout de `<div>` para tabelas aninhadas, para o Outlook desktop respeitar larguras e espaçamentos.
- [ ] Testes de renderização (Litmus / Email on Acid) no fluxo de PR.
- [ ] Publicar o `preview.html` no GitHub Pages para aprovação com o cliente por link.
