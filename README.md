Peixes de Aquário — Atividade 1 (HTML Semântico)

Tema: Peixes de Aquário
Site publicado: ([https://vitoraomdev.github.io/site-aquario/](https://vitoraomdev.github.io/site-aquario/))

 O que foi feito na Atividade 1
- Estrutura semântica com `header`, `nav`, `main`, `aside` e `footer`
- 3 `article` com `figure` + `figcaption` (imagens com `alt`, `width` e `height`)
- Tabela com `caption`, `thead`, `tbody` e `th scope`
- Formulário de contato com `label`, `fieldset`/`legend` e tipos corretos
- Uso de `time`, `address`, `strong` e `em`; link "Pular para o conteúdo"
- CSS externo simples e responsivo

Validação W3C
Print do resultado em https://validator.w3.org/nu (zero erros):

![Validação W3C](imagens/validacao-w3c.png)


 Atividade 3 — Catálogo dinâmico em JSON

Página nova: [catalogo.html](catalogo.html) ). Ela carrega o arquivo [dados.json](dados.json) com `fetch` e `async/await` e mostra 12 espécies de peixes de aquário.

 Campos do dados.json

| Campo | Tipo | O que guarda |
|---|---|---|
| `id` | number | número único da espécie |
| `nome` | string | nome popular |
| `nomeCientifico` | string | nome científico |
| `categoria` | string | grupo da espécie (Ciclídeos, Poecilídeos etc.) |
| `tamanhoCm` | number | tamanho adulto, em centímetros |
| `aquarioMinimoL` | number | volume mínimo do aquário, em litros |
| `iniciante` | boolean | `true` se é indicado para quem está começando |
| `emGrupo` | boolean | `true` se vive bem em grupo |
| `agua` | object | `temperaturaMin`, `temperaturaMax`, `phMin` e `phMax` |
| `caracteristicas` | array | lista de textos com características da espécie |

### O que a página faz
- Busca por nome, filtro por categoria (o `select` é gerado a partir dos dados) e ordenação.
- Resumo calculado com `reduce` (volume mínimo médio e maior espécie), que muda junto com o filtro.
- Favoritos salvos com `JSON.stringify` no `localStorage` e restaurados ao abrir a página.
- Mensagem de erro amigável se o JSON não carregar e mensagem quando o filtro não acha nada.
- Contador com `aria-live`, e os cartões são criados com `<template>` e `textContent` (sem `innerHTML`).
