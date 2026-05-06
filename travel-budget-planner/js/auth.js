// auth.js

function switchTab(tab) {

  const loginForm =
    document.getElementById('loginForm');

  const registerForm =
    document.getElementById('registerForm');

  const tabs =
    document.querySelectorAll('.tab');

  tabs.forEach(t =>
    t.classList.remove('active')
  );

  if (tab === 'login') {

    loginForm.classList.remove('hidden');

    registerForm.classList.add('hidden');

    tabs[0].classList.add('active');

  } else {

    registerForm.classList.remove('hidden');

    loginForm.classList.add('hidden');

    tabs[1].classList.add('active');
  }
}

// ==============================
// REGISTER
// ==============================

function handleRegister() {

  const name =
    document.getElementById('regName').value.trim();

  const email =
    document.getElementById('regEmail').value.trim();

  const password =
    document.getElementById('regPassword').value.trim();

  if (!name || !email || !password) {

    alert('Please fill all fields');

    return;
  }

  let users =
    JSON.parse(
      localStorage.getItem('voyagr_users')
    ) || [];

  const exists =
    users.find(u => u.email === email);

  if (exists) {

    alert('User already exists');

    return;
  }

  const user = {

    id: Date.now().toString(),

    name,

    email,

    password
  };

  users.push(user);

  localStorage.setItem(
    'voyagr_users',
    JSON.stringify(users)
  );

  alert('Registration successful!');

  switchTab('login');
}

// ==============================
// LOGIN
// ==============================

function handleLogin() {

  const email =
    document.getElementById('loginEmail').value.trim();

  const password =
    document.getElementById('loginPassword').value.trim();

  let users =
    JSON.parse(
      localStorage.getItem('voyagr_users')
    ) || [];

  const user =
    users.find(
      u =>
        u.email === email &&
        u.password === password
    );

  if (!user) {

    alert('Invalid email or password');

    return;
  }

  // Save logged in user
  localStorage.setItem(
    'voyagr_current_user',
    JSON.stringify(user)
  );

  // Redirect
  window.location.href =
    'pages/dashboard.html';
}

// ==============================
// DEMO LOGIN
// ==============================

function handleDemo() {

  const demoUser = {

    id: 'demo123',

    name: 'Meghana',

    email: 'demo@voyagr.com'
  };

  localStorage.setItem(
    'voyagr_current_user',
    JSON.stringify(demoUser)
  );

  window.location.href =
    'pages/dashboard.html';
}

// ==============================
// LOGOUT
// ==============================

function logout() {

  localStorage.removeItem(
    'voyagr_current_user'
  );

  window.location.href =
    '../index.html';
}