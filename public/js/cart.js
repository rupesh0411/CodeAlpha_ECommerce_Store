// Shopping Cart Module
const Cart = {
  items: [],
  promoCode: '',
  discountPercent: 0,
  freeShippingThreshold: 100,

  init() {
    const savedCart = localStorage.getItem('codealpha_cart');
    if (savedCart) {
      try {
        this.items = JSON.parse(savedCart);
      } catch (e) {
        this.items = [];
      }
    }

    const savedPromo = localStorage.getItem('codealpha_promo');
    if (savedPromo) {
      this.promoCode = savedPromo;
      this.applyPromo(savedPromo, false);
    }

    this.updateBadge();
    this.setupEventListeners();
  },

  save() {
    localStorage.setItem('codealpha_cart', JSON.stringify(this.items));
    this.updateBadge();
  },

  addItem(product, quantity = 1) {
    const existingIndex = this.items.findIndex(item => item.id === product.id);

    if (existingIndex > -1) {
      this.items[existingIndex].quantity += quantity;
    } else {
      this.items.push({
        id: product.id,
        name: product.name,
        price: parseFloat(product.price),
        image_url: product.image_url,
        category: product.category,
        quantity: quantity
      });
    }

    this.save();
    this.renderDrawer();
    this.openDrawer();
    App.toast(`Added "${product.name.slice(0, 24)}..." to cart!`, 'success');
  },

  updateQuantity(productId, newQty) {
    const item = this.items.find(i => i.id === productId);
    if (!item) return;

    if (newQty <= 0) {
      this.removeItem(productId);
    } else {
      item.quantity = newQty;
      this.save();
      this.renderDrawer();
    }
  },

  removeItem(productId) {
    const removedItem = this.items.find(i => i.id === productId);
    this.items = this.items.filter(i => i.id !== productId);
    this.save();
    this.renderDrawer();
    if (removedItem) {
      App.toast(`Removed from cart`, 'info');
    }
  },

  clearCart() {
    this.items = [];
    this.save();
    this.renderDrawer();
  },

  applyPromo(code, showToast = true) {
    const cleanCode = code ? code.trim().toUpperCase() : '';
    if (!cleanCode) return;

    if (cleanCode === 'CODEALPHA20') {
      this.promoCode = cleanCode;
      this.discountPercent = 0.20;
      localStorage.setItem('codealpha_promo', cleanCode);
      if (showToast) App.toast('20% CodeAlpha discount applied!', 'success');
    } else if (cleanCode === 'SAVE10') {
      this.promoCode = cleanCode;
      this.discountPercent = 0.10;
      localStorage.setItem('codealpha_promo', cleanCode);
      if (showToast) App.toast('$10% discount applied!', 'success');
    } else if (cleanCode === 'FREESHIP') {
      this.promoCode = cleanCode;
      this.discountPercent = 0;
      localStorage.setItem('codealpha_promo', cleanCode);
      if (showToast) App.toast('Free Shipping coupon applied!', 'success');
    } else {
      if (showToast) App.toast('Invalid promo code. Try "CODEALPHA20"', 'error');
      return;
    }

    this.renderDrawer();
  },

  getTotals() {
    const subtotal = this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = parseFloat((subtotal * this.discountPercent).toFixed(2));
    const discountedSubtotal = Math.max(0, subtotal - discount);

    let shipping = 0;
    if (discountedSubtotal > 0) {
      shipping = (discountedSubtotal >= this.freeShippingThreshold || this.promoCode === 'FREESHIP') ? 0 : 15.00;
    }

    const tax = parseFloat((discountedSubtotal * 0.08).toFixed(2));
    const total = parseFloat((discountedSubtotal + shipping + tax).toFixed(2));

    const freeShippingProgress = Math.min(100, Math.round((subtotal / this.freeShippingThreshold) * 100));
    const amountNeeded = Math.max(0, this.freeShippingThreshold - subtotal);

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      discount,
      discountedSubtotal: parseFloat(discountedSubtotal.toFixed(2)),
      shipping,
      tax,
      total,
      itemCount: this.items.reduce((sum, item) => sum + item.quantity, 0),
      freeShippingProgress,
      amountNeeded: parseFloat(amountNeeded.toFixed(2))
    };
  },

  updateBadge() {
    const count = this.items.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('cart-badge-count');
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  },

  renderDrawer() {
    const listContainer = document.getElementById('cart-drawer-items');
    const footerContainer = document.getElementById('cart-drawer-footer');
    const progressTrack = document.getElementById('shipping-progress-fill');
    const progressText = document.getElementById('shipping-progress-text');

    if (!listContainer) return;

    const totals = this.getTotals();

    // Update free shipping bar
    if (progressTrack && progressText) {
      progressTrack.style.width = `${totals.freeShippingProgress}%`;
      if (totals.subtotal >= this.freeShippingThreshold) {
        progressText.innerHTML = `🎉 <strong>Congratulations!</strong> You qualify for <strong>FREE Express Shipping</strong>!`;
        progressTrack.style.background = 'var(--success)';
      } else {
        progressText.innerHTML = `Add <strong>$${totals.amountNeeded.toFixed(2)}</strong> more to unlock <strong>FREE Express Shipping</strong>`;
      }
    }

    if (this.items.length === 0) {
      listContainer.innerHTML = `
        <div class="cart-empty-state">
          <div class="cart-empty-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
          </div>
          <h4 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem;">Your Cart is Empty</h4>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1.5rem;">Looks like you haven't added any tech essentials yet.</p>
          <button class="btn-primary" onclick="Cart.closeDrawer()">Explore Catalog</button>
        </div>
      `;
      if (footerContainer) footerContainer.style.display = 'none';
      return;
    }

    if (footerContainer) footerContainer.style.display = 'block';

    listContainer.innerHTML = this.items.map(item => `
      <div class="cart-item">
        <img src="${item.image_url}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-info">
          <h5>${item.name}</h5>
          <span class="cart-item-price">$${item.price.toFixed(2)}</span>
          <div>
            <div class="qty-counter">
              <button class="qty-btn" onclick="Cart.updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
              <span class="qty-value">${item.quantity}</span>
              <button class="qty-btn" onclick="Cart.updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
            </div>
          </div>
        </div>
        <button class="cart-item-remove" onclick="Cart.removeItem(${item.id})" title="Remove">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
        </button>
      </div>
    `).join('');

    // Update footer breakdown
    const subtotalEl = document.getElementById('cart-subtotal');
    const discountEl = document.getElementById('cart-discount');
    const discountRow = document.getElementById('cart-discount-row');
    const shippingEl = document.getElementById('cart-shipping');
    const taxEl = document.getElementById('cart-tax');
    const totalEl = document.getElementById('cart-total');

    if (subtotalEl) subtotalEl.textContent = `$${totals.subtotal.toFixed(2)}`;
    if (discountRow && discountEl) {
      if (totals.discount > 0) {
        discountRow.style.display = 'flex';
        discountEl.textContent = `-$${totals.discount.toFixed(2)}`;
      } else {
        discountRow.style.display = 'none';
      }
    }
    if (shippingEl) shippingEl.textContent = totals.shipping === 0 ? 'FREE' : `$${totals.shipping.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `$${totals.tax.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${totals.total.toFixed(2)}`;
  },

  openDrawer() {
    this.renderDrawer();
    const backdrop = document.getElementById('cart-drawer-backdrop');
    const drawer = document.getElementById('cart-drawer');
    if (backdrop) backdrop.classList.add('open');
    if (drawer) drawer.classList.add('open');
  },

  closeDrawer() {
    const backdrop = document.getElementById('cart-drawer-backdrop');
    const drawer = document.getElementById('cart-drawer');
    if (backdrop) backdrop.classList.remove('open');
    if (drawer) drawer.classList.remove('open');
  },

  setupEventListeners() {
    const openBtn = document.getElementById('btn-open-cart');
    const closeBtn = document.getElementById('cart-drawer-close');
    const backdrop = document.getElementById('cart-drawer-backdrop');
    const applyPromoBtn = document.getElementById('btn-apply-promo');
    const checkoutBtn = document.getElementById('btn-proceed-checkout');

    if (openBtn) openBtn.addEventListener('click', () => this.openDrawer());
    if (closeBtn) closeBtn.addEventListener('click', () => this.closeDrawer());
    if (backdrop) backdrop.addEventListener('click', () => this.closeDrawer());

    if (applyPromoBtn) {
      applyPromoBtn.addEventListener('click', () => {
        const input = document.getElementById('promo-input');
        if (input) this.applyPromo(input.value);
      });
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        this.closeDrawer();
        Checkout.openModal();
      });
    }
  }
};

window.Cart = Cart;
