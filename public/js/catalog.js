// Catalog Module - Product Grid, Filters, Search & Quick View
const Catalog = {
  products: [],
  filteredProducts: [],
  selectedCategory: 'All',
  searchQuery: '',
  maxPrice: 3000,
  sortBy: 'featured',
  inStockOnly: false,

  async init() {
    await this.loadCategories();
    await this.fetchProducts();
    this.setupEventListeners();
  },

  async loadCategories() {
    const container = document.getElementById('category-pills-container');
    if (!container) return;

    try {
      const res = await API.getCategories();
      const categories = res.categories || [];

      let pillsHtml = `
        <button class="category-pill ${this.selectedCategory === 'All' ? 'active' : ''}" data-category="All">
          <span>✨ All Products</span>
        </button>
      `;

      const categoryIcons = {
        'Audio': '🎧',
        'Wearables': '⌚',
        'Laptops': '💻',
        'Accessories': '🖱️',
        'Gaming': '🎮',
        'Cameras': '📷'
      };

      categories.forEach(cat => {
        const icon = categoryIcons[cat.category] || '📦';
        pillsHtml += `
          <button class="category-pill ${this.selectedCategory === cat.category ? 'active' : ''}" data-category="${cat.category}">
            <span>${icon} ${cat.category} (${cat.count})</span>
          </button>
        `;
      });

      container.innerHTML = pillsHtml;

      container.querySelectorAll('.category-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          container.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          this.selectedCategory = pill.dataset.category;
          this.fetchProducts();
        });
      });
    } catch (err) {
      console.error('Error loading categories:', err);
    }
  },

  async fetchProducts() {
    const grid = document.getElementById('product-grid');
    const countEl = document.getElementById('results-count');
    if (!grid) return;

    // Show skeleton loaders
    grid.innerHTML = Array(6).fill(0).map(() => `
      <div class="product-card" style="height: 380px; opacity: 0.6; background: var(--bg-subtle);"></div>
    `).join('');

    try {
      const params = {
        category: this.selectedCategory,
        search: this.searchQuery,
        maxPrice: this.maxPrice,
        sort: this.sortBy
      };

      if (this.inStockOnly) {
        params.inStock = '1';
      }

      const res = await API.getProducts(params);
      this.products = res.products || [];

      if (countEl) {
        countEl.innerHTML = `Showing <strong>${this.products.length}</strong> products`;
      }

      this.renderProducts();
    } catch (err) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
          <p style="color: var(--danger); font-weight: 600;">Failed to load products. Please check if the server is running.</p>
          <button class="btn-secondary" onclick="Catalog.fetchProducts()" style="margin-top: 1rem;">Retry</button>
        </div>
      `;
    }
  },

  renderProducts() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    if (this.products.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem;">
          <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
          <h3 style="font-size: 1.3rem; margin-bottom: 0.5rem;">No products match your criteria</h3>
          <p style="color: var(--text-muted); margin-bottom: 1.5rem;">Try adjusting your filters, price range, or search terms.</p>
          <button class="btn-primary" onclick="Catalog.resetFilters()">Reset All Filters</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = this.products.map(p => {
      const isWishlisted = Wishlist.has(p.id);
      const discount = p.original_price ? Math.round(((p.original_price - p.price) / p.original_price) * 100) : 0;

      return `
        <div class="product-card" data-id="${p.id}">
          ${p.badge ? `<span class="card-badge">${p.badge}</span>` : (discount > 0 ? `<span class="card-badge">-${discount}%</span>` : '')}
          <button class="card-wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="Catalog.toggleWishlist(${p.id})" title="Add to Wishlist">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </button>
          <a href="product.html?id=${p.id}" class="card-image-link">
            <img src="${p.image_url}" alt="${p.name}" class="card-img" loading="lazy">
            <div class="quick-view-overlay" onclick="event.preventDefault(); Catalog.openQuickView(${p.id});">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
              Quick View
            </div>
          </a>
          <div class="card-body">
            <span class="card-category">${p.category}</span>
            <a href="product.html?id=${p.id}">
              <h3 class="card-title" title="${p.name}">${p.name}</h3>
            </a>
            <div class="card-rating">
              <span class="star-filled">★</span>
              <span>${p.rating}</span>
              <span class="rating-count">(${p.rating_count})</span>
            </div>
            <div class="card-price-row">
              <span class="current-price">$${p.price.toFixed(2)}</span>
              ${p.original_price ? `<span class="original-price">$${p.original_price.toFixed(2)}</span>` : ''}
            </div>
            <div class="card-actions">
              <button class="btn-add-cart" onclick="Catalog.addToCart(${p.id})">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                Add to Cart
              </button>
              <a href="product.html?id=${p.id}" class="btn-view-details" title="Product Page">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </a>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  addToCart(productId) {
    const product = this.products.find(p => p.id === productId);
    if (product) {
      Cart.addItem(product, 1);
    }
  },

  toggleWishlist(productId) {
    const product = this.products.find(p => p.id === productId);
    if (product) {
      Wishlist.toggle(product);
    }
  },

  updateWishlistButtons() {
    document.querySelectorAll('.card-wishlist-btn').forEach(btn => {
      const card = btn.closest('.product-card');
      if (card) {
        const id = parseInt(card.dataset.id, 10);
        const isWishlisted = Wishlist.has(id);
        btn.classList.toggle('active', isWishlisted);
        const svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', isWishlisted ? 'currentColor' : 'none');
      }
    });
  },

  async openQuickView(productId) {
    const modal = document.getElementById('quickview-modal');
    const content = document.getElementById('quickview-content');
    if (!modal || !content) return;

    try {
      const res = await API.getProductById(productId);
      const p = res.product;

      content.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1.2fr; gap: 2rem; align-items: start;">
          <div>
            <div style="border-radius: var(--radius-lg); overflow: hidden; background: var(--bg-subtle); height: 280px; display: flex; align-items: center; justify-content: center; margin-bottom: 1rem;">
              <img id="qv-main-img" src="${p.image_url}" alt="${p.name}" style="max-height: 100%; object-fit: contain;">
            </div>
            ${p.gallery && p.gallery.length > 1 ? `
              <div style="display: flex; gap: 0.5rem; overflow-x: auto;">
                ${p.gallery.map(img => `
                  <img src="${img}" style="width: 54px; height: 54px; object-fit: cover; border-radius: var(--radius-sm); border: 2px solid var(--border); cursor: pointer;" onclick="document.getElementById('qv-main-img').src='${img}'">
                `).join('')}
              </div>
            ` : ''}
          </div>
          <div>
            <span style="font-size: 0.75rem; font-weight: 700; color: var(--primary); text-transform: uppercase;">${p.category}</span>
            <h2 style="font-size: 1.35rem; font-weight: 800; margin: 0.3rem 0 0.6rem;">${p.name}</h2>
            <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.85rem; margin-bottom: 1rem;">
              <span style="color: #f59e0b; font-weight: 700;">★ ${p.rating}</span>
              <span style="color: var(--text-muted);">(${p.rating_count} reviews)</span>
              <span style="color: ${p.stock > 0 ? 'var(--success)' : 'var(--danger)'}; font-weight: 700; margin-left: 0.5rem;">
                ${p.stock > 0 ? `In Stock (${p.stock} units)` : 'Out of Stock'}
              </span>
            </div>
            <div style="display: flex; align-items: baseline; gap: 0.6rem; margin-bottom: 1rem;">
              <span style="font-size: 1.6rem; font-weight: 800; color: var(--text-primary);">$${p.price.toFixed(2)}</span>
              ${p.original_price ? `<span style="font-size: 1rem; color: var(--text-muted); text-decoration: line-through;">$${p.original_price.toFixed(2)}</span>` : ''}
            </div>
            <p style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 1.5rem;">${p.description}</p>
            
            <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1.5rem;">
              <div class="qty-counter" style="height: 42px;">
                <button class="qty-btn" style="width: 36px; height: 100%; font-size: 1.1rem;" onclick="const val = document.getElementById('qv-qty'); val.textContent = Math.max(1, parseInt(val.textContent) - 1);">-</button>
                <span id="qv-qty" class="qty-value" style="padding: 0 0.8rem; font-size: 1rem;">1</span>
                <button class="qty-btn" style="width: 36px; height: 100%; font-size: 1.1rem;" onclick="const val = document.getElementById('qv-qty'); val.textContent = parseInt(val.textContent) + 1;">+</button>
              </div>
              <button class="btn-primary" style="flex: 1; padding: 0.75rem 1.25rem;" onclick="
                const qty = parseInt(document.getElementById('qv-qty').textContent, 10);
                Cart.addItem(Catalog.products.find(x => x.id === ${p.id}) || { id: ${p.id}, name: '${p.name.replace(/'/g, "\\'")}', price: ${p.price}, image_url: '${p.image_url}', category: '${p.category}' }, qty);
                document.getElementById('quickview-modal').classList.remove('open');
              ">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                Add to Cart
              </button>
            </div>
            <a href="product.html?id=${p.id}" style="font-size: 0.85rem; font-weight: 700; color: var(--primary); display: inline-flex; align-items: center; gap: 0.3rem;">
              View Full Product Specifications & Reviews →
            </a>
          </div>
        </div>
      `;

      modal.classList.add('open');
    } catch (err) {
      App.toast('Could not load product preview', 'error');
    }
  },

  resetFilters() {
    this.selectedCategory = 'All';
    this.searchQuery = '';
    this.maxPrice = 3000;
    this.sortBy = 'featured';
    this.inStockOnly = false;

    const searchInput = document.getElementById('search-input');
    const priceSlider = document.getElementById('price-range-slider');
    const sortSelect = document.getElementById('sort-select');
    const inStockCheckbox = document.getElementById('filter-in-stock');

    if (searchInput) searchInput.value = '';
    if (priceSlider) priceSlider.value = 3000;
    if (sortSelect) sortSelect.value = 'featured';
    if (inStockCheckbox) inStockCheckbox.checked = false;

    const priceDisplay = document.getElementById('max-price-display');
    if (priceDisplay) priceDisplay.textContent = '$3000';

    this.loadCategories();
    this.fetchProducts();
  },

  setupEventListeners() {
    // Search input with debounce
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');
    let debounceTimer;

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        const query = e.target.value;
        if (searchClear) searchClear.style.display = query ? 'flex' : 'none';

        debounceTimer = setTimeout(() => {
          this.searchQuery = query;
          this.fetchProducts();
        }, 300);
      });
    }

    if (searchClear) {
      searchClear.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        searchClear.style.display = 'none';
        this.searchQuery = '';
        this.fetchProducts();
      });
    }

    // Price range slider
    const priceSlider = document.getElementById('price-range-slider');
    const maxPriceDisplay = document.getElementById('max-price-display');
    if (priceSlider) {
      priceSlider.addEventListener('input', (e) => {
        this.maxPrice = parseInt(e.target.value, 10);
        if (maxPriceDisplay) maxPriceDisplay.textContent = `$${this.maxPrice}`;
      });

      priceSlider.addEventListener('change', () => {
        this.fetchProducts();
      });
    }

    // Sort select
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.sortBy = e.target.value;
        this.fetchProducts();
      });
    }

    // In Stock filter
    const inStockCheckbox = document.getElementById('filter-in-stock');
    if (inStockCheckbox) {
      inStockCheckbox.addEventListener('change', (e) => {
        this.inStockOnly = e.target.checked;
        this.fetchProducts();
      });
    }

    // Reset filters button
    const resetBtn = document.getElementById('btn-reset-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetFilters());
    }

    // Quickview modal close
    const qvClose = document.getElementById('quickview-close');
    const qvModal = document.getElementById('quickview-modal');
    if (qvClose && qvModal) {
      qvClose.addEventListener('click', () => qvModal.classList.remove('open'));
      qvModal.addEventListener('click', (e) => {
        if (e.target === qvModal) qvModal.classList.remove('open');
      });
    }
  }
};

window.Catalog = Catalog;
