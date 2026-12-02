/* =====================================================================
   AURA · Configurações da loja
   Tudo o que a Dani ajusta com frequência fica aqui: WhatsApp, prazos,
   frete, Instagram, destaques da página inicial e tabela de medidas.
   Ao salvar, é só recarregar a página.
   ===================================================================== */

window.AURA_CONFIG = {
  // Número do WhatsApp da Dani: só dígitos, com 55 + DDD.
  whatsapp: "5542999973967",

  // Texto do prazo exibido na página de cada peça do ateliê
  prazo: "Feita sob encomenda no ateliê: de 10 a 15 dias úteis.",

  // ---------------------------------------------------------------
  // Instagram
  // usuario: o @ da Aura, sem a arroba. Ex.: "aura.atelier"
  // posts: as 6 primeiras fotos do feed. Salve as imagens em
  //   assets/instagram/ (quadradas, 1080x1080) e coloque o link do post.
  //   Enquanto a lista estiver vazia, a página inicial mostra fotos das
  //   peças no lugar.
  // ---------------------------------------------------------------
  instagram: {
    usuario: "",
    posts: [
      // { foto: "assets/instagram/post-1.jpg", link: "https://www.instagram.com/p/XXXXXXXX/" },
    ],
  },

  // ---------------------------------------------------------------
  // Frete
  // A cliente digita o CEP; o site descobre o estado e mostra o valor
  // e o prazo da região. O valor vai junto no pedido pelo WhatsApp.
  // ATENÇÃO: os valores abaixo são EXEMPLOS. A Dani precisa trocar
  // pelos valores reais (Correios, Melhor Envio ou transportadora).
  // prazo: tempo de entrega depois que a peça é postada.
  // ---------------------------------------------------------------
  frete: {
    regioes: [
      { nome: "Paraná",                ufs: ["PR"],                                     valor: 22, prazo: "2 a 5 dias úteis" },
      { nome: "Santa Catarina e Rio Grande do Sul", ufs: ["SC", "RS"],                  valor: 28, prazo: "3 a 7 dias úteis" },
      { nome: "Sudeste",               ufs: ["SP", "RJ", "MG", "ES"],                   valor: 32, prazo: "4 a 8 dias úteis" },
      { nome: "Centro-Oeste",          ufs: ["DF", "GO", "MT", "MS"],                   valor: 38, prazo: "5 a 10 dias úteis" },
      { nome: "Nordeste",              ufs: ["BA", "SE", "AL", "PE", "PB", "RN", "CE", "PI", "MA"], valor: 46, prazo: "7 a 12 dias úteis" },
      { nome: "Norte",                 ufs: ["PA", "AP", "AM", "RR", "AC", "RO", "TO"], valor: 52, prazo: "8 a 15 dias úteis" },
    ],
    // Frete grátis a partir deste valor em peças (ex.: 499). Use 0 para não oferecer.
    gratisAcima: 0,
    // Mostra a opção "Retirar no ateliê" na sacola
    retirada: true,
  },

  // ---------------------------------------------------------------
  // Destaques da página inicial (ids das peças, na ordem).
  // Deixe a lista vazia para usar as peças com selo "Edição limitada".
  // ---------------------------------------------------------------
  destaques: {
    atelie: [],
  },
};

/* ---------------------------------------------------------------------
   Tabela de medidas do corpo, em centímetros.
   Aparece no guia de medidas (página e janela da peça).
   --------------------------------------------------------------------- */
window.AURA_MEDIDAS = [
  {
    titulo: "Blusas, camisas, vestidos, casacos, coletes e macacões",
    colunas: ["Busto", "Cintura", "Quadril"],
    linhas: [
      ["PP", "80–84", "62–66", "88–92"],
      ["P", "84–88", "66–70", "92–96"],
      ["M", "88–94", "70–76", "96–102"],
      ["G", "94–100", "76–82", "102–108"],
      ["GG", "100–106", "82–88", "108–114"],
    ],
  },
  {
    titulo: "Calças, saias e shorts",
    colunas: ["Cintura", "Quadril"],
    linhas: [
      ["36", "64", "92"],
      ["38", "68", "96"],
      ["40", "72", "100"],
      ["42", "76", "104"],
      ["44", "80", "108"],
      ["46", "84", "112"],
    ],
  },
];
