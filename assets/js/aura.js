/* =====================================================================
   AURA · código compartilhado por todas as páginas
   Monta o cabeçalho, o rodapé, a sacola, a janela da peça (com
   "Complete o look"), o cálculo de frete e o conteúdo de cada página.
   Cada página diz quem é em <body data-pagina="...">.
   ===================================================================== */
(() => {
  'use strict';
  const CFG = window.AURA_CONFIG || {};
  const CATS = window.AURA_CATEGORIAS || [];
  const CORES = window.AURA_CORES || {};
  const PRODS = window.AURA_PRODUTOS || [];
  const BRECHO = (window.AURA_BRECHO || []).map(p => ({ ...p, brecho: true }));
  const MEDIDAS = window.AURA_MEDIDAS || [];
  const porId = Object.fromEntries([...PRODS, ...BRECHO].map(p => [p.id, p]));
  const nomeCat = Object.fromEntries(CATS.map(c => [c.id, c.nome]));
  const ordemOriginal = Object.fromEntries(PRODS.map((p, i) => [p.id, i]));
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const PAGINA = document.body.dataset.pagina || '';

  const LINK = {
    inicio: 'index.html', atelie: 'atelie.html', brecho: 'brecho.html', imports: 'imports.html',
    sobre: 'sobre.html', contato: 'contato.html', comprar: 'como-comprar.html', medidas: 'guia-de-medidas.html',
    frete: 'frete-e-prazos.html', trocas: 'trocas-e-devolucoes.html', cuidados: 'cuidados.html',
  };
  const NAV = [['inicio', 'Início'], ['atelie', 'Ateliê'], ['brecho', 'Brechó'], ['imports', 'Imports'], ['sobre', 'Sobre'], ['contato', 'Contato']];
  const LOJA = [['atelie', 'Ateliê'], ['brecho', 'Brechó'], ['imports', 'Imports']];
  const AJUDA = [['comprar', 'Como comprar'], ['medidas', 'Guia de medidas'], ['frete', 'Frete e prazos'], ['trocas', 'Trocas e devoluções'], ['cuidados', 'Cuidados com as peças']];

  // Endereços da versão antiga (tudo numa página só) levam à página nova
  if (PAGINA === 'inicio') {
    const antigos = { '#atelie': 'atelie', '#colecao': 'atelie', '#brecho': 'brecho', '#imports': 'imports', '#como-comprar': 'comprar', '#contato': 'contato' };
    const redirecionar = () => { const d = antigos[location.hash]; if (d) location.replace(LINK[d]); return !!d; };
    if (redirecionar()) return;
    window.addEventListener('hashchange', redirecionar);
  }

  const waLink = texto => `https://wa.me/${String(CFG.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`;
  const waNumero = () => {
    const n = String(CFG.whatsapp || '').replace(/\D/g, '');
    if (!n.startsWith('55') || n.length < 12) return n;
    const local = n.slice(4);
    return `+55 ${n.slice(2, 4)} ${local.slice(0, -4)}-${local.slice(-4)}`;
  };
  const IG = CFG.instagram || {};
  const igUsuario = String(IG.usuario || '').replace(/^@/, '').trim();
  const igLink = igUsuario ? `https://www.instagram.com/${encodeURIComponent(igUsuario)}/` : '';

  const corFundo = nome => {
    const v = CORES[nome];
    if (Array.isArray(v)) return `linear-gradient(135deg, ${v[0]} 0 50%, ${v[1]} 50% 100%)`;
    return v || '#ccc';
  };
  const bolinha = nome => `<span class="bolinha" style="background:${corFundo(nome)}" title="${esc(nome)}"></span>`;

  /* =================================================================
     Estrutura comum: ícones, cabeçalho, rodapé e janelas
     ================================================================= */
  const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-sacola" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12.5H6z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/></g></symbol>
  <symbol id="i-x" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-mais" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="i-menos" viewBox="0 0 24 24"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
  <symbol id="i-esq" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-dir" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-busca" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></g></symbol>
  <symbol id="i-conversa" viewBox="0 0 24 24"><path d="M4 18.5l1.3-3.6A7.8 7.8 0 1 1 8.6 18zM9 10.5h.01M12 10.5h.01M15 10.5h.01" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-insta" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".7" fill="currentColor"/></g></symbol>
  <symbol id="i-diamante" viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-linejoin="round"><path d="M8 14l5-7h14l5 7-12 19z"/><path d="M8 14h24M13 7l3 7 4-7 4 7 3-7M16 14l4 19 4-19"/></g></symbol>
  <symbol id="i-camadas" viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-linejoin="round"><path d="M20 7l14 7-14 7-14-7z"/><path d="M6 20l14 7 14-7M6 26l14 7 14-7"/></g></symbol>
  <symbol id="i-cabide" viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M17 11a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.3-1.5 2.4v1"/><path d="M20 17L5 28.5c-.8.6-.4 1.5.6 1.5h28.8c1 0 1.4-.9.6-1.5z"/></g></symbol>
  <symbol id="i-folha" viewBox="0 0 40 40"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M31 7C17 8 9 15 10 27c0 2 .5 4 1 5 12 1 19-8 20-25z"/><path d="M11 32c5-8 10-14 17-20"/></g></symbol>
</svg>`;

  const marcaHTML = rotulo => `<a class="marca" href="${LINK.inicio}" aria-label="${rotulo}">
      <img class="simbolo" src="assets/marca/aura-simbolo.webp" alt="" width="260" height="200">
      <span class="sep" aria-hidden="true"></span>
      <span class="nome" aria-hidden="true"><img src="assets/marca/aura-nome.webp" alt="" width="728" height="110"><small>CURADORIA &amp; ATELIER</small></span>
    </a>`;
  const navLink = ([k, n]) => `<a href="${LINK[k]}"${k === PAGINA ? ' aria-current="page"' : ''}>${n}</a>`;
  const itemLink = par => `<li>${navLink(par)}</li>`;
  const waAttrs = texto => `href="${esc(waLink(texto))}" target="_blank" rel="noopener"`;
  const MSG_DUVIDA = 'Olá, Dani! Vim pelo site da Aura e gostaria de tirar uma dúvida.';

  const TOPO = `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<div class="previa">Prévia da loja Aura: fotos ilustrativas e preços a definir.</div>
<header class="topo">
  <div class="wrap">
    ${marcaHTML('Aura Curadoria e Atelier, início')}
    <nav aria-label="Principal">${NAV.map(navLink).join('')}</nav>
    <button class="btn-sacola" type="button" id="abrir-sacola" aria-haspopup="dialog">
      <svg aria-hidden="true"><use href="#i-sacola"/></svg>
      <span class="rotulo">Sacola</span>
      <span class="qtd" id="qtd-sacola" data-zero>0</span>
      <span class="sr-only" id="qtd-sacola-sr">itens na sacola</span>
    </button>
    <button class="btn-menu" type="button" id="abrir-menu" aria-haspopup="dialog" aria-label="Abrir menu"><svg aria-hidden="true"><use href="#i-menu"/></svg></button>
  </div>
</header>`;

  const RODAPE = `<footer class="rodape">
  <div class="wrap">
    <div class="rodape-marca">
      ${marcaHTML('Aura Curadoria e Atelier, início')}
      <p class="frase">A essência da sua história em cada peça.</p>
      <a class="btn btn-ouro" ${waAttrs(MSG_DUVIDA)}><svg aria-hidden="true"><use href="#i-conversa"/></svg>Falar com a Dani</a>
    </div>
    <nav class="rodape-col" aria-labelledby="rod-loja"><h2 id="rod-loja">Loja</h2><ul>${LOJA.map(itemLink).join('')}</ul></nav>
    <nav class="rodape-col" aria-labelledby="rod-ajuda"><h2 id="rod-ajuda">Ajuda</h2><ul>${AJUDA.map(itemLink).join('')}</ul></nav>
    <nav class="rodape-col" aria-labelledby="rod-aura"><h2 id="rod-aura">A Aura</h2><ul>
      ${itemLink(['sobre', 'Sobre'])}${itemLink(['contato', 'Contato'])}
      ${igLink ? `<li><a href="${igLink}" target="_blank" rel="noopener">Instagram</a></li>` : ''}
      <li><a ${waAttrs(MSG_DUVIDA)}>WhatsApp</a></li>
    </ul></nav>
    <div class="fim">
      <span>© 2026 Aura Curadoria &amp; Atelier</span>
      <span>Página demonstrativa: fotos ilustrativas, preços, frete e prazos sujeitos a ajuste.</span>
    </div>
  </div>
</footer>`;

  const freteCampoHTML = (id, rotulo) => `
      <div class="rotulo-campo"><label for="${id}">${rotulo}</label><a href="https://buscacepinter.correios.com.br/app/endereco/index.php" target="_blank" rel="noopener">Não sei meu CEP</a></div>
      <div class="frete-linha">
        <input class="entrada" id="${id}" type="text" inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" maxlength="9">
        <button type="button" class="btn-calc">Calcular</button>
      </div>
      <p class="frete-res" aria-live="polite"></p>`;

  const tabelasMedidasHTML = () => MEDIDAS.map(t => `<table class="tabela">
    <caption>${esc(t.titulo)}</caption>
    <thead><tr><th scope="col">Tamanho</th>${t.colunas.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${t.linhas.map(([tam, ...v]) => `<tr><th scope="row">${esc(tam)}</th>${v.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>`).join('');

  const JANELAS = `
<dialog class="peca" id="dlg-peca" aria-labelledby="peca-nome">
  <button class="fechar" type="button" data-fechar aria-label="Fechar"><svg aria-hidden="true"><use href="#i-x"/></svg></button>
  <div class="peca-rolagem">
    <div class="peca-grade">
      <div class="galeria">
        <div class="principal">
          <img id="peca-foto" alt="">
          <button class="seta ant" type="button" id="foto-ant" aria-label="Foto anterior"><svg aria-hidden="true"><use href="#i-esq"/></svg></button>
          <button class="seta prox" type="button" id="foto-prox" aria-label="Próxima foto"><svg aria-hidden="true"><use href="#i-dir"/></svg></button>
        </div>
        <div class="miniaturas" id="peca-miniaturas"></div>
      </div>
      <div class="detalhes">
        <form id="form-peca" novalidate>
          <p class="tipo" id="peca-tipo"></p>
          <h2 id="peca-nome"></h2>
          <p class="valor" id="peca-preco"></p>
          <p class="descricao" id="peca-desc"></p>
          <p class="tecido" id="peca-tecido"></p>
          <div id="peca-ficha" hidden></div>
          <hr>
          <fieldset id="campo-cor">
            <legend>Cor <span class="escolha" id="cor-escolhida"></span></legend>
            <div class="opcoes" id="peca-cores"></div>
            <p class="aviso-cor" id="aviso-cor" hidden></p>
          </fieldset>
          <fieldset id="campo-tam">
            <legend>Tamanho <span class="escolha" id="tam-escolhido"></span><button type="button" class="guia" id="abrir-guia">Guia de medidas</button></legend>
            <div class="opcoes" id="peca-tamanhos"></div>
          </fieldset>
          <p class="erro" id="peca-erro" role="alert" hidden></p>
          <div class="comprar">
            <div class="qtd-ctrl" id="peca-qtd" role="group" aria-label="Quantidade">
              <button type="button" id="qtd-menos" aria-label="Diminuir quantidade"><svg aria-hidden="true"><use href="#i-menos"/></svg></button>
              <output id="qtd-peca" aria-live="polite">1</output>
              <button type="button" id="qtd-mais" aria-label="Aumentar quantidade"><svg aria-hidden="true"><use href="#i-mais"/></svg></button>
            </div>
            <button class="btn btn-petroleo" type="submit" id="peca-adicionar">Adicionar à sacola</button>
          </div>
          <p class="pequeno" id="peca-prazo"></p>
          <p class="pequeno"><span id="ajuda-texto">Precisa de ajuste ou de outra medida?</span> <a id="peca-sob-medida" href="#" target="_blank" rel="noopener">Fale com a Dani sobre esta peça</a>.</p>
        </form>
        <div class="frete-calc" id="frete-peca">${freteCampoHTML('cep-peca', 'Calcular frete')}</div>
        <section class="look" id="peca-look" aria-labelledby="look-titulo" hidden>
          <h3 id="look-titulo">Complete o look</h3>
          <p>Peças que combinam com esta, de preferência nas mesmas cores.</p>
          <div class="look-grade" id="look-grade"></div>
        </section>
      </div>
    </div>
  </div>
</dialog>

<dialog class="sacola" id="dlg-sacola" aria-labelledby="titulo-sacola">
  <div class="sacola-topo">
    <h2 id="titulo-sacola">Sua sacola</h2>
    <button class="fechar" type="button" data-fechar aria-label="Fechar sacola"><svg aria-hidden="true"><use href="#i-x"/></svg></button>
  </div>
  <form class="sacola-form" id="form-sacola" novalidate>
    <div class="sacola-rolagem">
      <div class="sacola-itens" id="sacola-itens"></div>
      <section class="sacola-bloco" id="sacola-sugestoes" aria-labelledby="sug-titulo" hidden>
        <h3 id="sug-titulo">Combina com a sua sacola</h3>
        <div class="look-grade" id="sug-grade"></div>
      </section>
      <div id="sacola-dados">
        <section class="sacola-bloco" aria-labelledby="entrega-titulo">
          <h3 id="entrega-titulo">Entrega</h3>
          <div class="entrega" role="radiogroup" aria-label="Como prefere receber">
            <label><input type="radio" name="entrega" value="envio" checked><span>Receber em casa</span></label>
            <label id="op-retirada"><input type="radio" name="entrega" value="retirada"><span>Retirar no ateliê</span></label>
          </div>
          <div id="campos-envio">
            <div class="frete-calc" id="frete-sacola">${freteCampoHTML('cliente-cep', 'CEP')}</div>
            <label class="campo"><span>Rua</span><input type="text" id="end-rua" autocomplete="address-line1"></label>
            <div class="campos-2">
              <label class="campo"><span>Número</span><input type="text" id="end-numero" inputmode="numeric"></label>
              <label class="campo"><span>Complemento</span><input type="text" id="end-comp" autocomplete="address-line2" placeholder="Opcional"></label>
            </div>
            <div class="campos-2">
              <label class="campo"><span>Bairro</span><input type="text" id="end-bairro"></label>
              <label class="campo"><span>Cidade</span><input type="text" id="end-cidade" autocomplete="address-level2"></label>
            </div>
          </div>
        </section>
        <section class="sacola-bloco" aria-labelledby="dados-titulo">
          <h3 id="dados-titulo">Seus dados</h3>
          <label class="campo"><span>Seu nome</span><input type="text" id="cliente-nome" autocomplete="name" placeholder="Como a Dani pode te chamar"></label>
          <label class="campo"><span>Observações (opcional)</span><textarea id="cliente-obs" rows="2" placeholder="Ex.: data do evento, suas medidas, dúvidas"></textarea></label>
        </section>
      </div>
    </div>
    <div class="sacola-fim" id="sacola-fim">
      <div class="resumo">
        <div><span>Peças</span><span id="sacola-subtotal">R$ 0,00</span></div>
        <div><span>Frete</span><span class="frete-valor" id="sacola-frete">informe o CEP</span></div>
        <div class="total"><span>Total</span><strong id="sacola-total">R$ 0,00</strong></div>
      </div>
      <p class="erro" id="sacola-erro" role="alert" hidden></p>
      <button class="btn btn-ouro btn-whats" type="submit"><svg aria-hidden="true"><use href="#i-conversa"/></svg>Enviar pedido pelo WhatsApp</button>
      <div class="enviado" id="enviado" hidden>Abrimos o WhatsApp com o resumo do seu pedido. Depois de enviar a mensagem, você pode <button type="button" id="esvaziar">esvaziar a sacola</button>.</div>
    </div>
  </form>
</dialog>

<dialog class="guia-dlg" id="dlg-guia" aria-labelledby="titulo-guia">
  <button class="fechar" type="button" data-fechar aria-label="Fechar guia"><svg aria-hidden="true"><use href="#i-x"/></svg></button>
  <h2 id="titulo-guia">Guia de medidas</h2>
  <p>Medidas do corpo, em centímetros. Se ficar entre dois tamanhos, a Dani ajusta a peça para você.</p>
  ${tabelasMedidasHTML()}
  <a class="ver-tudo" href="${LINK.medidas}">Como tirar suas medidas</a>
</dialog>

<dialog class="menu" id="dlg-menu" aria-label="Menu">
  <div class="menu-topo"><span>Menu</span><button class="fechar" type="button" data-fechar aria-label="Fechar menu"><svg aria-hidden="true"><use href="#i-x"/></svg></button></div>
  <div class="menu-rolagem">
    <nav class="menu-principal" aria-label="Principal">${NAV.map(navLink).join('')}</nav>
    <nav class="menu-ajuda" aria-label="Ajuda">${AJUDA.map(navLink).join('')}</nav>
    <div class="menu-fim">
      <a class="btn btn-ouro" ${waAttrs(MSG_DUVIDA)}><svg aria-hidden="true"><use href="#i-conversa"/></svg>Falar com a Dani</a>
    </div>
  </div>
</dialog>`;

  const main = $('main');
  document.body.insertAdjacentHTML('afterbegin', SPRITE);
  main.insertAdjacentHTML('beforebegin', TOPO);
  main.insertAdjacentHTML('afterend', RODAPE + JANELAS);
  if (!main.id) main.id = 'conteudo';

  // Menu lateral das páginas de ajuda
  $$('[data-ajuda-nav]').forEach(el => {
    el.innerHTML = `<h2>Ajuda</h2><ul>${AJUDA.map(itemLink).join('')}</ul>`;
  });

  // Links e textos que vêm da configuração
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-insta]').forEach(a => {
    if (igLink) { a.href = igLink; a.target = '_blank'; a.rel = 'noopener'; if (a.dataset.insta === 'usuario') a.textContent = '@' + igUsuario; }
    else (a.closest('[data-insta-bloco]') || a).hidden = true;
  });
  $$('[data-prazo]').forEach(el => { el.textContent = CFG.prazo || ''; });
  $$('[data-whatsapp-numero]').forEach(el => { el.textContent = waNumero(); });
  $$('[data-total-atelie]').forEach(el => { el.textContent = `${PRODS.length} peças`; });

  /* =================================================================
     Cartões de peça
     ================================================================= */
  function cardHTML(p) {
    const [f1, f2] = p.fotos;
    const extra = p.cores.length > 4 ? `<span class="txt">+${p.cores.length - 4}</span>` : '';
    return `<article class="card">
      <a href="#peca/${p.id}" aria-label="${esc(p.nome)}, ${brl.format(p.preco)}">
        <div class="foto">
          <img src="${f1}" alt="" loading="lazy" decoding="async" width="640" height="800">
          ${f2 ? `<img src="${f2}" alt="" loading="lazy" decoding="async" width="640" height="800">` : ''}
          ${p.selo ? `<span class="selo">${esc(p.selo)}</span>` : ''}
        </div>
        <div class="info">
          <h3>${esc(p.nome)}</h3>
          <span class="preco">${brl.format(p.preco)}</span>
          <div class="cores" aria-hidden="true">${p.cores.slice(0, 4).map(bolinha).join('')}${extra}</div>
        </div>
      </a>
    </article>`;
  }

  const ROTULO_MEDIDA = { busto: 'Busto, de axila a axila', cintura: 'Cintura, de lado a lado', quadril: 'Quadril, de lado a lado', comprimento: 'Comprimento', manga: 'Manga' };
  const rotuloMedida = k => ROTULO_MEDIDA[k] || k.charAt(0).toUpperCase() + k.slice(1);
  const resumoBrecho = p => [p.tamanho && `Tamanho ${p.tamanho}`, p.estado && p.estado.charAt(0).toLowerCase() + p.estado.slice(1)].filter(Boolean).join(', ');

  function cardBrechoHTML(p) {
    const [f1, f2] = p.fotos || [];
    return `<article class="card${p.vendida ? ' vendida' : ''}">
      <a href="#peca/${p.id}" aria-label="${esc(p.nome)}, ${p.vendida ? 'vendida' : brl.format(p.preco)}">
        <div class="foto">
          ${f1 ? `<img src="${f1}" alt="" loading="lazy" decoding="async" width="640" height="800">` : ''}
          ${f2 && !p.vendida ? `<img src="${f2}" alt="" loading="lazy" decoding="async" width="640" height="800">` : ''}
          <span class="selo${p.vendida ? ' selo-vendida' : ''}">${p.vendida ? 'Vendida' : 'Peça única'}</span>
        </div>
        <div class="info">
          <h3>${esc(p.nome)}</h3>
          <span class="preco">${p.vendida ? 'Vendida' : brl.format(p.preco)}</span>
          <p class="detalhe">${esc(resumoBrecho(p))}</p>
        </div>
      </a>
    </article>`;
  }

  const miniCardHTML = p => `<a class="mini-card" href="#peca/${p.id}">
      <div class="foto"><img src="${p.fotos[0]}" alt="" loading="lazy" decoding="async" width="640" height="800"></div>
      <strong>${esc(p.nome)}</strong><span>${brl.format(p.preco)}</span>
    </a>`;

  function fichaHTML(p) {
    const linhas = [];
    if (p.marca) linhas.push(['Marca', p.marca]);
    if (p.tamanho) linhas.push(['Tamanho', `${p.tamanho} (etiqueta)`]);
    if (p.estado) linhas.push(['Estado', p.estado]);
    Object.entries(p.medidas || {}).forEach(([k, v]) => linhas.push([rotuloMedida(k), typeof v === 'number' ? `${v} cm` : v]));
    const dl = `<dl class="ficha">${linhas.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`;
    return dl + (p.medidas ? '<p class="ficha-nota">Medidas da peça deitada, em centímetros.</p>' : '');
  }

  /* =================================================================
     Complete o look: peças de tipos que combinam, com cores em comum.
     Para escolher à mão, coloque na peça (produtos.js):
       combina: ["id-da-peca-1", "id-da-peca-2"]
     ================================================================= */
  const COMBINA = {
    vestidos: ['casacos', 'coletes'], blusas: ['saias', 'calcas', 'shorts'], camisas: ['calcas', 'saias', 'shorts'],
    calcas: ['blusas', 'camisas', 'casacos'], saias: ['blusas', 'camisas', 'coletes'], shorts: ['blusas', 'camisas', 'coletes'],
    casacos: ['vestidos', 'calcas', 'blusas'], coletes: ['calcas', 'saias', 'camisas'], macacoes: ['casacos', 'coletes'],
  };
  const espalhar = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

  function sugestoes(base, n = 3) {
    const pecas = base.filter(p => p && !p.brecho);
    if (!pecas.length) return [];
    const fora = new Set(base.map(p => p.id));
    const lista = [];
    const por = p => { if (p && !p.brecho && !fora.has(p.id) && !lista.includes(p)) lista.push(p); };
    pecas.flatMap(p => p.combina || []).forEach(id => por(porId[id]));
    const cores = new Set(pecas.flatMap(p => p.cores));
    const semente = pecas.map(p => p.id).join('|');
    const pontos = p => p.cores.filter(c => cores.has(c)).length * 2 + (p.selo ? 1 : 0) + espalhar(semente + p.id);
    const cats = [...new Set(pecas.flatMap(p => COMBINA[p.categoria] || []))];
    const filas = cats.map(c => PRODS.filter(p => p.categoria === c && !fora.has(p.id)).sort((a, b) => pontos(b) - pontos(a)));
    for (let i = 0; lista.length < n && filas.some(f => f[i]); i++) filas.forEach(f => { if (lista.length < n) por(f[i]); });
    return lista.slice(0, n);
  }

  /* =================================================================
     Frete: tabela por região (config.js) + endereço pelo ViaCEP
     ================================================================= */
  const FRETE = CFG.frete || {};
  const REGIOES = FRETE.regioes || [];
  const GRATIS = +FRETE.gratisAcima || 0;
  // Faixas oficiais de CEP de cada estado (o estado sai do CEP mesmo sem internet)
  const FAIXAS_CEP = [
    [1000000, 19999999, 'SP'], [20000000, 28999999, 'RJ'], [29000000, 29999999, 'ES'], [30000000, 39999999, 'MG'],
    [40000000, 48999999, 'BA'], [49000000, 49999999, 'SE'], [50000000, 56999999, 'PE'], [57000000, 57999999, 'AL'],
    [58000000, 58999999, 'PB'], [59000000, 59999999, 'RN'], [60000000, 63999999, 'CE'], [64000000, 64999999, 'PI'],
    [65000000, 65999999, 'MA'], [66000000, 68899999, 'PA'], [68900000, 68999999, 'AP'], [69000000, 69299999, 'AM'],
    [69300000, 69399999, 'RR'], [69400000, 69899999, 'AM'], [69900000, 69999999, 'AC'], [70000000, 72799999, 'DF'],
    [72800000, 72999999, 'GO'], [73000000, 73699999, 'DF'], [73700000, 76799999, 'GO'], [76800000, 76999999, 'RO'],
    [77000000, 77999999, 'TO'], [78000000, 78899999, 'MT'], [79000000, 79999999, 'MS'], [80000000, 87999999, 'PR'],
    [88000000, 89999999, 'SC'], [90000000, 99999999, 'RS'],
  ];
  const soDigitos = v => String(v || '').replace(/\D/g, '').slice(0, 8);
  const mascaraCep = d => d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
  const ufDoCep = d => { if (d.length !== 8) return null; const n = +d; const f = FAIXAS_CEP.find(([a, b]) => n >= a && n <= b); return f ? f[2] : null; };
  const regiaoDaUf = uf => REGIOES.find(r => (r.ufs || []).includes(uf));
  const valorFrete = (reg, subtotal) => !reg ? null : (GRATIS > 0 && subtotal >= GRATIS ? 0 : +reg.valor);

  const CHAVE_ENTREGA = 'aura-entrega-v1';
  let entrega = {};
  try { entrega = JSON.parse(localStorage.getItem(CHAVE_ENTREGA) || '{}') || {}; } catch { entrega = {}; }
  const salvarEntrega = () => { try { localStorage.setItem(CHAVE_ENTREGA, JSON.stringify(entrega)); } catch {} };

  const enderecos = {};
  if (entrega.cep && entrega.endereco !== undefined) enderecos[entrega.cep] = entrega.endereco;
  async function buscarEndereco(cep) {
    if (cep in enderecos) return enderecos[cep];
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 6000);
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: ctl.signal });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      return (enderecos[cep] = j.erro ? null : { rua: j.logradouro || '', bairro: j.bairro || '', cidade: j.localidade || '', uf: j.uf || '' });
    } catch {
      return undefined; // sem internet ou serviço fora do ar: o frete sai só pelo estado
    } finally { clearTimeout(t); }
  }

  // Cotação imediata, só pelo estado do CEP (usada também se o ViaCEP não responder)
  function cotarJa(d) {
    const uf = ufDoCep(d);
    if (!uf) return { erro: d.length === 8 ? 'Não reconhecemos este CEP. Confira os números.' : 'Digite os 8 números do CEP.' };
    const endereco = enderecos[d];
    const ufFinal = endereco?.uf || uf;
    return { cep: d, uf: ufFinal, regiao: regiaoDaUf(ufFinal), endereco };
  }
  async function cotar(d) {
    const c = cotarJa(d);
    if (c.erro) return c;
    c.endereco = await buscarEndereco(d);
    if (c.endereco?.uf && c.endereco.uf !== c.uf) { c.uf = c.endereco.uf; c.regiao = regiaoDaUf(c.uf); }
    return c;
  }
  const lugarDe = c => c.endereco?.cidade ? `${c.endereco.cidade}, ${c.uf}` : c.uf;

  function resultadoFreteHTML(c, subtotal) {
    if (c.erro) return { ruim: true, html: esc(c.erro) };
    if (!c.regiao) return { html: `Para ${esc(lugarDe(c))}, o frete é combinado com a Dani pelo WhatsApp.` };
    const v = valorFrete(c.regiao, subtotal);
    let html = `<strong>${v === 0 ? 'Frete grátis' : brl.format(v)}</strong> para ${esc(lugarDe(c))}<small>Entrega em ${esc(c.regiao.prazo)} depois da postagem.</small>`;
    if (c.endereco === null) html += '<small>Não encontramos a rua deste CEP. Confira os números.</small>';
    if (v > 0 && GRATIS > 0) html += `<small>Frete grátis a partir de ${brl.format(GRATIS)} em peças.</small>`;
    return { html };
  }

  function ligarFrete(caixa, { subtotal, aoCotar }) {
    const campo = $('input', caixa), botao = $('.btn-calc', caixa), res = $('.frete-res', caixa);
    let ultima = null;
    const mostrar = c => {
      ultima = c;
      const r = resultadoFreteHTML(c, subtotal());
      res.className = 'frete-res' + (r.ruim ? ' ruim' : '');
      res.innerHTML = r.html;
    };
    const calcular = async () => {
      const d = soDigitos(campo.value);
      if (d.length !== 8) { mostrar({ erro: 'Digite os 8 números do CEP.' }); campo.focus(); return null; }
      const ja = cotarJa(d);
      if (ja.erro) { mostrar(ja); return null; }
      res.className = 'frete-res'; res.textContent = 'Calculando…';
      const c = await cotar(d);
      if (soDigitos(campo.value) !== d) return null; // o CEP mudou enquanto calculava
      entrega.cep = d;
      if (c.endereco !== undefined) entrega.endereco = c.endereco;
      salvarEntrega();
      mostrar(c);
      aoCotar?.(c);
      return c;
    };
    campo.addEventListener('input', () => {
      campo.value = mascaraCep(soDigitos(campo.value));
      if (ultima && soDigitos(campo.value) !== ultima.cep) { ultima = null; res.textContent = ''; aoCotar?.(null); }
    });
    campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); calcular(); } });
    botao.addEventListener('click', calcular);
    const preencher = () => { if (entrega.cep && !campo.value) campo.value = mascaraCep(entrega.cep); };
    return { calcular, preencher, mostrar, campo, res, get ultima() { return ultima; }, atualizar: () => ultima && mostrar(ultima) };
  }

  /* =================================================================
     Sacola
     ================================================================= */
  const CHAVE = 'aura-sacola-v1';
  let sacola = [];
  try {
    sacola = JSON.parse(localStorage.getItem(CHAVE) || '[]')
      .filter(i => porId[i.id] && !porId[i.id].vendida) // peça do brechó vendida sai da sacola
      .map(i => porId[i.id].brecho ? { ...i, qtd: 1 } : i);
  } catch { sacola = []; }
  const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(sacola)); } catch {} };
  const dlgSacola = $('#dlg-sacola');
  const subtotalSacola = () => sacola.reduce((s, i) => s + porId[i.id].preco * i.qtd, 0);
  const modoEntrega = () => $('#form-sacola input[name="entrega"]:checked')?.value || 'envio';
  if (FRETE.retirada === false) $('#op-retirada').hidden = true;

  function adicionar(id, cor, tam, n) {
    const ex = sacola.find(i => i.id === id && i.cor === cor && i.tam === tam);
    if (ex) ex.qtd = Math.min(20, ex.qtd + n); else sacola.push({ id, cor, tam, qtd: n });
    salvar(); renderSacola();
  }

  const freteSacola = ligarFrete($('#frete-sacola'), {
    subtotal: subtotalSacola,
    aoCotar: c => {
      if (c) {
        // CEP diferente do endereço guardado: o endereço antigo não vale mais
        if (entrega.cepEndereco && c.cep !== entrega.cepEndereco) limparEndereco();
        if (c.endereco) { // completa só o que a cliente ainda não preencheu
          if (!$('#end-rua').value) $('#end-rua').value = c.endereco.rua;
          if (!$('#end-bairro').value) $('#end-bairro').value = c.endereco.bairro;
          if (!$('#end-cidade').value) $('#end-cidade').value = `${c.endereco.cidade}/${c.endereco.uf}`;
        }
        entrega.cepEndereco = c.cep;
        guardarEndereco();
      }
      $('#sacola-erro').hidden = true;
      renderResumo();
    },
  });
  const limparEndereco = () => ['#end-rua', '#end-numero', '#end-comp', '#end-bairro', '#end-cidade'].forEach(s => { $(s).value = ''; });
  $('#cliente-cep').addEventListener('input', () => {
    const d = soDigitos($('#cliente-cep').value);
    if (d.length === 8 && entrega.cepEndereco && d !== entrega.cepEndereco) { limparEndereco(); entrega.cepEndereco = d; guardarEndereco(); }
  });
  const CAMPOS_END = { rua: '#end-rua', numero: '#end-numero', comp: '#end-comp', bairro: '#end-bairro', cidade: '#end-cidade', nome: '#cliente-nome' };
  function guardarEndereco() { Object.entries(CAMPOS_END).forEach(([k, s]) => { entrega[k] = $(s).value; }); salvarEntrega(); }
  Object.entries(CAMPOS_END).forEach(([k, s]) => { if (entrega[k]) $(s).value = entrega[k]; $(s).addEventListener('change', guardarEndereco); });

  function freteDaSacola() {
    if (modoEntrega() === 'retirada') return { retirada: true, valor: 0 };
    const c = freteSacola.ultima;
    if (!c || c.erro) return null;
    return { ...c, valor: valorFrete(c.regiao, subtotalSacola()) };
  }

  function renderResumo() {
    const sub = subtotalSacola();
    const f = freteDaSacola();
    $('#sacola-subtotal').textContent = brl.format(sub);
    $('#sacola-frete').textContent = !f ? 'informe o CEP'
      : f.retirada ? 'sem frete (retirada)'
      : f.valor === null ? 'a combinar'
      : f.valor === 0 ? 'grátis' : brl.format(f.valor);
    $('#sacola-total').textContent = brl.format(sub + (f?.valor || 0));
    freteSacola.atualizar();
  }

  function renderSacola() {
    const n = sacola.reduce((s, i) => s + i.qtd, 0);
    const badge = $('#qtd-sacola');
    badge.textContent = n;
    badge.toggleAttribute('data-zero', n === 0);
    $('#qtd-sacola-sr').textContent = n === 1 ? 'item na sacola' : 'itens na sacola';
    $('#sacola-dados').hidden = $('#sacola-fim').hidden = n === 0;
    $('#sacola-itens').innerHTML = n === 0
      ? `<div class="sacola-vazia"><svg aria-hidden="true"><use href="#i-sacola"/></svg><p>Sua sacola está vazia. Escolha um modelo no ateliê para começar.</p><a class="btn btn-petroleo" href="${LINK.atelie}" id="ir-colecao">Ver o ateliê</a></div>`
      : sacola.map((i, k) => {
          const p = porId[i.id];
          return `<div class="item">
            <a class="mini" href="#peca/${p.id}" aria-label="Ver ${esc(p.nome)}"><img src="${p.fotos[0]}" alt=""></a>
            <div>
              <h3>${esc(p.nome)}</h3>
              <p class="var">${p.brecho ? `Brechó, peça única${i.tam ? `, tamanho ${esc(i.tam)}` : ''}` : `${bolinha(i.cor)} ${esc(i.cor)}, tamanho ${esc(i.tam)}`}</p>
              <div class="linha">
                ${p.brecho ? '' : `<div class="qtd-ctrl" role="group" aria-label="Quantidade de ${esc(p.nome)}">
                  <button type="button" data-acao="menos" data-k="${k}" aria-label="Diminuir"><svg aria-hidden="true"><use href="#i-menos"/></svg></button>
                  <output>${i.qtd}</output>
                  <button type="button" data-acao="mais" data-k="${k}" aria-label="Aumentar"><svg aria-hidden="true"><use href="#i-mais"/></svg></button>
                </div>`}
                <button type="button" class="remover" data-acao="remover" data-k="${k}">Remover</button>
              </div>
            </div>
            <span class="subtotal">${brl.format(p.preco * i.qtd)}</span>
          </div>`;
        }).join('');
    const sug = n ? sugestoes([...new Set(sacola.map(i => porId[i.id]))], 3) : [];
    $('#sacola-sugestoes').hidden = !sug.length;
    $('#sug-grade').innerHTML = sug.map(miniCardHTML).join('');
    renderResumo();
  }

  function abrirSacola() {
    $('#enviado').hidden = true;
    $('#sacola-erro').hidden = true;
    freteSacola.preencher();
    if (!dlgSacola.open) dlgSacola.showModal();
    // CEP já usado antes: calcula sozinho
    if (sacola.length && modoEntrega() === 'envio' && !freteSacola.ultima && soDigitos(freteSacola.campo.value).length === 8) freteSacola.calcular();
  }

  $('#abrir-sacola').addEventListener('click', abrirSacola);
  $('#form-sacola').addEventListener('change', e => {
    if (e.target.name !== 'entrega') return;
    $('#campos-envio').hidden = modoEntrega() === 'retirada';
    $('#sacola-erro').hidden = true;
    renderResumo();
  });
  $('#sacola-itens').addEventListener('click', e => {
    if (e.target.id === 'ir-colecao' && PAGINA === 'atelie') { e.preventDefault(); dlgSacola.close(); $('#grade')?.scrollIntoView(); return; }
    if (e.target.closest('a.mini')) { dlgSacola.close(); return; }
    const b = e.target.closest('[data-acao]'); if (!b) return;
    const k = +b.dataset.k, item = sacola[k];
    if (b.dataset.acao === 'mais') item.qtd = Math.min(20, item.qtd + 1);
    if (b.dataset.acao === 'menos') { if (item.qtd > 1) item.qtd--; else sacola.splice(k, 1); }
    if (b.dataset.acao === 'remover') sacola.splice(k, 1);
    salvar(); renderSacola();
    const foco = $(`#sacola-itens [data-acao="${b.dataset.acao}"][data-k="${k}"]`) || $('#ir-colecao') || $('#sacola-itens .remover');
    foco?.focus();
  });
  $('#sug-grade').addEventListener('click', e => { if (e.target.closest('a.mini-card')) dlgSacola.close(); });

  function mensagemPedido(f) {
    const nome = $('#cliente-nome').value.trim();
    const obs = $('#cliente-obs').value.trim();
    const linhas = ['Olá, Dani! Montei minha sacola no site da Aura e gostaria de fazer este pedido:', ''];
    sacola.forEach((i, k) => {
      const p = porId[i.id];
      linhas.push(`${k + 1}. ${p.nome}`);
      linhas.push(p.brecho ? `   Brechó, peça única${i.tam ? ` | Tamanho: ${i.tam}` : ''}` : `   Cor: ${i.cor} | Tamanho: ${i.tam} | Qtd: ${i.qtd}`);
      linhas.push(`   ${brl.format(p.preco * i.qtd)}`);
      linhas.push('');
    });
    const sub = subtotalSacola();
    linhas.push(`Peças: ${brl.format(sub)}`);
    if (f.retirada) {
      linhas.push(`Total: ${brl.format(sub)}`, '', 'Entrega: Retirar no ateliê');
    } else {
      const reg = f.regiao ? ` (${f.regiao.nome}, entrega em ${f.regiao.prazo} depois da postagem)` : ` (${f.uf})`;
      linhas.push(`Frete: ${f.valor === null ? 'a combinar' : f.valor === 0 ? 'grátis' : brl.format(f.valor)}${reg}`);
      linhas.push(`Total: ${brl.format(sub + (f.valor || 0))}${f.valor === null ? ' + frete' : ''}`);
      linhas.push('', 'Entrega: Receber em casa', `CEP: ${mascaraCep(f.cep)}`);
      const rua = $('#end-rua').value.trim(), num = $('#end-numero').value.trim(), comp = $('#end-comp').value.trim();
      const bairro = $('#end-bairro').value.trim(), cidade = $('#end-cidade').value.trim();
      const partes = [rua && (num ? `${rua}, ${num}` : rua), comp, bairro, cidade].filter(Boolean);
      if (partes.length) {
        if (!cidade && f.endereco) partes.push(`${f.endereco.cidade}/${f.uf}`);
        linhas.push(`Endereço: ${partes.join(', ')}`);
      } else if (f.endereco) linhas.push(`Cidade: ${f.endereco.cidade}/${f.uf}`);
    }
    if (nome) linhas.push(`Nome: ${nome}`);
    if (obs) linhas.push(`Observações: ${obs}`);
    linhas.push('', 'Pode me confirmar disponibilidade, prazo e forma de pagamento?');
    return linhas.join('\n');
  }

  $('#form-sacola').addEventListener('submit', e => {
    e.preventDefault();
    if (!sacola.length) return;
    const erro = $('#sacola-erro');
    let f = freteDaSacola();
    if (!f) { // digitou o CEP e não clicou em Calcular: calcula pelo estado, na hora
      const d = soDigitos(freteSacola.campo.value);
      const c = cotarJa(d);
      if (c.erro) {
        erro.textContent = d.length ? c.erro : 'Informe seu CEP para calcular o frete, ou escolha retirar no ateliê.';
        erro.hidden = false;
        freteSacola.campo.focus();
        return;
      }
      freteSacola.mostrar(c);
      entrega.cep = d; salvarEntrega();
      f = { ...c, valor: valorFrete(c.regiao, subtotalSacola()) };
      renderResumo();
      freteSacola.calcular(); // completa a cidade e a rua em seguida
    }
    erro.hidden = true;
    guardarEndereco();
    window.open(waLink(mensagemPedido(f)), '_blank', 'noopener');
    $('#enviado').hidden = false;
  });
  $('#esvaziar').addEventListener('click', () => { sacola = []; salvar(); renderSacola(); $('#ir-colecao')?.focus(); });

  /* =================================================================
     Janela da peça
     ================================================================= */
  const dlgPeca = $('#dlg-peca');
  let atual = null, fotoIdx = 0, qtd = 1;
  const fretePeca = ligarFrete($('#frete-peca'), { subtotal: () => (atual ? atual.preco : 0) + subtotalSacola() });

  function mostrarFoto(i) {
    const p = atual; fotoIdx = (i + p.fotos.length) % p.fotos.length;
    const img = $('#peca-foto');
    img.src = p.fotos[fotoIdx];
    img.alt = `${p.nome}, foto ${fotoIdx + 1} de ${p.fotos.length}`;
    $$('#peca-miniaturas button').forEach((b, j) => b.setAttribute('aria-current', j === fotoIdx));
  }

  function atualizarCor() {
    const cor = $('#form-peca input[name="cor"]:checked')?.value;
    $('#cor-escolhida').textContent = cor || '';
    const aviso = $('#aviso-cor');
    if (cor && cor !== atual.cores[0]) {
      aviso.hidden = false;
      aviso.textContent = `A foto mostra a peça em ${atual.cores[0].toLowerCase()}. Ela será produzida na cor que você escolheu.`;
    } else aviso.hidden = true;
  }

  function abrirPeca(id) {
    const p = porId[id]; if (!p) return;
    atual = p; qtd = 1;
    const b = !!p.brecho;
    $('#peca-tipo').textContent = b ? 'Brechó, peça única' : (nomeCat[p.categoria] || '');
    $('#peca-nome').textContent = p.nome;
    $('#peca-preco').textContent = b && p.vendida ? 'Vendida' : brl.format(p.preco);
    $('#peca-desc').textContent = p.descricao || '';
    const tecido = b ? '' : `Tecido: ${p.tecido}`;
    $('#peca-tecido').textContent = tecido;
    $('#peca-tecido').hidden = !tecido;
    $('#peca-ficha').innerHTML = b ? fichaHTML(p) : '';
    $('#peca-ficha').hidden = !b;
    $('#campo-cor').hidden = $('#campo-tam').hidden = $('#peca-qtd').hidden = b;
    const botao = $('#peca-adicionar');
    botao.disabled = b && !!p.vendida;
    botao.textContent = b && p.vendida ? 'Vendida' : 'Adicionar à sacola';
    $('#peca-prazo').textContent = !b ? (CFG.prazo || '')
      : p.vendida ? 'Esta peça já foi vendida. Fale com a Dani para saber das próximas.'
      : 'Peça única: a Dani confirma a disponibilidade pelo WhatsApp.';
    $('#ajuda-texto').textContent = b ? 'Ficou com alguma dúvida?' : 'Precisa de ajuste ou de outra medida?';
    $('#qtd-peca').textContent = '1';
    $('#peca-erro').hidden = true;
    $('#tam-escolhido').textContent = '';
    $('#peca-miniaturas').innerHTML = p.fotos.length > 1 ? p.fotos.map((f, i) =>
      `<button type="button" data-i="${i}" aria-label="Ver foto ${i + 1}"><img src="${f}" alt=""></button>`).join('') : '';
    $('#foto-ant').hidden = $('#foto-prox').hidden = p.fotos.length < 2;
    $('#peca-cores').innerHTML = b ? '' : p.cores.map((c, i) =>
      `<label class="cor-op" title="${esc(c)}"><input type="radio" name="cor" value="${esc(c)}" ${i === 0 ? 'checked' : ''}><span style="background:${corFundo(c)}"></span><span class="sr-only">${esc(c)}</span></label>`).join('');
    $('#peca-tamanhos').innerHTML = b ? '' : p.tamanhos.map(t =>
      `<label class="tam-op"><input type="radio" name="tam" value="${esc(t)}"><span>${esc(t)}</span></label>`).join('');
    $('#peca-sob-medida').href = waLink(b
      ? `Olá, Dani! Vi a peça ${p.nome} no brechó da Aura e queria tirar uma dúvida.`
      : `Olá, Dani! Vi a peça ${p.nome} no site da Aura e queria conversar sobre ajuste ou medida personalizada.`);
    $('#frete-peca').hidden = b && !!p.vendida;
    fretePeca.preencher();
    if (fretePeca.ultima) fretePeca.atualizar();
    else if (soDigitos(fretePeca.campo.value).length === 8) fretePeca.calcular();
    const look = sugestoes([p], 3);
    $('#peca-look').hidden = !look.length;
    $('#look-grade').innerHTML = look.map(miniCardHTML).join('');
    mostrarFoto(0);
    if (!b) atualizarCor();
    if (!dlgPeca.open) dlgPeca.showModal();
    dlgPeca.querySelector('.peca-rolagem').scrollTop = 0;
    dlgPeca.querySelector('[data-fechar]').focus();
  }

  $('#peca-miniaturas').addEventListener('click', e => { const b = e.target.closest('button'); if (b) mostrarFoto(+b.dataset.i); });
  $('#foto-ant').addEventListener('click', () => mostrarFoto(fotoIdx - 1));
  $('#foto-prox').addEventListener('click', () => mostrarFoto(fotoIdx + 1));
  dlgPeca.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'ArrowLeft') mostrarFoto(fotoIdx - 1);
    if (e.key === 'ArrowRight') mostrarFoto(fotoIdx + 1);
  });
  $('#peca-cores').addEventListener('change', atualizarCor);
  $('#peca-tamanhos').addEventListener('change', e => { $('#tam-escolhido').textContent = e.target.value; $('#peca-erro').hidden = true; });
  $('#qtd-menos').addEventListener('click', () => { qtd = Math.max(1, qtd - 1); $('#qtd-peca').textContent = qtd; });
  $('#qtd-mais').addEventListener('click', () => { qtd = Math.min(20, qtd + 1); $('#qtd-peca').textContent = qtd; });
  $('#abrir-guia').addEventListener('click', () => $('#dlg-guia').showModal());

  $('#form-peca').addEventListener('submit', e => {
    e.preventDefault();
    if (atual.brecho) { // peça única: entra uma vez só na sacola
      if (atual.vendida) return;
      if (!sacola.some(i => i.id === atual.id)) { sacola.push({ id: atual.id, cor: '', tam: atual.tamanho || '', qtd: 1 }); salvar(); renderSacola(); }
      dlgPeca.close();
      abrirSacola();
      return;
    }
    const cor = $('#form-peca input[name="cor"]:checked')?.value;
    const tam = $('#form-peca input[name="tam"]:checked')?.value;
    if (!tam) {
      const erro = $('#peca-erro');
      erro.textContent = 'Escolha um tamanho para adicionar à sacola.';
      erro.hidden = false;
      $('#peca-tamanhos input')?.focus();
      return;
    }
    adicionar(atual.id, cor, tam, qtd);
    dlgPeca.close();
    abrirSacola();
  });

  // #peca/id abre a peça em qualquer página (bom para mandar o link de um modelo)
  function lerEndereco() {
    const m = location.hash.match(/^#peca\/([\w-]+)/);
    if (m && porId[m[1]]) abrirPeca(m[1]);
  }
  window.addEventListener('hashchange', lerEndereco);
  dlgPeca.addEventListener('close', () => {
    if (location.hash.startsWith('#peca/')) history.replaceState(null, '', location.pathname + location.search);
  });

  /* =================================================================
     Janelas: fechar, clique fora, menu
     ================================================================= */
  $$('dialog').forEach(d => {
    $$('[data-fechar]', d).forEach(b => b.addEventListener('click', () => d.close()));
    d.addEventListener('click', e => { // clique fora da janela fecha
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
  });
  $('#abrir-menu').addEventListener('click', () => $('#dlg-menu').showModal());

  /* =================================================================
     Conteúdo de cada página
     ================================================================= */
  const IMPORTS = [
    { nome: 'iPhone', svg: '<rect x="38" y="14" width="44" height="92" rx="9"/><rect x="43" y="19" width="20" height="20" rx="5"/><circle cx="49" cy="25" r="3.4"/><circle cx="49" cy="33.5" r="3.4"/><circle cx="57.5" cy="29.2" r="3.4"/><path d="M84.5 36v10"/>' },
    { nome: 'Apple Watch', svg: '<path d="M45 38l3-25h24l3 25M45 86l3 25h24l3-25"/><rect x="37" y="38" width="46" height="48" rx="12"/><rect x="42" y="43" width="36" height="38" rx="8"/><rect x="83" y="52" width="4" height="10" rx="2"/><path d="M84.5 68v6"/>' },
    { nome: 'AirPods', svg: '<path d="M55.3 48.1V84a4 4 0 0 1-8 0V55.6A12 12 0 1 1 55.3 48.1z"/><path d="M64.7 42.1V78a4 4 0 0 0 8 0V49.6A12 12 0 1 0 64.7 42.1z"/><circle cx="40.5" cy="42.5" r="2.4"/><circle cx="79.5" cy="36.5" r="2.4"/>' },
    { nome: 'iPad', svg: '<rect x="28" y="14" width="64" height="92" rx="8"/><rect x="33.5" y="20.5" width="53" height="79" rx="3"/><circle cx="60" cy="17.3" r=".9"/>' },
    { nome: 'MacBook', svg: '<rect x="24" y="30" width="72" height="46" rx="4"/><rect x="28.5" y="34.5" width="63" height="37" rx="1.5"/><path d="M14 76h92v3a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5z"/><path d="M52 76.5a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3"/>' },
    { nome: 'Acessórios', interesse: 'acessórios (capas, pulseiras e carregadores)', svg: '<rect x="26" y="30" width="36" height="36" rx="7"/><path d="M38 30v-9M50 30v-9"/><path d="M44 66c0 30 46 32 46 0V50"/><rect x="86" y="34" width="8" height="16" rx="2.5"/>' },
  ];
  const importsHTML = lista => lista.map(i => {
    const interesse = i.interesse || i.nome;
    return `<li><a class="imp" data-interesse="${esc(interesse)}" ${waAttrs(`Olá, Dani! Tenho interesse em ${interesse} nos imports da Aura. Pode me avisar quando chegar?`)}>
      <span class="imp-arco" aria-hidden="true"><svg viewBox="0 0 120 120">${i.svg}</svg></span>
      <strong>${esc(i.nome)}</strong><span class="imp-acao">Me avise<span class="resto"> quando chegar</span></span></a></li>`;
  }).join('');
  $$('[data-imports]').forEach(ul => {
    const nomes = (ul.dataset.imports || '').split(',').map(s => s.trim()).filter(Boolean);
    ul.innerHTML = importsHTML(nomes.length ? IMPORTS.filter(i => nomes.includes(i.nome)) : IMPORTS);
  });
  const imOutro = $('#imports-outro');
  if (imOutro) imOutro.href = waLink('Olá, Dani! Vi que a Aura vai ter imports. Estou procurando: ');

  // Brechó: "em breve" enquanto a lista estiver vazia
  function renderBrecho(grade, limite) {
    const tem = BRECHO.length > 0;
    $$('[data-brecho-vazio]').forEach(el => { el.hidden = tem; });
    $$('[data-brecho-cheio]').forEach(el => { el.hidden = !tem; });
    if (!tem || !grade) return;
    const disp = BRECHO.filter(p => !p.vendida);
    const lista = limite ? disp.slice(0, limite) : [...BRECHO].sort((a, b) => (a.vendida ? 1 : 0) - (b.vendida ? 1 : 0));
    grade.innerHTML = lista.map(cardBrechoHTML).join('');
    const cont = $('#contagem-brecho');
    if (cont) cont.textContent = disp.length === 0 ? 'Todas as peças desta leva foram vendidas. Fale com a Dani para saber das próximas.'
      : disp.length === 1 ? '1 peça disponível' : `${disp.length} peças disponíveis`;
  }

  if (PAGINA === 'inicio') {
    const ids = (CFG.destaques?.atelie || []).filter(id => porId[id] && !porId[id].brecho);
    const lista = ids.map(id => porId[id]);
    PRODS.filter(p => p.selo).concat(PRODS).forEach(p => { if (lista.length < 4 && !lista.includes(p)) lista.push(p); });
    $('#home-atelie').innerHTML = lista.slice(0, 4).map(cardHTML).join('');
    renderBrecho($('#home-brecho'), 4);
    const posts = (IG.posts || []).filter(p => p && p.foto).slice(0, 6);
    const grade = $('#insta-grade');
    if (posts.length) {
      grade.innerHTML = posts.map((p, i) => `<li><a href="${esc(p.link || igLink || '#')}" target="_blank" rel="noopener" aria-label="Post ${i + 1} no Instagram da Aura"><img src="${esc(p.foto)}" alt="" loading="lazy" decoding="async"></a></li>`).join('');
    } else { // enquanto não há posts: fotos das peças no lugar
      grade.classList.add('sem-posts');
      const fotos = PRODS.filter((p, i) => i % 7 === 3).slice(0, 6);
      grade.innerHTML = fotos.map(p => `<li><a href="${igLink || `#peca/${p.id}`}"${igLink ? ' target="_blank" rel="noopener"' : ''} aria-label="${igLink ? 'Instagram da Aura' : esc(p.nome)}"><img src="${p.fotos[0]}" alt="" loading="lazy" decoding="async"></a></li>`).join('');
    }
  }

  if (PAGINA === 'brecho') renderBrecho($('#grade-brecho'));

  if (PAGINA === 'atelie') {
    const estado = { cat: 'todas', q: '', ordem: 'destaques' };
    const renderChips = () => {
      const cont = { todas: PRODS.length };
      PRODS.forEach(p => cont[p.categoria] = (cont[p.categoria] || 0) + 1);
      const lista = [{ id: 'todas', nome: 'Todas' }, ...CATS.filter(c => cont[c.id])];
      $('#chips').innerHTML = lista.map(c =>
        `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${estado.cat === c.id}">${esc(c.nome)} <small>${cont[c.id]}</small></button>`).join('');
    };
    const filtrados = () => {
      const q = semAcento(estado.q.trim());
      const lista = PRODS.filter(p =>
        (estado.cat === 'todas' || p.categoria === estado.cat) &&
        (!q || semAcento(`${p.nome} ${p.tecido} ${p.descricao} ${nomeCat[p.categoria] || ''} ${p.cores.join(' ')}`).includes(q)));
      const o = estado.ordem;
      if (o === 'menor') lista.sort((a, b) => a.preco - b.preco);
      else if (o === 'maior') lista.sort((a, b) => b.preco - a.preco);
      else if (o === 'nome') lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      else lista.sort((a, b) => (b.selo ? 1 : 0) - (a.selo ? 1 : 0) || ordemOriginal[a.id] - ordemOriginal[b.id]);
      return lista;
    };
    const renderGrade = () => {
      const lista = filtrados();
      $('#grade').innerHTML = lista.length ? lista.map(cardHTML).join('')
        : `<div class="vazio"><p>Nenhuma peça encontrada para “${esc(estado.q)}”.</p><button class="btn btn-petroleo" type="button" id="limpar-busca">Limpar busca</button></div>`;
      const rotulo = estado.cat === 'todas' ? 'peças' : (nomeCat[estado.cat] || '').toLowerCase();
      $('#contagem').textContent = lista.length === 1 ? '1 peça' : `${lista.length} ${lista.length ? rotulo : 'peças'}`;
    };
    $('#chips').addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      estado.cat = b.dataset.cat;
      $$('.chip').forEach(c => c.setAttribute('aria-pressed', c === b));
      renderGrade();
      const barra = $('.ferramentas').getBoundingClientRect(), topo = $('#contagem').getBoundingClientRect();
      if (topo.top < barra.bottom) window.scrollTo({ top: window.scrollY + topo.top - barra.bottom - 16 });
    });
    let tBusca;
    $('#busca').addEventListener('input', e => { clearTimeout(tBusca); tBusca = setTimeout(() => { estado.q = e.target.value; renderGrade(); }, 120); });
    $('#ordem').addEventListener('change', e => { estado.ordem = e.target.value; renderGrade(); });
    $('#grade').addEventListener('click', e => {
      if (e.target.id === 'limpar-busca') { estado.q = ''; $('#busca').value = ''; renderGrade(); $('#busca').focus(); }
    });
    renderChips();
    renderGrade();
  }

  if (PAGINA === 'medidas') $('#tabelas-medidas').innerHTML = tabelasMedidasHTML();

  if (PAGINA === 'frete') {
    $('#tabela-frete').innerHTML = `<table class="tabela">
      <caption>Valores por região</caption>
      <thead><tr><th scope="col">Região</th><th scope="col">Frete</th><th scope="col">Entrega depois da postagem</th></tr></thead>
      <tbody>${REGIOES.map(r => `<tr><th scope="row">${esc(r.nome)}<br><small style="font-weight:400;color:var(--grafite-suave)">${esc(r.ufs.join(', '))}</small></th><td class="valor">${brl.format(r.valor)}</td><td>${esc(r.prazo)}</td></tr>`).join('')}</tbody>
    </table>`;
    $$('[data-gratis]').forEach(el => {
      el.hidden = !GRATIS;
      el.textContent = GRATIS ? `Frete grátis em pedidos a partir de ${brl.format(GRATIS)} em peças.` : '';
    });
    $$('[data-retirada]').forEach(el => { el.hidden = FRETE.retirada === false; });
    $('#frete-pagina').innerHTML = freteCampoHTML('cep-pagina', 'Seu CEP');
    const calc = ligarFrete($('#frete-pagina'), { subtotal: subtotalSacola });
    calc.preencher();
  }

  if (PAGINA === 'contato') {
    $('#form-contato').addEventListener('submit', e => {
      e.preventDefault();
      const nome = $('#contato-nome').value.trim(), assunto = $('#contato-assunto').value, msg = $('#contato-msg').value.trim();
      const erro = $('#contato-erro');
      if (!msg) { erro.textContent = 'Escreva sua mensagem para a Dani.'; erro.hidden = false; $('#contato-msg').focus(); return; }
      erro.hidden = true;
      const texto = [`Olá, Dani!${nome ? ` Aqui é ${nome}.` : ''}`, `Assunto: ${assunto}`, '', msg].join('\n');
      window.open(waLink(texto), '_blank', 'noopener');
    });
  }

  renderSacola();
  lerEndereco();
})();
