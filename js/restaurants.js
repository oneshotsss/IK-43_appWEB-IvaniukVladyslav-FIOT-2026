// =====================================================================
// ЛР №6, пункт 3. ДЕЛЕГУВАННЯ ПОДІЙ
// При виборі елемента в колекції (картки ресторанів) відкривається
// модальне вікно з описом цього елемента.
// Обробник click вішається ОДИН раз на батьківський контейнер .cards,
// а не на кожну картку окремо — це і є делегування.
// =====================================================================

// Дані про ресторани: ключ = data-id картки
const restaurants = {
  'old-oak': {
    title: 'Old Oak',
    emoji: '🥟',
    theme: 'ua',
    cuisine: 'Українська кухня',
    address: 'вул. Хрещатик, 15',
    description:
      "Ресторан у стилі старовинної хати: дерев'яні столи, вишиті рушники та жива бандура у вихідні. " +
      'Готують за бабусиними рецептами з фермерських продуктів.',
    hours: 'щодня 10:00–23:00',
    check: '450 грн',
    rating: 4.8,
    tables: 6,
    menu: ['Борщ з пампушками', 'Вареники з вишнею', 'Деруни зі сметаною', 'Узвар'],
  },
  'pasta-bella': {
    title: 'Pasta Bella',
    emoji: '🍝',
    theme: 'it',
    cuisine: 'Італійська кухня',
    address: 'вул. Саксаганського, 40',
    description:
      "Сімейна траторія, де пасту роблять вручну щоранку, а піцу випікають у дров'яній печі. " +
      'Є дитяче меню і літній дворик.',
    hours: 'щодня 11:00–23:00',
    check: '550 грн',
    rating: 4.6,
    tables: 3,
    menu: ['Карбонара', 'Піца «Маргарита»', 'Лазанья', 'Тірамісу'],
  },
  'sushi-wave': {
    title: 'Sushi Wave',
    emoji: '🍣',
    theme: 'jp',
    cuisine: 'Японська кухня',
    address: 'просп. Берестейський, 37',
    description:
      'Відкрита кухня, де видно роботу сушиста, та тераса з видом на проспект. ' +
      'Рибу привозять охолодженою двічі на тиждень.',
    hours: 'пн–нд 12:00–00:00',
    check: '600 грн',
    rating: 4.7,
    tables: 9,
    menu: ['Філадельфія рол', 'Рамен з куркою', 'Місо-суп', 'Моті'],
  },
  mtsvane: {
    title: 'Mtsvane',
    emoji: '🫓',
    theme: 'ge',
    cuisine: 'Грузинська кухня',
    address: 'вул. Велика Васильківська, 72',
    description:
      'Затишний грузинський духан: хачапурі з печі-тоне, соковиті хінкалі та живий спів по пʼятницях. ' +
      'Великий вибір грузинських вин.',
    hours: 'щодня 12:00–23:00',
    check: '500 грн',
    rating: 4.9,
    tables: 1,
    menu: ['Хачапурі по-аджарськи', 'Хінкалі', 'Шашлик з телятини', 'Чурчхела'],
  },
};

const cardsList = document.querySelector('.cards');
const restModal = document.getElementById('rest-modal');

// Заповнення модального вікна даними обраного ресторану
function fillModal(r) {
  const img = document.getElementById('rest-img');
  img.textContent = r.emoji;
  img.className = `modal__img card__img--${r.theme}`;

  document.getElementById('rest-title').textContent = r.title;
  document.getElementById('rest-meta').textContent = `${r.cuisine} · ${r.address}`;
  document.getElementById('rest-desc').textContent = r.description;

  document.getElementById('rest-info').innerHTML = `
    <li>🕒 <b>Години роботи:</b> ${r.hours}</li>
    <li>💳 <b>Середній чек:</b> ${r.check}</li>
    <li>⭐ <b>Рейтинг:</b> ${r.rating} / 5</li>
    <li>🪑 <b>Вільних столиків сьогодні:</b> ${r.tables}</li>`;

  document.getElementById('rest-menu').innerHTML = r.menu.map((dish) => `<li>${dish}</li>`).join('');
}

function openRestModal(id) {
  const r = restaurants[id];
  if (!r) return;
  fillModal(r);
  restModal.classList.add('is-open');
  restModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
  window.addEventListener('keydown', onEscPress);
}

function closeRestModal() {
  restModal.classList.remove('is-open');
  restModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('no-scroll');
  window.removeEventListener('keydown', onEscPress);
}

function onEscPress(event) {
  if (event.code === 'Escape') closeRestModal();
}

// ДЕЛЕГУВАННЯ: один слухач на весь список карток.
// event.target — елемент, по якому клікнули (заголовок, текст, емодзі…),
// closest('.card') піднімається до самої картки.
cardsList.addEventListener('click', (event) => {
  const card = event.target.closest('.card');
  if (!card) return; // клік у проміжку між картками — нічого не робимо
  openRestModal(card.dataset.id);
});

// відкриття з клавіатури (Enter на картці у фокусі)
cardsList.addEventListener('keydown', (event) => {
  const card = event.target.closest('.card');
  if (card && event.key === 'Enter') openRestModal(card.dataset.id);
});

// Закриття: хрестик / кнопка (data-close) або клік по затемненому фону
restModal.addEventListener('click', (event) => {
  if (event.target === restModal || event.target.closest('[data-close]')) closeRestModal();
});
