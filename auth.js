const STORAGE_KEY = 'organoleptik-users';
const ADMIN_USERNAME = '4dm1nkU';
const ADMIN_PASSWORD = 'S3m4ng4t';

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function showMessage(element, text, type) {
  if (!element) return;
  element.textContent = text;
  element.className = `message ${type}`;
}

function handleLogin(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const email = form.email.value.trim();
  const password = form.password.value;
  const message = document.getElementById('loginMessage');

  if (email === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    localStorage.setItem('auth-session', JSON.stringify({
      username: ADMIN_USERNAME,
      email: '',
      name: 'Administrator',
      role: 'admin'
    }));
    showMessage(message, 'Selamat datang, Administrator!', 'success');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 600);
    return;
  }

  const users = getUsers();
  const user = users.find(item => (item.email === email || item.username === email) && item.password === password);

  if (!user) {
    showMessage(message, 'Email/username atau kata sandi salah.', 'error');
    return;
  }

  localStorage.setItem('auth-session', JSON.stringify({
    username: user.username,
    email: user.email,
    name: user.name || user.username,
    role: 'user'
  }));

  showMessage(message, `Selamat datang, ${user.name || user.username}!`, 'success');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 600);
}

function handleRegister(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const name = form.name.value.trim();
  const username = form.username.value.trim();
  const email = form.email.value.trim();
  const password = form.password.value;
  const confirmPassword = form.confirmPassword.value;
  const message = document.getElementById('registerMessage');

  if (!name || !username || !email || !password || !confirmPassword) {
    showMessage(message, 'Semua kolom wajib diisi.', 'error');
    return;
  }

  if (password.length < 6) {
    showMessage(message, 'Kata sandi minimal 6 karakter.', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showMessage(message, 'Kata sandi dan konfirmasi tidak sama.', 'error');
    return;
  }

  const users = getUsers();
  if (username === ADMIN_USERNAME || email === ADMIN_USERNAME) {
    showMessage(message, 'Username ini khusus untuk admin.', 'error');
    return;
  }
  if (users.some(item => item.username === username || item.email === email)) {
    showMessage(message, 'Username atau email sudah terdaftar.', 'error');
    return;
  }

  users.push({ name, username, email, password });
  saveUsers(users);
  showMessage(message, 'Pendaftaran berhasil. Silakan masuk.', 'success');
  form.reset();
  setTimeout(() => {
    window.location.href = localStorage.getItem('auth-session') ? 'index.html' : 'login.html';
  }, 800);
}

function logout() {
  if (!window.confirm('Yakin ingin logout?')) {
    return;
  }
  localStorage.removeItem('auth-session');
  window.location.href = 'login.html';
}

function toggleAuthButtons() {
  const registerLink = document.getElementById('registerLink');
  const logoutBtn = document.getElementById('logoutBtn');
  const welcomeLabel = document.getElementById('welcomeLabel');
  const session = localStorage.getItem('auth-session');
  const hasSession = Boolean(session);

  if (registerLink) {
    registerLink.style.display = hasSession ? 'inline-flex' : 'none';
  }

  if (logoutBtn) {
    logoutBtn.style.display = hasSession ? 'inline-flex' : 'none';
  }

  if (welcomeLabel) {
    if (hasSession) {
      const parsed = JSON.parse(session);
      welcomeLabel.innerHTML = `<span aria-hidden="true">👤</span><span>Selamat datang, ${parsed.name || parsed.username || 'Pengguna'}</span>`;
      welcomeLabel.style.display = 'inline-flex';
    } else {
      welcomeLabel.textContent = '';
      welcomeLabel.style.display = 'none';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const logoutBtn = document.getElementById('logoutBtn');
  const hasSession = Boolean(localStorage.getItem('auth-session'));

  if (hasSession && loginForm) {
    window.location.href = 'index.html';
    return;
  }

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }

  toggleAuthButtons();
});

window.logout = logout;
window.toggleAuthButtons = toggleAuthButtons;
