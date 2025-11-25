const users = JSON.parse(localStorage.getItem('users') || '[]');
const registerFormBox = document.getElementById('registerForm');
const loginFormBox = document.getElementById('loginForm');
const registerMessage = document.getElementById('registerMessage');
const loginMessage = document.getElementById('loginMessage');

document.getElementById('showLogin').addEventListener('click', (e) => {
  e.preventDefault();
  toggleForms('login');
});
document.getElementById('showRegister').addEventListener('click', (e) => {
  e.preventDefault();
  toggleForms('register');
});

function toggleForms(form) {
  if (form === 'login') {
    registerFormBox.classList.add('hidden');
    loginFormBox.classList.remove('hidden');
  } else {
    loginFormBox.classList.add('hidden');
    registerFormBox.classList.remove('hidden');
  }
  clearMessages();
}
function clearMessages() {
  registerMessage.textContent = '';
  loginMessage.textContent = '';
}

document.getElementById('formRegister').addEventListener('submit', (e) => {
  e.preventDefault();
  clearMessages();
  const username = e.target.regUsername.value.trim();
  const email = e.target.regEmail.value.trim();
  const password = e.target.regPassword.value;
  const confirmPassword = e.target.regConfirmPassword.value;

  if (!username || !email || !password || !confirmPassword) {
    registerMessage.textContent = 'Please fill all fields.';
    return;
  }
  if (password !== confirmPassword) {
    registerMessage.textContent = 'Passwords do not match.';
    return;
  }
  if (users.find(u => u.username === username || u.email === email)) {
    registerMessage.textContent = 'User already exists.';
    return;
  }

  users.push({ username, email, password });
  localStorage.setItem('users', JSON.stringify(users));
  registerMessage.style.color = 'green';
  registerMessage.textContent = 'Registered successfully! Please login.';
  e.target.reset();
  toggleForms('login');
});

document.getElementById('formLogin').addEventListener('submit', (e) => {
  e.preventDefault();
  clearMessages();
  const usernameOrEmail = e.target.loginUsername.value.trim();
  const password = e.target.loginPassword.value;

  if (!usernameOrEmail || !password) {
    loginMessage.textContent = 'Please fill all fields.';
    return;
  }

  const user = users.find(
    u => (u.username === usernameOrEmail || u.email === usernameOrEmail) && u.password === password
  );

  if (!user) {
    loginMessage.textContent = 'Invalid username or password.';
    return;
  }

  localStorage.setItem('loggedInUser', JSON.stringify(user));
  window.location.href = 'index.html';
});
