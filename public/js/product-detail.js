// Dedicated Product Detail Page Logic
const ProductDetail = {
  product: null,
  selectedQty: 1,

  async init() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
      window.location.href = 'index.html';
      return;
    }

    await this.fetchProduct(productId);
    this.setupEventListeners();
  },

  async fetchProduct(id) {
    const container = document.getElementById('product-detail-container');
    if (!container) return;

    try {
      const res = await API.getProductById(id);
      this.product = res.product;
      this.renderProduct();
      this.renderRelated();
    } catch (err) {
      container.innerHTML = `
        <div style="text-align: center; padding: 4rem 1rem;">
          <h2 style="color: var(--danger); margin-bottom: 1rem;">Product Not Found</h2>
          <p style="color: var(--text-muted); margin-bottom: 1.5rem;">The product you are looking for does not exist or has been removed.</p>
          <a href="index.html" class="btn-primary">Return to Store</a>
        </div>
      `;
    }
  },

  renderProduct() {
    const p = this.product;
    const isWishlisted = Wishlist.has(p.id);
    const discount = p.original_price ? Math.round(((p.original_price - p.price) / p.original_price) * 100) : 0;

    // Set page title
    document.title = `${p.name} - CodeAlpha E-Commerce`;

    const breadcrumbCategory = document.getElementById('breadcrumb-category');
    const breadcrumbTitle = document.getElementById('breadcrumb-title');
    if (breadcrumbCategory) breadcrumbCategory.textContent = p.category;
    if (breadcrumbTitle) breadcrumbTitle.textContent = p.name;

    const galleryHtml = (p.gallery && p.gallery.length > 0 ? p.gallery : [p.image_url]).map((img, idx) => `
      <div class="thumb-item ${idx === 0 ? 'active' : ''}" onclick="ProductDetail.switchImage('${img}', this)">
        <img src="${img}" alt="${p.name} view ${idx + 1}">
      </div>
    `).join('');

    const specsHtml = p.specs && Object.keys(p.specs).length > 0 ? `
      <div class="specs-table" style="margin-top: 1.5rem; border: 1px solid var(--border); border-radius: var(--radius-md); overflow: hidden;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
          ${Object.entries(p.specs).map(([key, val]) => `
            <tr style="border-bottom: 1px solid var(--border);">
              <td style="padding: 0.75rem 1rem; font-weight: 700; background: var(--bg-subtle); width: 35%;">${key}</td>
              <td style="padding: 0.75rem 1rem; color: var(--text-secondary);">${val}</td>
            </tr>
          `).join('')}
        </table>
      </div>
    ` : '';

    const reviewsListHtml = p.reviews && p.reviews.length > 0 ? p.reviews.map(r => `
      <div class="review-card" style="padding: 1rem; background: var(--bg-subtle); border-radius: var(--radius-md); margin-bottom: 1rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.35rem;">
          <h5 style="font-size: 0.95rem; font-weight: 700;">${r.user_name}</h5>
          <span style="color: #f59e0b; font-weight: 700; font-size: 0.9rem;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
        </div>
        <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5;">${r.comment}</p>
        <span style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem; display: block;">${new Date(r.created_at || Date.now()).toLocaleDateString()}</span>
      </div>
    `).join('') : `<p style="color: var(--text-muted); font-size: 0.9rem;">No reviews yet. Be the first to share your thoughts!</p>`;

    const detailContainer = document.getElementById('product-detail-container');
    if (!detailContainer) return;

    detailContainer.innerHTML = `
      <div class="product-detail-grid" style="display: grid; grid-template-columns: 1fr 1.1fr; gap: 3.5rem; align-items: start;">
        <!-- Left: Gallery -->
        <div class="product-gallery-section">
          <div class="main-image-wrapper" style="height: 440px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-xl); overflow: hidden; display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; box-shadow: var(--shadow-sm);">
            <img id="detail-main-img" src="${p.image_url}" alt="${p.name}" style="max-height: 100%; object-fit: contain;">
          </div>
          <div class="thumbs-row" style="display: flex; gap: 0.75rem; overflow-x: auto;">
            ${galleryHtml}
          </div>
        </div>

        <!-- Right: Info & Actions -->
        <div class="product-info-section">
          <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
            <span class="card-badge" style="position: static;">${p.category}</span>
            ${p.badge ? `<span style="background: var(--bg-subtle); color: var(--primary); font-size: 0.75rem; font-weight: 700; padding: 0.25rem 0.6rem; border-radius: var(--radius-full);">${p.badge}</span>` : ''}
          </div>

          <h1 style="font-size: 2.2rem; font-weight: 800; line-height: 1.25; margin-bottom: 0.75rem;">${p.name}</h1>

          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.25rem; font-size: 0.9rem;">
            <div style="display: flex; align-items: center; gap: 0.3rem;">
              <span style="color: #f59e0b; font-size: 1.1rem;">★</span>
              <strong style="font-size: 1rem;">${p.rating}</strong>
              <span style="color: var(--text-muted);">(${p.rating_count} reviews)</span>
            </div>
            <span>•</span>
            <span style="color: ${p.stock > 0 ? 'var(--success)' : 'var(--danger)'}; font-weight: 700;">
              ${p.stock > 0 ? `In Stock (${p.stock} units available)` : 'Out of Stock'}
            </span>
          </div>

          <div style="display: flex; align-items: baseline; gap: 1rem; margin-bottom: 1.5rem; padding: 1rem 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border);">
            <span style="font-size: 2.4rem; font-weight: 800; color: var(--text-primary);">$${p.price.toFixed(2)}</span>
            ${p.original_price ? `
              <span style="font-size: 1.3rem; color: var(--text-muted); text-decoration: line-through;">$${p.original_price.toFixed(2)}</span>
              <span style="background: var(--danger-bg); color: var(--danger); font-weight: 700; font-size: 0.85rem; padding: 0.2rem 0.6rem; border-radius: var(--radius-full);">Save ${discount}%</span>
            ` : ''}
          </div>

          <p style="font-size: 1.05rem; color: var(--text-secondary); line-height: 1.6; margin-bottom: 2rem;">
            ${p.description}
          </p>

          <!-- Purchase Controls -->
          <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap;">
            <div class="qty-counter" style="height: 48px;">
              <button class="qty-btn" style="width: 40px; height: 100%; font-size: 1.2rem;" onclick="ProductDetail.changeQty(-1)">-</button>
              <span id="detail-qty" class="qty-value" style="padding: 0 1rem; font-size: 1.1rem;">1</span>
              <button class="qty-btn" style="width: 40px; height: 100%; font-size: 1.2rem;" onclick="ProductDetail.changeQty(1)">+</button>
            </div>
            <button class="btn-primary" style="flex: 1; height: 48px; font-size: 1rem;" onclick="ProductDetail.addToCart()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
              Add to Shopping Cart
            </button>
            <button class="btn-secondary" style="height: 48px; padding: 0 1.25rem;" onclick="Wishlist.toggle(ProductDetail.product)" title="Wishlist">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="${isWishlisted ? 'var(--danger)' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            </button>
          </div>

          <!-- Feature Highlights -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 2rem; padding: 1.25rem; background: var(--bg-subtle); border-radius: var(--radius-lg);">
            <div style="display: flex; align-items: center; gap: 0.6rem; font-size: 0.85rem; font-weight: 600;">
              <span>🚚</span> FREE Express Delivery Over $100
            </div>
            <div style="display: flex; align-items: center; gap: 0.6rem; font-size: 0.85rem; font-weight: 600;">
              <span>🛡️</span> 2-Year Official Brand Warranty
            </div>
            <div style="display: flex; align-items: center; gap: 0.6rem; font-size: 0.85rem; font-weight: 600;">
              <span>🔄</span> 30-Day Hassle-Free Returns
            </div>
            <div style="display: flex; align-items: center; gap: 0.6rem; font-size: 0.85rem; font-weight: 600;">
              <span>🔒</span> 256-bit Encrypted Checkout
            </div>
          </div>
        </div>
      </div>

      <!-- Specs & Reviews Tabs -->
      <div style="margin-top: 4rem;">
        <h3 style="font-size: 1.5rem; font-weight: 800; margin-bottom: 1.5rem;">Technical Specifications</h3>
        ${specsHtml}
      </div>

      <!-- Reviews Section -->
      <div style="margin-top: 4rem; display: grid; grid-template-columns: 1.2fr 1fr; gap: 3rem;">
        <div>
          <h3 style="font-size: 1.5rem; font-weight: 800; margin-bottom: 1.5rem;">Customer Reviews (${p.reviews ? p.reviews.length : 0})</h3>
          <div id="reviews-list-container">
            ${reviewsListHtml}
          </div>
        </div>

        <div>
          <div style="background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 1.75rem; box-shadow: var(--shadow-sm);">
            <h4 style="font-size: 1.2rem; font-weight: 800; margin-bottom: 0.5rem;">Write a Customer Review</h4>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1.25rem;">Share your experience with this product.</p>
            
            <form id="add-review-form">
              <div class="form-group">
                <label class="form-label">Your Name</label>
                <input type="text" id="review-name" class="form-input" placeholder="e.g. Alex Johnson" required>
              </div>
              <div class="form-group">
                <label class="form-label">Rating</label>
                <select id="review-rating" class="custom-select">
                  <option value="5">★★★★★ (5 Stars - Exceptional)</option>
                  <option value="4">★★★★☆ (4 Stars - Very Good)</option>
                  <option value="3">★★★☆☆ (3 Stars - Average)</option>
                  <option value="2">★★☆☆☆ (2 Stars - Below Average)</option>
                  <option value="1">★☆☆☆☆ (1 Star - Poor)</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Your Review</label>
                <textarea id="review-comment" class="form-input" rows="4" placeholder="What did you love or dislike about this product?" required></textarea>
              </div>
              <button type="submit" class="btn-primary" style="width: 100%;">Submit Review</button>
            </form>
          </div>
        </div>
      </div>
    `;

    // Hook up review submit
    const reviewForm = document.getElementById('add-review-form');
    if (reviewForm) {
      reviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const user_name = document.getElementById('review-name').value;
        const rating = document.getElementById('review-rating').value;
        const comment = document.getElementById('review-comment').value;

        try {
          await API.addReview(p.id, { user_name, rating, comment });
          App.toast('Thank you! Review published successfully.', 'success');
          reviewForm.reset();
          await this.fetchProduct(p.id);
        } catch (err) {
          App.toast(err.message || 'Failed to submit review', 'error');
        }
      });
    }
  },

  renderRelated() {
    const relatedContainer = document.getElementById('related-products-grid');
    if (!relatedContainer || !this.product.related) return;

    if (this.product.related.length === 0) {
      relatedContainer.parentElement.style.display = 'none';
      return;
    }

    relatedContainer.innerHTML = this.product.related.map(p => `
      <div class="product-card">
        <a href="product.html?id=${p.id}" class="card-image-link" style="height: 180px;">
          <img src="${p.image_url}" alt="${p.name}" class="card-img">
        </a>
        <div class="card-body">
          <span class="card-category">${p.category}</span>
          <a href="product.html?id=${p.id}">
            <h4 class="card-title" style="font-size: 0.9rem; height: 2.5rem;">${p.name}</h4>
          </a>
          <div class="card-price-row">
            <span class="current-price" style="font-size: 1.1rem;">$${p.price.toFixed(2)}</span>
          </div>
          <a href="product.html?id=${p.id}" class="btn-add-cart" style="text-align: center; text-decoration: none;">
            View Details
          </a>
        </div>
      </div>
    `).join('');
  },

  switchImage(src, element) {
    const mainImg = document.getElementById('detail-main-img');
    if (mainImg) mainImg.src = src;

    document.querySelectorAll('.thumb-item').forEach(el => el.classList.remove('active'));
    if (element) element.classList.add('active');
  },

  changeQty(delta) {
    this.selectedQty = Math.max(1, this.selectedQty + delta);
    const qtyEl = document.getElementById('detail-qty');
    if (qtyEl) qtyEl.textContent = this.selectedQty;
  },

  addToCart() {
    if (!this.product) return;
    Cart.addItem(this.product, this.selectedQty);
  },

  setupEventListeners() {}
};

window.ProductDetail = ProductDetail;
