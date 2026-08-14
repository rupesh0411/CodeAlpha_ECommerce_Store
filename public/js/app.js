// Main Application Coordinator & UI Utilities
const App = {
  currentTheme: 'light',

  init() {
    this.initTheme();
    this.initModules();
    this.setupGlobalEvents();
  },

  initTheme() {
    const savedTheme = localStorage.getItem('codealpha_theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    this.currentTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', this.currentTheme);
    this.updateThemeIcon();

    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => this.toggleTheme());
    }
  },

  toggleTheme() {
    this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', this.currentTheme);
    localStorage.setItem('codealpha_theme', this.currentTheme);
    this.updateThemeIcon();
    this.toast(`Switched to ${this.currentTheme} mode`, 'info');
  },

  updateThemeIcon() {
    const iconContainer = document.getElementById('theme-icon-container');
    if (!iconContainer) return;

    if (this.currentTheme === 'dark') {
      iconContainer.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
      `;
    } else {
      iconContainer.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      `;
    }
  },

  toast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
      success: '✓',
      error: '✕',
      info: 'ℹ',
      warning: '⚠'
    };

    toast.innerHTML = `
      <div class="toast-icon" style="color: ${type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--danger)' : 'var(--primary)'}; font-weight: 800;">
        ${icons[type] || '•'}
      </div>
      <div class="toast-message">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  initModules() {
    if (window.Auth) Auth.init();
    if (window.Cart) Cart.init();
    if (window.Wishlist) Wishlist.init();
    if (window.Checkout) Checkout.init();
    if (window.Catalog && document.getElementById('product-grid')) Catalog.init();
    if (window.ProductDetail && document.getElementById('product-detail-container')) ProductDetail.init();
    if (window.Orders && document.getElementById('orders-list-container')) Orders.init();
  },

  setupGlobalEvents() {
    // Newsletter form submit
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = newsletterForm.querySelector('input');
        if (input && input.value) {
          App.toast(`Subscribed! 20% coupon sent to ${input.value}`, 'success');
          input.value = '';
        }
      });
    }
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
window.App = App;
