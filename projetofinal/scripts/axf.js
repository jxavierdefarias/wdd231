// AXFstore - JS em Módulo ES
let produtos = [];
let carrinho = [];
try {
  const salvo = JSON.parse(localStorage.getItem('axf-carrinho'));
  if (Array.isArray(salvo)) carrinho = salvo;
} catch (e) {
  carrinho = [];
}
const listaEl = document.querySelector('#lista-produtos');
const totalEl = document.querySelector('#totalProdutos');
const cartEl = document.querySelector('#cartCount strong');

function formatarPreco(valor) {
  const num = Number(valor);
  if (Number.isNaN(num)) return '0,00';
  return num.toFixed(2).replace('.', ',');
}

function atualizarCarrinho() {
  if (cartEl) cartEl.textContent = carrinho.length;
  try {
    localStorage.setItem('axf-carrinho', JSON.stringify(carrinho));
  } catch (e) {
    console.warn('Não foi possível salvar o carrinho', e);
  }
}

function renderizar(lista) {
  if (!listaEl) return;
  listaEl.innerHTML = lista.map(p => `
    <article class="card">
      <img src="${p.imagem}" alt="${p.nome}" loading="lazy" width="300" height="200">
      <h3>${p.nome}</h3>
      <p><strong>R$ ${formatarPreco(p.preco)}</strong></p>
      <p>Categoria: ${p.categoria}</p>
      <p>Material: ${p.material}</p>
      <button type="button" class="ver-detalhes" data-id="${p.id}">Ver Detalhes</button>
      <button type="button" class="add-carrinho" data-id="${p.id}">Adicionar</button>
    </article>
  `).join('');

  if (totalEl) totalEl.textContent = `${lista.length} produtos encontrados`;

  document.querySelectorAll('.ver-detalhes').forEach(btn => {
    btn.addEventListener('click', () => abrirModal(Number(btn.dataset.id)));
  });
  document.querySelectorAll('.add-carrinho').forEach(btn => {
    btn.addEventListener('click', () => {
      const prod = produtos.find(x => x.id === Number(btn.dataset.id));
      if (!prod) return;
      carrinho.push(prod);
      atualizarCarrinho();
      btn.textContent = 'Adicionado ✓';
      setTimeout(() => { btn.textContent = 'Adicionar'; }, 1200);
    });
  });
}

function abrirModal(id) {
  const p = produtos.find(x => x.id === id);
  const modal = document.querySelector('#modal-produto');
  const conteudo = document.querySelector('#modal-conteudo');
  if (!p || !modal || !conteudo) return;
  conteudo.innerHTML = `
    <h3>${p.nome}</h3>
    <img src="${p.imagem}" alt="${p.nome}" width="300" height="200">
    <p><strong>Preço:</strong> R$ ${formatarPreco(p.preco)}</p>
    <p><strong>Categoria:</strong> ${p.categoria}</p>
    <p><strong>Material:</strong> ${p.material}</p>
    <p>${p.descricao}</p>
    <p><a href="contato.html">Pedir orçamento em atacado</a></p>
  `;
  modal.showModal();
}

async function carregarProdutos() {
  if (!listaEl) return;
  try {
    const res = await fetch('dados/produtos.json');
    if (!res.ok) throw new Error('Erro ao carregar produtos');
    produtos = await res.json();
    renderizar(produtos);
  } catch (erro) {
    if (totalEl) totalEl.textContent = 'Não foi possível carregar os produtos. Tente novamente.';
    console.error(erro);
  }
}

// Menu hambúrguer
const menuButton = document.querySelector('#menuButton');
const menuItems = document.querySelector('#menuItems');
if (menuButton && menuItems) {
  menuButton.addEventListener('click', () => {
    const aberto = menuItems.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(aberto));
    menuButton.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  });
}

// Filtros - filter
document.querySelectorAll('.filtro').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filtro').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.dataset.filtro;
    const filtrados = !cat || cat.toLowerCase() === 'todos' ? produtos : produtos.filter(p => p.categoria === cat);
    renderizar(filtrados);
  });
});

// Fechar modal - pega o botão DENTRO do modal certo
const modalEl = document.querySelector('#modal-produto');
const closeBtn = document.querySelector('#modal-produto .close-modal');
if (closeBtn && modalEl) {
  closeBtn.addEventListener('click', () => modalEl.close());
}
// Fecha o modal clicando fora dele
if (modalEl) {
  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) modalEl.close();
  });
}

// Rodapé
const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
const lastEl = document.querySelector('#lastModified');
if (lastEl) lastEl.textContent = document.lastModified;

atualizarCarrinho();
carregarProdutos();