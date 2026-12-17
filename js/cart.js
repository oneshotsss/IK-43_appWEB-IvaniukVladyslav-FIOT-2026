// =====================================================================
// ЛР №7, ЗАВДАННЯ №1, пункт 1. КОШИК + ПАГІНАЦІЯ
// Меню страв для передзамовлення виводиться посторінково (6 страв),
// обрані страви додаються в кошик. Кошик теж має пагінацію (4 позиції)
// і зберігається в localStorage, тому не зникає після перезавантаження.
// =====================================================================

const DISHES_PER_PAGE = 6;
const CART_PER_PAGE = 4;
const CART_KEY = 'tabletime-cart';

// Каталог страв ресторанів-партнерів
const dishes = [
  { id: 1, title: 'Борщ з пампушками', restaurant: 'Old Oak', emoji: '🍲', price: 165 },
  { id: 2, title: 'Вареники з вишнею', restaurant: 'Old Oak', emoji: '🥟', price: 140 },
  { id: 3, title: 'Деруни зі сметаною', restaurant: 'Old Oak', emoji: '🥔', price: 125 },
  { id: 4, title: 'Узвар', restaurant: 'Old Oak', emoji: '🍹', price: 60 },
  { id: 5, title: 'Паста карбонара', restaurant: 'Pasta Bella', emoji: '🍝', price: 245 },
  { id: 6, title: 'Піца «Маргарита»', restaurant: 'Pasta Bella', emoji: '🍕', price: 220 },
  { id: 7, title: 'Лазанья', restaurant: 'Pasta Bella', emoji: '🧀', price: 260 },
  { id: 8, title: 'Тірамісу', restaurant: 'Pasta Bella', emoji: '🍰', price: 150 },
  { id: 9, title: 'Філадельфія рол', restaurant: 'Sushi Wave', emoji: '🍣', price: 310 },
  { id: 10, title: 'Рамен з куркою', restaurant: 'Sushi Wave', emoji: '🍜', price: 235 },
  { id: 11, title: 'Місо-суп', restaurant: 'Sushi Wave', emoji: '🥣', price: 95 },
  { id: 12, title: 'Моті', restaurant: 'Sushi Wave', emoji: '🍡', price: 110 },
  { id: 13, title: 'Хачапурі по-аджарськи', restaurant: 'Mtsvane', emoji: '🫓', price: 210 },
  { id: 14, title: 'Хінкалі (5 шт.)', restaurant: 'Mtsvane', emoji: '🥟', price: 175 },
  { id: 15, title: 'Шашлик з телятини', restaurant: 'Mtsvane', emoji: '🍢', price: 320 },
  { id: 16, title: 'Чурчхела', restaurant: 'Mtsvane', emoji: '🍬', price: 70 },
];

// ---------- стан ----------
let cart = loadCart(); // [{ id, qty }]
let menuPage = 1;
let cartPage = 1;

// ---------- елементи ----------
const dishesList = document.getElementById('dishes');
const dishesPagination = document.getElementById('dishes-pagination');
const cartEl = document.getElementById('cart');
const cartList = document.getElementById('cart-list');
const cartPagination = document.getElementById('cart-pagination');
const cartEmpty = document.getElementById('cart-empty');
const cartTotal = document.getElementById('cart-total');
const cartCount = document.getElementById('cart-count');
const cartStatus = document.getElementById('cart-status');

// ---------- localStorage ----------
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// ---------- пагінація (спільна для меню і кошика) ----------
// повертає елементи потрібної сторінки
function paginate(items, page, perPage) {
  const start = (page - 1) * perPage;
  return items.slice(start, start + perPage);
}

// малює кнопки «‹ 1 2 3 ›» у контейнері
function renderPagination(container, totalItems, perPage, currentPage) {
  const totalPages = Math.ceil(totalItems / perPage);
  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let buttons = `<button class="page-btn" data-page="${currentPage - 1}"
    ${currentPage === 1 ? 'disabled' : ''} aria-label="Попередня">‹</button>`;

  for (let i = 1; i <= totalPages; i += 1) {
    buttons += `<button class="page-btn ${i === currentPage ? 'is-active' : ''}"
      data-page="${i}">${i}</button>`;
  }

  buttons += `<button class="page-btn" data-page="${currentPage + 1}"
    ${currentPage === totalPages ? 'disabled' : ''} aria-label="Наступна">›</button>`;

  container.innerHTML = buttons;
}

// ---------- меню ----------
function renderMenu() {
  const inCart = new Set(cart.map((item) => item.id));

  dishesList.innerHTML = paginate(dishes, menuPage, DISHES_PER_PAGE)
    .map(
      (dish) => `
      <li class="dish" data-id="${dish.id}">
        <span class="dish__emoji">${dish.emoji}</span>
        <div class="dish__info">
          <h3 class="dish__title">${dish.title}</h3>
          <p class="dish__rest">${dish.restaurant}</p>
        </div>
        <span class="dish__price">${dish.price} грн</span>
        <button type="button" class="dish__btn ${inCart.has(dish.id) ? 'is-added' : ''}" data-action="add">
          ${inCart.has(dish.id) ? '✓ У кошику' : 'До кошика'}
        </button>
      </li>`
    )
    .join('');

  renderPagination(dishesPagination, dishes.length, DISHES_PER_PAGE, menuPage);
}

// ---------- кошик ----------
function addToCart(id) {
  const item = cart.find((entry) => entry.id === id);
  if (item) {
    item.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  saveCart();
  renderAll();
}

function changeQty(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart();
  renderAll();
}

function removeFromCart(id) {
  cart = cart.filter((entry) => entry.id !== id);
  saveCart();
  renderAll();
}

function getTotal() {
  return cart.reduce((sum, { id, qty }) => sum + dishes.find((d) => d.id === id).price * qty, 0);
}

function renderCart() {
  // якщо після видалення поточна сторінка стала порожньою — повертаємось назад
  const totalPages = Math.max(1, Math.ceil(cart.length / CART_PER_PAGE));
  if (cartPage > totalPages) cartPage = totalPages;

  cartList.innerHTML = paginate(cart, cartPage, CART_PER_PAGE)
    .map(({ id, qty }) => {
      const dish = dishes.find((d) => d.id === id);
      return `
        <li class="cart-item" data-id="${id}">
          <span class="cart-item__emoji">${dish.emoji}</span>
          <div class="cart-item__info">
            <p class="cart-item__title">${dish.title}</p>
            <p class="cart-item__price">${dish.price} грн × ${qty} = <b>${dish.price * qty} грн</b></p>
          </div>
          <div class="cart-item__qty">
            <button type="button" data-action="dec" aria-label="Менше">−</button>
            <span>${qty}</span>
            <button type="button" data-action="inc" aria-label="Більше">+</button>
          </div>
          <button type="button" class="cart-item__remove" data-action="remove" aria-label="Видалити">🗑</button>
        </li>`;
    })
    .join('');

  renderPagination(cartPagination, cart.length, CART_PER_PAGE, cartPage);

  cartEmpty.hidden = cart.length > 0;
  cartTotal.textContent = `${getTotal()} грн`;
  cartCount.textContent = cart.reduce((sum, { qty }) => sum + qty, 0);
}

function renderAll() {
  renderMenu();
  renderCart();
}

// ---------- відкриття / закриття кошика ----------
function openCart() {
  cartStatus.textContent = '';
  cartEl.classList.add('is-open');
  cartEl.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}

function closeCart() {
  cartEl.classList.remove('is-open');
  cartEl.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
}

// ---------- обробники (делегування) ----------
// «До кошика» — один слухач на весь список страв
dishesList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action="add"]');
  if (!btn) return;
  addToCart(Number(btn.closest('.dish').dataset.id));
});

// кнопки сторінок меню
dishesPagination.addEventListener('click', (event) => {
  const btn = event.target.closest('.page-btn');
  if (!btn || btn.disabled) return;
  menuPage = Number(btn.dataset.page);
  renderMenu();
  document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
});

// −, +, видалити — один слухач на список кошика
cartList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const id = Number(btn.closest('.cart-item').dataset.id);
  const { action } = btn.dataset;

  if (action === 'inc') changeQty(id, 1);
  if (action === 'dec') changeQty(id, -1);
  if (action === 'remove') removeFromCart(id);
});

// кнопки сторінок кошика
cartPagination.addEventListener('click', (event) => {
  const btn = event.target.closest('.page-btn');
  if (!btn || btn.disabled) return;
  cartPage = Number(btn.dataset.page);
  renderCart();
});

document.getElementById('open-cart').addEventListener('click', openCart);

cartEl.addEventListener('click', (event) => {
  if (event.target === cartEl || event.target.closest('[data-cart-close]')) closeCart();
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Escape' && cartEl.classList.contains('is-open')) closeCart();
});

document.getElementById('cart-clear').addEventListener('click', () => {
  cart = [];
  saveCart();
  renderAll();
});

document.getElementById('cart-order').addEventListener('click', () => {
  if (cart.length === 0) {
    cartStatus.textContent = 'Спочатку додайте страви до кошика';
    cartStatus.className = 'cart__status cart__status--error';
    return;
  }
  const total = getTotal();
  cart = [];
  saveCart();
  renderAll();
  cartStatus.textContent = `Передзамовлення на ${total} грн прийнято! Страви будуть готові до вашого приходу.`;
  cartStatus.className = 'cart__status cart__status--ok';
});

renderAll();
