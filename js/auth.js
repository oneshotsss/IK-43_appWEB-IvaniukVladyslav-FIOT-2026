// =====================================================================
// ЛР №4, ЗАВДАННЯ 10
// У власному вебзастосунку створити вікно авторизації з перевіркою
// на валідність введених даних.
// =====================================================================
const authModal = document.getElementById('auth');
const authForm = document.getElementById('auth-form');
const openAuthBtn = document.getElementById('open-auth');
const userBox = document.getElementById('user-box');

// правила валідації для кожного поля
const rules = {
  login: [
    { test: (v) => v.trim() !== '', message: "Введіть e-mail або телефон" },
    {
      test: (v) => /^[\w.+-]+@[\w-]+\.[a-z]{2,}$/i.test(v.trim()) || /^\+380\d{9}$/.test(v.trim()),
      message: 'Формат: name@example.com або +380XXXXXXXXX',
    },
  ],
  password: [
    { test: (v) => v !== '', message: 'Введіть пароль' },
    { test: (v) => v.length >= 8, message: 'Пароль — щонайменше 8 символів' },
    { test: (v) => /\d/.test(v) && /[a-zа-яієї]/i.test(v), message: 'Пароль має містити літери та цифри' },
  ],
};

function validateField(input) {
  const fieldRules = rules[input.name] || [];
  const failed = fieldRules.find((rule) => !rule.test(input.value));
  const error = input.closest('.auth__field').querySelector('.auth__error');
  input.classList.toggle('is-invalid', Boolean(failed));
  input.classList.toggle('is-valid', !failed);
  error.textContent = failed ? failed.message : '';
  return !failed;
}

function openAuth() {
  authModal.classList.add('is-open');
  authModal.setAttribute('aria-hidden', 'false');
  authForm.login.focus();
}

function closeAuth() {
  authModal.classList.remove('is-open');
  authModal.setAttribute('aria-hidden', 'true');
}

// перевірка «на льоту» після виходу з поля і під час введення
authForm.querySelectorAll('.auth__field input').forEach((input) => {
  input.addEventListener('blur', () => validateField(input));
  input.addEventListener('input', () => {
    if (input.classList.contains('is-invalid')) validateField(input);
  });
});

// показати / сховати пароль
authForm.querySelector('.auth__eye').addEventListener('click', (e) => {
  const pass = authForm.password;
  pass.type = pass.type === 'password' ? 'text' : 'password';
  e.currentTarget.textContent = pass.type === 'password' ? '👁' : '🙈';
});

authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const inputs = [...authForm.querySelectorAll('.auth__field input')];
  const allValid = inputs.map(validateField).every(Boolean);
  const status = authForm.querySelector('.auth__status');

  if (!allValid) {
    status.textContent = 'Перевірте правильність заповнення полів';
    status.className = 'auth__status auth__status--error';
    return;
  }

  const login = authForm.login.value.trim();
  status.textContent = `Вітаємо! Ви увійшли як ${login}`;
  status.className = 'auth__status auth__status--ok';
  if (userBox) userBox.textContent = login;
  if (authForm.remember.checked) localStorage.setItem('tabletime-user', login);
  setTimeout(closeAuth, 1200);
});

openAuthBtn.addEventListener('click', openAuth);
authModal.querySelector('.auth__close').addEventListener('click', closeAuth);
authModal.addEventListener('click', (e) => {
  if (e.target === authModal) closeAuth();       // клік по затемненню
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAuth();
});

// якщо користувач обрав «Запам'ятати мене»
const savedUser = localStorage.getItem('tabletime-user');
if (savedUser && userBox) userBox.textContent = savedUser;
