/* ==========================================================================
   Authentication & Session Management
   Strict single-user authentication: team15 / team15
   ========================================================================== */

const AUTHORIZED_USER = 'team15';
const AUTHORIZED_PASS = 'team15';

// Check if User is currently Logged In
function isAuthenticated() {
  const localSession = localStorage.getItem(STORAGE_KEYS.SESSION);
  const sessionSession = sessionStorage.getItem(STORAGE_KEYS.SESSION);
  return localSession === 'authenticated' || sessionSession === 'authenticated';
}

// Handle Login Form Submission
function handleLogin(event) {
  event.preventDefault();
  const usernameInput = document.getElementById('login-username').value.trim();
  const passwordInput = document.getElementById('login-password').value.trim();
  const rememberMe = document.getElementById('remember-me').checked;
  const errorAlert = document.getElementById('login-error');
  const errorText = document.getElementById('login-error-text');

  // Validate credentials (ONLY team15 / team15 authorized)
  if (usernameInput === AUTHORIZED_USER && passwordInput === AUTHORIZED_PASS) {
    // Hide error
    errorAlert.classList.add('hidden');

    // Store Session
    if (rememberMe) {
      localStorage.setItem(STORAGE_KEYS.SESSION, 'authenticated');
    } else {
      sessionStorage.setItem(STORAGE_KEYS.SESSION, 'authenticated');
    }

    logActivity('User Login', 'Team 15 successfully logged into Academic Portal');

    // Hide Login Page Overlay
    document.getElementById('login-view').classList.add('hidden');
    
    // Show Toast
    showToast('Welcome, Team 15!', 'success');

    // Navigate to Dashboard
    navigateTo('dashboard');
  } else {
    // Failed Login
    errorText.textContent = 'Invalid Username or Password.';
    errorAlert.classList.remove('hidden');
    showToast('Invalid Username or Password.', 'danger');
  }
}

// Handle Logout
function handleLogout() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  sessionStorage.removeItem(STORAGE_KEYS.SESSION);

  logActivity('User Logout', 'Team 15 session terminated');

  // Show Login Overlay
  document.getElementById('login-view').classList.remove('hidden');
  
  // Clear Password Field
  document.getElementById('login-password').value = '';
  document.getElementById('login-error').classList.add('hidden');

  showToast('Logged out successfully.', 'warning');
}

// Password Visibility Toggle
function togglePasswordVisibility(inputId, buttonEl) {
  const input = document.getElementById(inputId);
  const icon = buttonEl.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    icon.className = 'fa-solid fa-eye-slash';
  } else {
    input.type = 'password';
    icon.className = 'fa-solid fa-eye';
  }
}

// Route Protection Guard
function enforceAuthGuard() {
  if (!isAuthenticated()) {
    document.getElementById('login-view').classList.remove('hidden');
    return false;
  } else {
    document.getElementById('login-view').classList.add('hidden');
    return true;
  }
}
