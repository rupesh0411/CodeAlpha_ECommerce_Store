// User Authentication Module
const Auth = {
  currentUser: null,
  token: null,

  init() {
    this.token = localStorage.getItem('codealpha_token');
    const storedUser = localStorage.getItem('codealpha_user');

    if (this.token && storedUser) {
      try {
        this.currentUser = JSON.parse(storedUser);
      } catch (e) {
        this.logout();
      }
    }

    this.renderUserUI();
    this.setupEventListeners();
  },

  isLoggedIn() {
    return !!(this.token && this.currentUser);
  },

  renderUserUI() {
    const userContainer = document.getElementById('user-menu-container');
    if (!userContainer) return;

    if (this.isLoggedIn()) {
      const firstName = this.currentUser.name.split(' ')[0];
      const initial = this.currentUser.name.charAt(0).toUpperCase();

      userContainer.innerHTML = `
        <div class="user-dropdown" style="position: relative;">
          <button class="user-menu-btn" id="user-dropdown-toggle">
            <div class="user-avatar">${initial}</div>
            <span>Hi, ${firstName}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="user-dropdown-menu" id="user-dropdown-menu" style="display: none; position: absolute; right: 0; top: 120%; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); width: 200px; padding: 0.5rem; z-index: 100;">
            <div style="padding: 0.5rem 0.75rem; border-bottom: 1px solid var(--border); margin-bottom: 0.25rem;">
              <p style="font-size: 0.85rem; font-weight: 700; color: var(--text-primary);">${this.currentUser.name}</p>
              <p style="font-size: 0.75rem; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis;">${this.currentUser.email}</p>
            </div>
            <a href="orders.html" style="display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 0.75rem; font-size: 0.85rem; font-weight: 600; color: var(--text-primary); border-radius: var(--radius-sm); transition: background 0.2s;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              My Orders
            </a>
            <button id="btn-logout" style="width: 100%; display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 0.75rem; font-size: 0.85rem; font-weight: 600; color: var(--danger); border-radius: var(--radius-sm); text-align: left; transition: background 0.2s;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
              Sign Out
            </button>
          </div>
        </div>
      `;

      // Dropdown toggle
      const toggleBtn = document.getElementById('user-dropdown-toggle');
      const menu = document.getElementById('user-dropdown-menu');
      if (toggleBtn && menu) {
        toggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
        });

        document.addEventListener('click', () => {
          menu.style.display = 'none';
        });
      }

      const logoutBtn = document.getElementById('btn-logout');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => this.logout());
      }
    } else {
      userContainer.innerHTML = `
        <button class="user-menu-btn" id="btn-open-auth">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          <span>Sign In</span>
        </button>
      `;

      const openAuthBtn = document.getElementById('btn-open-auth');
      if (openAuthBtn) {
        openAuthBtn.addEventListener('click', () => this.openAuthModal('login'));
      }
    }
  },

  openAuthModal(tab = 'login') {
    const modal = document.getElementById('auth-modal');
    if (!modal) return;

    this.switchTab(tab);
    modal.classList.add('open');
  },

  closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.remove('open');
  },

  switchTab(tab) {
    const loginForm = document.getElementById('form-login');
    const registerForm = document.getElementById('form-register');
    const tabLogin = document.getElementById('tab-login-btn');
    const tabRegister = document.getElementById('tab-register-btn');

    if (tab === 'login') {
      if (loginForm) loginForm.style.display = 'block';
      if (registerForm) registerForm.style.display = 'none';
      if (tabLogin) tabLogin.classList.add('active');
      if (tabRegister) tabRegister.classList.remove('active');
    } else {
      if (loginForm) loginForm.style.display = 'none';
      if (registerForm) registerForm.style.display = 'block';
      if (tabLogin) tabLogin.classList.remove('active');
      if (tabRegister) tabRegister.classList.add('active');
    }
  },

  setupEventListeners() {
    // Auth Modal tab switching
    const tabLogin = document.getElementById('tab-login-btn');
    const tabRegister = document.getElementById('tab-register-btn');
    const closeAuthBtn = document.getElementById('auth-modal-close');

    if (tabLogin) tabLogin.addEventListener('click', () => this.switchTab('login'));
    if (tabRegister) tabRegister.addEventListener('click', () => this.switchTab('register'));
    if (closeAuthBtn) closeAuthBtn.addEventListener('click', () => this.closeAuthModal());

    // Demo Account Autofill
    const fillDemoBtn = document.getElementById('btn-fill-demo');
    if (fillDemoBtn) {
      fillDemoBtn.addEventListener('click', () => {
        document.getElementById('login-email').value = 'demo@codealpha.com';
        document.getElementById('login-password').value = 'codealpha123';
      });
    }

    // Login Form Submit
    const loginForm = document.getElementById('form-login');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const submitBtn = loginForm.querySelector('button[type="submit"]');

        try {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Authenticating...';

          const res = await API.login(email, password);
          this.token = res.token;
          this.currentUser = res.user;

          localStorage.setItem('codealpha_token', res.token);
          localStorage.setItem('codealpha_user', JSON.stringify(res.user));

          this.renderUserUI();
          this.closeAuthModal();
          App.toast(`Welcome back, ${res.user.name}!`, 'success');
        } catch (err) {
          App.toast(err.message || 'Login failed', 'error');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Sign In';
        }
      });
    }

    // Register Form Submit
    const registerForm = document.getElementById('form-register');
    if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const submitBtn = registerForm.querySelector('button[type="submit"]');

        try {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Creating Account...';

          const res = await API.register(name, email, password);
          this.token = res.token;
          this.currentUser = res.user;

          localStorage.setItem('codealpha_token', res.token);
          localStorage.setItem('codealpha_user', JSON.stringify(res.user));

          this.renderUserUI();
          this.closeAuthModal();
          App.toast('Account created successfully!', 'success');
        } catch (err) {
          App.toast(err.message || 'Registration failed', 'error');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Create Account';
        }
      });
    }
  },

  logout() {
    this.token = null;
    this.currentUser = null;
    localStorage.removeItem('codealpha_token');
    localStorage.removeItem('codealpha_user');
    this.renderUserUI();
    App.toast('Signed out successfully', 'info');
  }
};

window.Auth = Auth;
