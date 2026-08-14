// Wishlist Module
const Wishlist = {
  items: [],

  init() {
    const saved = localStorage.getItem('codealpha_wishlist');
    if (saved) {
      try {
        this.items = JSON.parse(saved);
      } catch (e) {
        this.items = [];
      }
    }
    this.updateBadge();
    this.setupEventListeners();
  },

  save() {
    localStorage.setItem('codealpha_wishlist', JSON.stringify(this.items));
    this.updateBadge();
  },

  has(productId) {
    return this.items.some(i => i.id === productId);
  },

  toggle(product) {
    const index = this.items.findIndex(i => i.id === product.id);
    if (index > -1) {
      this.items.splice(index, 1);
      App.toast(`Removed "${product.name.slice(0, 20)}..." from wishlist`, 'info');
    } else {
      this.items.push(product);
      App.toast(`Added to wishlist! ❤️`, 'success');
    }
    this.save();
    Catalog.updateWishlistButtons();
  },

  updateBadge() {
    const badge = document.getElementById('wishlist-badge-count');
    if (badge) {
      badge.textContent = this.items.length;
      badge.style.display = this.items.length > 0 ? 'flex' : 'none';
    }
  },

  setupEventListeners() {
    const openBtn = document.getElementById('btn-open-wishlist');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        if (this.items.length === 0) {
          App.toast('Your wishlist is empty. Click the ❤️ on any product to save items.', 'info');
        } else {
          Cart.openDrawer(); // Alternatively open quick wishlist view
        }
      });
    }
  }
};

window.Wishlist = Wishlist;
