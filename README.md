# Aura · Curadoria & Atelier — loja (prévia)

Site da Aura com várias páginas: catálogo do ateliê com cor e tamanho, brechó de peças únicas, imports, sacola com cálculo de frete pelo CEP e envio do pedido pelo WhatsApp da Dani.

- Site: https://marcospdosantos-cmyk.github.io/aura-loja/
- Páginas: `index.html` (início), `atelie.html`, `brecho.html`, `imports.html`, `sobre.html`, `contato.html` e as de ajuda do rodapé (`como-comprar.html`, `guia-de-medidas.html`, `frete-e-prazos.html`, `trocas-e-devolucoes.html`, `cuidados.html`).

## O que editar

- `config.js`: WhatsApp, prazo de produção, Instagram (usuário e as 6 fotos do feed), tabela de frete por região, frete grátis, retirada no ateliê, destaques da página inicial e tabela de medidas.
- `produtos.js`: peças do ateliê (preço, nome, cores, tamanhos, fotos). Para escolher à mão o "Complete o look" de uma peça, acrescente `combina: ["id-de-outra-peca", ...]`.
- `brecho.js`: peças únicas (tem um modelo comentado no arquivo). Lista vazia mostra "Em breve"; ao vender, troque `vendida` para `true`.
- Fotos do Instagram: salve em `assets/instagram/` e liste em `config.js`.

## Como funciona

- Cabeçalho, rodapé, sacola e janela da peça são montados por `assets/js/aura.js`; os estilos ficam em `assets/css/aura.css`.
- Frete: a cliente digita o CEP, o site descobre o estado pela faixa do CEP, busca a rua e a cidade no ViaCEP e aplica o valor da região definido em `config.js`. O frete e o endereço vão na mensagem do pedido.
- Links antigos (`index.html#atelie`, `#brecho`, `#imports`, `#contato`, `#como-comprar`) levam às páginas novas; `#peca/id-da-peca` abre a peça em qualquer página.
- Fotos, preços e valores de frete são ilustrativos e serão substituídos pelos definitivos.
